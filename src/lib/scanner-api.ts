// Server functions for scanner operations
import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import * as scannerService from './scanner-service';
import * as paperlessService from './paperless-service';
import * as pdfService from './pdf-service';
import * as metadataService from './metadata-service';

// Get available scanner devices
export const getDevices = createServerFn().handler(async () => {
  return await scannerService.listDevices();
});

// Get recent scans
export const getRecentScans = createServerFn().handler(async () => {
  return await scannerService.getRecentScans(20);
});

// Get default scan options
export const getDefaultOptions = createServerFn().handler(async () => {
  return scannerService.getDefaultScanOptions();
});

// Check if paperless is configured
export const checkPaperlessConfig = createServerFn().handler(async () => {
  return paperlessService.isPaperlessConfigured();
});

// Scan options schema
export const scanOptionsSchema = z.object({
  device: z.string().optional(),
  resolution: z.number().min(75).max(1200),
  mode: z.enum(['Color', 'Gray', 'Lineart']),
  source: z.enum(['Flatbed', 'ADF', 'ADF Duplex']),
  batch: z.boolean(),
  duplex: z.boolean().optional(),
  duplexStep: z.enum(['front', 'back']).optional(),
  duplexFrontFile: z.string().optional(),
});

// Perform a scan
export const performScan = createServerFn()
  .validator(scanOptionsSchema)
  .handler(async ({ data }) => {
    return await scannerService.scan(data);
  });

// Upload to paperless schema
export const uploadSchema = z.object({
  filepath: z.string(),
  filename: z.string(),
});

// Upload document to paperless
export const uploadToPaperless = createServerFn()
  .validator(uploadSchema)
  .handler(async ({ data }) => {
    return await paperlessService.uploadDocument(data.filepath, data.filename);
  });

// PDF manipulation functions
export const pageRotationSchema = z.object({
  pageNumber: z.number(),
  rotation: z.union([z.literal(0), z.literal(90), z.literal(180), z.literal(270)]),
});

export const editPdfSchema = z.object({
  filename: z.string(),
  rotations: z.array(pageRotationSchema),
  pageOrder: z.array(z.number()),
});

export const applyPdfEdits = createServerFn()
  .validator(editPdfSchema)
  .handler(async ({ data }) => {
    await pdfService.applyPdfEdits(data.filename, data.rotations, data.pageOrder);
    return { success: true };
  });

// Extract PDF previews
export const previewSchema = z.object({ filename: z.string() });
export const extractPdfPreviews = createServerFn()
  .validator(previewSchema)
  .handler(async ({ data }) => {
    return await pdfService.extractPdfPreviews(data.filename);
  });

// Delete uploaded scans
export const deleteUploadedScans = createServerFn().handler(async () => {
  return await metadataService.deleteUploadedScans();
});

// Delete all scans
export const deleteAllScans = createServerFn().handler(async () => {
  return await metadataService.deleteAllScans();
});
