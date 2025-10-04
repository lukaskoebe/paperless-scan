import fs from 'fs/promises';
import path from 'path';
import { deletePdfPreviews } from './pdf-service';

const DATA_DIR = process.env.DATA_DIR || '/data';
const METADATA_FILE = path.join(DATA_DIR, '.metadata.json');

export interface ScanMetadata {
  filename: string;
  status: 'pending' | 'ready' | 'uploaded';
  uploadedAt?: string;
}

interface MetadataStore {
  scans: Record<string, ScanMetadata>;
}

/**
 * Load metadata from disk
 */
async function loadMetadata(): Promise<MetadataStore> {
  try {
    const data = await fs.readFile(METADATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    return { scans: {} };
  }
}

/**
 * Save metadata to disk
 */
async function saveMetadata(metadata: MetadataStore): Promise<void> {
  await fs.writeFile(METADATA_FILE, JSON.stringify(metadata, null, 2), 'utf-8');
}

/**
 * Mark a scan as pending
 */
export async function markScanPending(filename: string): Promise<void> {
  const metadata = await loadMetadata();
  metadata.scans[filename] = {
    filename,
    status: 'pending',
  };
  await saveMetadata(metadata);
}

/**
 * Mark a scan as ready
 */
export async function markScanReady(filename: string): Promise<void> {
  const metadata = await loadMetadata();
  if (metadata.scans[filename]) {
    metadata.scans[filename].status = 'ready';
  } else {
    metadata.scans[filename] = {
      filename,
      status: 'ready',
    };
  }
  await saveMetadata(metadata);
}

/**
 * Mark a scan as uploaded
 */
export async function markScanUploaded(filename: string): Promise<void> {
  const metadata = await loadMetadata();
  metadata.scans[filename] = {
    filename,
    status: 'uploaded',
    uploadedAt: new Date().toISOString(),
  };
  await saveMetadata(metadata);
}

/**
 * Get scan status
 */
export async function getScanStatus(filename: string): Promise<'pending' | 'ready' | 'uploaded'> {
  const metadata = await loadMetadata();
  return metadata.scans[filename]?.status || 'ready';
}

/**
 * Get all metadata
 */
export async function getAllMetadata(): Promise<Record<string, ScanMetadata>> {
  const metadata = await loadMetadata();
  return metadata.scans;
}

/**
 * Delete uploaded scans
 */
export async function deleteUploadedScans(): Promise<{ deleted: string[]; errors: string[] }> {
  const metadata = await loadMetadata();
  const deleted: string[] = [];
  const errors: string[] = [];
  
  for (const [filename, meta] of Object.entries(metadata.scans)) {
    if (meta.status === 'uploaded') {
      try {
        const filepath = path.join(DATA_DIR, filename);
        await fs.unlink(filepath);
        
        // Delete preview images
        await deletePdfPreviews(filename).catch(() => {});
        
        delete metadata.scans[filename];
        deleted.push(filename);
      } catch (error) {
        errors.push(filename);
      }
    }
  }
  
  await saveMetadata(metadata);
  return { deleted, errors };
}

/**
 * Delete all scans
 */
export async function deleteAllScans(): Promise<{ deleted: string[]; errors: string[] }> {
  const metadata = await loadMetadata();
  const deleted: string[] = [];
  const errors: string[] = [];
  
  for (const [filename] of Object.entries(metadata.scans)) {
    try {
      const filepath = path.join(DATA_DIR, filename);
      await fs.unlink(filepath);

      // Delete preview images
      await deletePdfPreviews(filename).catch(() => {});

      delete metadata.scans[filename];
      deleted.push(filename);
    } catch (error) {
      errors.push(filename);
    }
  }
  
  await saveMetadata(metadata);
  return { deleted, errors };
}
