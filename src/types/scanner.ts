// Scanner-related TypeScript types
import type { z } from 'zod';
import type { scanOptionsSchema, pageRotationSchema } from '../lib/scanner-api';

export interface DeviceInfo {
  id: string;
  displayName: string;
}

// Derive ScanOptions from the Zod schema to ensure they stay in sync
export type ScanOptions = z.infer<typeof scanOptionsSchema>;

export interface ScanResult {
  success: boolean;
  filename?: string;
  filepath?: string;
  error?: string;
  message?: string;
}

export interface ScanFile {
  filename: string;
  sizeKB: number;
  timestamp: string;
  path: string;
  status: 'pending' | 'ready' | 'uploaded';
  pageCount?: number;
}

export interface PaperlessConfig {
  url: string;
  token: string;
}

export interface UploadResult {
  success: boolean;
  message?: string;
  error?: string;
}

// Derive PageRotation from the Zod schema to ensure they stay in sync
export type PageRotation = z.infer<typeof pageRotationSchema>;

export interface DocumentEdit {
  filename: string;
  rotations: PageRotation[];
  pageOrder: number[];
}
