import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';
import type { PageRotation } from '../types/scanner';

const execAsync = promisify(exec);

const DATA_DIR = process.env.DATA_DIR || '/data';

/**
 * Get number of pages in a PDF
 */
export async function getPdfPageCount(filepath: string): Promise<number> {
  try {
    const { stdout } = await execAsync(`pdfinfo "${filepath}" | grep Pages | awk '{print $2}'`);
    return parseInt(stdout.trim(), 10) || 1;
  } catch (error) {
    // Fallback: try with pdftk
    try {
      const { stdout } = await execAsync(`pdftk "${filepath}" dump_data | grep NumberOfPages | awk '{print $2}'`);
      return parseInt(stdout.trim(), 10) || 1;
    } catch {
      console.error('Failed to get PDF page count:', error);
      return 1;
    }
  }
}

/**
 * Rotate PDF pages
 */
export async function rotatePdfPages(
  filepath: string,
  rotations: PageRotation[]
): Promise<void> {
  if (rotations.length === 0) return;
  
  const tmpPath = filepath.replace('.pdf', '.tmp.pdf');
  
  try {
    // Build rotation arguments for pdftk
    // Example: pdftk input.pdf cat 1east 2-3 4north output output.pdf
    const rotationMap: Record<number, string> = {};
    for (const { pageNumber, rotation } of rotations) {
      const direction = rotation === 90 ? 'east' 
        : rotation === 180 ? 'north' 
        : rotation === 270 ? 'west' 
        : '';
      if (direction) {
        rotationMap[pageNumber] = direction;
      }
    }
    
    const pageCount = await getPdfPageCount(filepath);
    const rotationArgs: string[] = [];
    
    for (let i = 1; i <= pageCount; i++) {
      if (rotationMap[i]) {
        rotationArgs.push(`${i}${rotationMap[i]}`);
      } else {
        rotationArgs.push(`${i}`);
      }
    }
    
    const cmd = `pdftk "${filepath}" cat ${rotationArgs.join(' ')} output "${tmpPath}"`;
    await execAsync(cmd);
    
    // Replace original with rotated version
    await fs.rename(tmpPath, filepath);
  } catch (error) {
    // Clean up temp file if it exists
    await fs.unlink(tmpPath).catch(() => {});
    throw error;
  }
}

/**
 * Reorder PDF pages
 */
export async function reorderPdfPages(
  filepath: string,
  newOrder: number[]
): Promise<void> {
  if (newOrder.length === 0) return;
  
  const tmpPath = filepath.replace('.pdf', '.tmp.pdf');
  
  try {
    // Build page order string for pdftk
    // Example: pdftk input.pdf cat 3 1 2 output output.pdf
    const orderString = newOrder.join(' ');
    
    const cmd = `pdftk "${filepath}" cat ${orderString} output "${tmpPath}"`;
    await execAsync(cmd);
    
    // Replace original with reordered version
    await fs.rename(tmpPath, filepath);
  } catch (error) {
    // Clean up temp file if it exists
    await fs.unlink(tmpPath).catch(() => {});
    throw error;
  }
}

/**
 * Apply all edits to a PDF (rotation and reordering)
 */
export async function applyPdfEdits(
  filename: string,
  rotations: PageRotation[],
  pageOrder: number[]
): Promise<void> {
  const filepath = path.join(DATA_DIR, filename);
  
  // First apply rotations
  if (rotations.length > 0) {
    await rotatePdfPages(filepath, rotations);
  }
  
  // Then reorder pages
  if (pageOrder.length > 0) {
    await reorderPdfPages(filepath, pageOrder);
  }
}

/**
 * Interleave two PDFs for duplex scanning
 * frontPdf contains pages 1, 3, 5, 7, ...
 * backPdf contains pages 2, 4, 6, 8, ... (in reverse order as they come from scanner)
 */
export async function interleavePdfs(
  frontFilename: string,
  backFilename: string,
  outputFilename: string
): Promise<void> {
  const frontPath = path.join(DATA_DIR, frontFilename);
  const backPath = path.join(DATA_DIR, backFilename);
  const outputPath = path.join(DATA_DIR, outputFilename);
  
  try {
    // Get page counts
    const frontPageCount = await getPdfPageCount(frontPath);
    const backPageCount = await getPdfPageCount(backPath);
    
    // Build interleave command
    // For example: if front has 3 pages and back has 3 pages
    // We want: front-1, back-3, front-2, back-2, front-3, back-1
    // (back pages are reversed because they come out upside down from ADF)
    
    const pageSpec: string[] = [];
    const maxPages = Math.max(frontPageCount, backPageCount);
    
    for (let i = 1; i <= maxPages; i++) {
      // Add front page
      if (i <= frontPageCount) {
        pageSpec.push(`A${i}`);
      }
      // Add back page (reversed order)
      const backPageNum = backPageCount - i + 1;
      if (backPageNum > 0 && backPageNum <= backPageCount) {
        pageSpec.push(`B${backPageNum}`);
      }
    }
    
    // Use pdftk to interleave
    const cmd = `pdftk A="${frontPath}" B="${backPath}" cat ${pageSpec.join(' ')} output "${outputPath}"`;
    await execAsync(cmd);
    
    // Clean up front and back files
    await fs.unlink(frontPath).catch(() => {});
    await fs.unlink(backPath).catch(() => {});
  } catch (error) {
    console.error('Failed to interleave PDFs:', error);
    throw error;
  }
}

/**
 * Extract PDF pages as images for preview
 */
export async function extractPdfPreviews(
  filename: string
): Promise<string[]> {
  const filepath = path.join(DATA_DIR, filename);
  const previewDir = path.join(DATA_DIR, '.previews', filename.replace('.pdf', ''));
  
  try {
    // Create preview directory
    await fs.mkdir(previewDir, { recursive: true });
    
    // Extract pages as PNG images (low resolution for previews)
    // pdftoppm adds -1, -2, etc. to the output prefix
    const outputPrefix = path.join(previewDir, 'page');
    await execAsync(`pdftoppm -png -r 72 "${filepath}" "${outputPrefix}"`);
    
    // Get list of generated images
    const files = await fs.readdir(previewDir);
    const imageFiles = files
      .filter(f => f.endsWith('.png'))
      .sort()
      .map(f => path.join('.previews', filename.replace('.pdf', ''), f));
    
    return imageFiles;
  } catch (error) {
    console.error('Failed to extract PDF previews:', error);
    return [];
  }
}
