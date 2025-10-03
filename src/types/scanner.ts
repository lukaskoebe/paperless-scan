// Scanner-related TypeScript types

export interface DeviceInfo {
  id: string;
  displayName: string;
}

export interface ScanOptions {
  device?: string;
  resolution: number;
  mode: 'Color' | 'Gray' | 'Lineart';
  source: 'Flatbed' | 'ADF' | 'ADF Duplex';
  batch: boolean;
}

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

export interface PageRotation {
  pageNumber: number;
  rotation: 0 | 90 | 180 | 270;
}

export interface DocumentEdit {
  filename: string;
  rotations: PageRotation[];
  pageOrder: number[];
}
