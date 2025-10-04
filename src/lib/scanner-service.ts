import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';
import type { DeviceInfo, ScanOptions, ScanResult, ScanFile } from '../types/scanner';
import { markScanPending, markScanReady, getAllMetadata } from './metadata-service';
import { getPdfPageCount, interleavePdfs, extractPdfPreviews, deletePdfPreviews } from './pdf-service';

const execAsync = promisify(exec);

const DATA_DIR = process.env.DATA_DIR || '/data';
const SCAN_RESOLUTION = process.env.SCAN_RESOLUTION || '300';
const SCAN_MODE = process.env.SCAN_MODE || 'Color';
const SCAN_DEVICE = process.env.SCAN_DEVICE || '';

// Ensure data directory exists
export async function ensureDataDir() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
  } catch (error) {
    console.error('Failed to create data directory:', error);
  }
}

/**
 * List available SANE scanner devices
 */
export async function listDevices(): Promise<DeviceInfo[]> {
  try {
    const { stdout } = await execAsync('scanimage -L');
    const devices: DeviceInfo[] = [];
    
    // Parse output: device `brother4:net1;dev0' is a Brother MFC-J497DW
    const lines = stdout.split('\n');
    for (const line of lines) {
      const match = line.match(/device `([^']+)' is a (.+)/);
      if (match) {
        devices.push({
          id: match[1],
          displayName: match[2].trim(),
        });
      }
    }
    
    return devices;
  } catch (error) {
    console.error('Failed to list devices:', error);
    return [];
  }
}

/**
 * Validate PDF file format
 */
async function validatePdf(filepath: string): Promise<boolean> {
  try {
    const stats = await fs.stat(filepath);
    if (stats.size < 100) {
      return false;
    }
    
    const buffer = await fs.readFile(filepath);
    const content = buffer.toString('utf-8', 0, Math.min(buffer.length, 1024));
    const endContent = buffer.toString('utf-8', Math.max(0, buffer.length - 1024));
    
    // Check for PDF header and footer
    const hasHeader = content.startsWith('%PDF-');
    const hasFooter = endContent.includes('%%EOF') || endContent.includes('EOF');
    
    return hasHeader && hasFooter;
  } catch (error) {
    console.error('PDF validation error:', error);
    return false;
  }
}

/**
 * Scan a single page using scanimage
 */
async function scanSinglePage(options: ScanOptions, outputPath: string): Promise<void> {
  const device = options.device || SCAN_DEVICE || 'auto';
  const deviceArg = device && device !== 'auto' ? `--device="${device}"` : '';
  
  const cmd = [
    'scanimage',
    deviceArg,
    '--format=pdf',
    `--resolution ${options.resolution}`,
    `--mode ${options.mode}`,
    options.source !== 'Flatbed' ? `--source="${options.source}"` : '',
  ].filter(Boolean).join(' ') + ` > "${outputPath}"`;
  
  await execAsync(cmd, { shell: '/bin/bash' });
}

/**
 * Scan multiple pages using scanimage in batch mode
 */
async function scanMultiPage(options: ScanOptions, outputPath: string): Promise<void> {
  const device = options.device || SCAN_DEVICE || 'auto';
  const deviceArg = device && device !== 'auto' ? `--device-name="${device}"` : '';
  
  const tmpDir = path.join(DATA_DIR, 'tmp');
  await fs.mkdir(tmpDir, { recursive: true });
  
  const tmpPattern = path.join(tmpDir, 'scan-%d.pnm');
  
  try {
    // Scan all pages to PNM files using scanimage batch mode
    // scanimage --batch is more reliable than scanadf
    const cmd = [
      'scanimage',
      deviceArg,
      '--format=pnm',
      `--batch="${tmpPattern}"`,
      `--batch-start=1`,
      `--batch-increment=1`,
      `--resolution ${options.resolution}`,
      `--mode ${options.mode}`,
      options.source !== 'Flatbed' ? `--source="${options.source}"` : '',
    ].filter(Boolean).join(' ');
    
    await execAsync(cmd);
    
    // Find all generated PNM files
    const files = await fs.readdir(tmpDir);
    const pnmFiles = files
      .filter(f => f.endsWith('.pnm'))
      .map(f => path.join(tmpDir, f))
      .sort((a, b) => {
        // Sort numerically by extracting the page number
        const numA = parseInt(a.match(/scan-(\d+)\.pnm/)?.[1] || '0', 10);
        const numB = parseInt(b.match(/scan-(\d+)\.pnm/)?.[1] || '0', 10);
        return numA - numB;
      });
    
    if (pnmFiles.length === 0) {
      throw new Error('No pages scanned');
    }
    
    // Convert PNM files to PDF using img2pdf (avoids ImageMagick PDF security policy issues)
    const fileList = pnmFiles.map(f => `"${f}"`).join(' ');
    await execAsync(`img2pdf ${fileList} -o "${outputPath}"`);
    
    // Clean up temporary files
    for (const file of pnmFiles) {
      await fs.unlink(file).catch(() => {});
    }
  } finally {
    // Clean up temp directory
    await fs.rmdir(tmpDir).catch(() => {});
  }
}

/**
 * Fallback: Scan to PNG and convert to PDF
 */
async function fallbackPngScan(options: ScanOptions, outputPath: string): Promise<void> {
  const pngPath = outputPath.replace('.pdf', '.png');
  
  const device = options.device || SCAN_DEVICE || 'auto';
  const deviceArg = device && device !== 'auto' ? `--device="${device}"` : '';
  
  const cmd = [
    'scanimage',
    deviceArg,
    '--format=png',
    `--resolution ${options.resolution}`,
    `--mode ${options.mode}`,
  ].filter(Boolean).join(' ') + ` > "${pngPath}"`;
  
  await execAsync(cmd, { shell: '/bin/bash' });
  
  // Convert PNG to PDF using img2pdf (avoids ImageMagick PDF security policy issues)
  await execAsync(`img2pdf "${pngPath}" -o "${outputPath}"`);
  
  // Clean up PNG file
  await fs.unlink(pngPath).catch(() => {});
}

/**
 * Main scan function
 */
export async function scan(options: ScanOptions): Promise<ScanResult> {
  await ensureDataDir();
  
  const timestamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0];
  let filename: string;
  let filepath: string;
  
  // Handle duplex scanning
  if (options.duplex && options.duplexStep) {
    if (options.duplexStep === 'front') {
      // First step: scan front pages
      filename = `scan-${timestamp}-front.pdf`;
      filepath = path.join(DATA_DIR, filename);
      
      await markScanPending(filename);
      
      try {
        await scanMultiPage(options, filepath);
        const isValid = await validatePdf(filepath);
        
        if (!isValid) {
          await fs.unlink(filepath).catch(() => {});
          throw new Error('Generated PDF is corrupted');
        }
        
        // Generate previews for front pages
        try {
          await extractPdfPreviews(filename);
        } catch (error) {
          console.warn('Failed to generate previews:', error);
        }
        
        await markScanReady(filename);
        
        return {
          success: true,
          filename,
          filepath,
          message: 'Front pages scanned. Now flip the stack and scan the back pages.',
        };
      } catch (error) {
        await markScanReady(filename).catch(() => {});
        throw error;
      }
    } else {
      // Second step: scan back pages and interleave
      const backFilename = `scan-${timestamp}-back.pdf`;
      const backFilepath = path.join(DATA_DIR, backFilename);
      
      await markScanPending(backFilename);
      
      try {
        await scanMultiPage(options, backFilepath);
        const isValid = await validatePdf(backFilepath);
        
        if (!isValid) {
          await fs.unlink(backFilepath).catch(() => {});
          throw new Error('Generated PDF is corrupted');
        }
        
        // Interleave with front pages
        if (!options.duplexFrontFile) {
          throw new Error('Front file not specified for duplex back scan');
        }
        
        filename = `scan-${timestamp}.pdf`;
        filepath = path.join(DATA_DIR, filename);
        
        await interleavePdfs(options.duplexFrontFile, backFilename, filename);
        
        // Generate previews for the final interleaved document
        try {
          await extractPdfPreviews(filename);
        } catch (error) {
          console.warn('Failed to generate previews:', error);
        }
        
        await markScanReady(filename);
        
        return {
          success: true,
          filename,
          filepath,
          message: 'Duplex scan completed successfully. Pages have been interleaved.',
        };
      } catch (error) {
        await markScanReady(backFilename).catch(() => {});
        throw error;
      }
    }
  }
  
  // Regular scanning (non-duplex)
  filename = `scan-${timestamp}.pdf`;
  filepath = path.join(DATA_DIR, filename);
  
  // Mark as pending before starting
  await markScanPending(filename);
  
  try {
    // Determine scan method
    if (options.batch && options.source !== 'Flatbed') {
      // Multi-page ADF scan
      await scanMultiPage(options, filepath);
    } else {
      // Single page scan
      try {
        await scanSinglePage(options, filepath);
      } catch (error) {
        console.warn('Direct PDF scan failed, trying PNG fallback:', error);
        await fallbackPngScan(options, filepath);
      }
    }
    
    // Validate the PDF
    const isValid = await validatePdf(filepath);
    
    if (!isValid) {
      // Try fallback if validation failed
      console.warn('PDF validation failed, trying PNG fallback');
      await fs.unlink(filepath).catch(() => {});
      await fallbackPngScan(options, filepath);
      
      // Validate again
      const isValidAfterFallback = await validatePdf(filepath);
      if (!isValidAfterFallback) {
        await fs.unlink(filepath).catch(() => {});
        throw new Error('Generated PDF is corrupted even after fallback');
      }
    }
    
    // Generate previews immediately after successful scan
    try {
      await extractPdfPreviews(filename);
    } catch (error) {
      console.warn('Failed to generate previews:', error);
      // Don't fail the scan if preview generation fails
    }
    
    // Mark as ready after successful scan
    await markScanReady(filename);
    
    return {
      success: true,
      filename,
      filepath,
      message: `Successfully scanned ${options.batch ? 'multiple pages' : 'document'} to ${filename}`,
    };
  } catch (error) {
    console.error('Scan error:', error);
    // Remove pending status on error
    await markScanReady(filename).catch(() => {});
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown scan error',
    };
  }
}

/**
 * Get list of recent scans
 */
export async function getRecentScans(limit: number = 20): Promise<ScanFile[]> {
  await ensureDataDir();
  
  try {
    const files = await fs.readdir(DATA_DIR);
    const pdfFiles = files.filter(f => f.endsWith('.pdf') && f.startsWith('scan-'));
    
    // Get metadata for all scans
    const metadata = await getAllMetadata();
    
    const scanFiles: ScanFile[] = [];
    
    for (const file of pdfFiles) {
      const filepath = path.join(DATA_DIR, file);
      try {
        const stats = await fs.stat(filepath);
        const status = metadata[file]?.status || 'ready';
        
        // Get page count for PDFs
        let pageCount: number | undefined;
        try {
          pageCount = await getPdfPageCount(filepath);
        } catch {
          pageCount = undefined;
        }
        
        scanFiles.push({
          filename: file,
          sizeKB: Math.round(stats.size / 1024),
          timestamp: stats.mtime.toISOString(),
          path: filepath,
          status,
          pageCount,
        });
      } catch (error) {
        // Skip files we can't stat
        continue;
      }
    }
    
    // Sort by timestamp descending
    scanFiles.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    
    return scanFiles.slice(0, limit);
  } catch (error) {
    console.error('Failed to get recent scans:', error);
    return [];
  }
}

/**
 * Get default scan options from environment
 */
export function getDefaultScanOptions(): ScanOptions {
  return {
    device: SCAN_DEVICE || undefined,
    resolution: parseInt(SCAN_RESOLUTION, 10),
    mode: (SCAN_MODE as ScanOptions['mode']) || 'Color',
    source: 'Flatbed',
    batch: false,
  };
}
