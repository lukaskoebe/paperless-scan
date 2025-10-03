import fs from 'fs/promises';
import { Blob } from 'buffer';
import type { PaperlessConfig, UploadResult } from '../types/scanner';
import { markScanUploaded } from './metadata-service';

const PAPERLESS_URL = process.env.PAPERLESS_URL || '';
const PAPERLESS_TOKEN = process.env.PAPERLESS_TOKEN || '';

/**
 * Check if paperless is configured
 */
export function isPaperlessConfigured(): boolean {
  return Boolean(PAPERLESS_URL && PAPERLESS_TOKEN);
}

/**
 * Get paperless configuration
 */
export function getPaperlessConfig(): PaperlessConfig | null {
  if (!isPaperlessConfigured()) {
    return null;
  }
  
  return {
    url: PAPERLESS_URL,
    token: PAPERLESS_TOKEN,
  };
}

/**
 * Upload a document to paperless-ngx
 */
export async function uploadDocument(filepath: string, filename: string): Promise<UploadResult> {
  if (!isPaperlessConfigured()) {
    return {
      success: false,
      error: 'Paperless-ngx is not configured',
    };
  }
  
  try {
    // Read the file
    const fileBuffer = await fs.readFile(filepath);
    
    // Create form data
    const formData = new FormData();
    const blob = new Blob([fileBuffer], { type: 'application/pdf' }) as unknown as globalThis.Blob;
    formData.append('document', blob, filename);
    
    // Upload to paperless
    const uploadUrl = `${PAPERLESS_URL}/api/documents/post_document/`;
    const response = await fetch(uploadUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Token ${PAPERLESS_TOKEN}`,
      },
      body: formData,
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Upload failed: ${response.status} ${errorText}`);
    }
    
    // Mark as uploaded on success
    await markScanUploaded(filename);
    
    return {
      success: true,
      message: `Successfully uploaded ${filename} to paperless-ngx`,
    };
  } catch (error) {
    console.error('Paperless upload error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown upload error',
    };
  }
}
