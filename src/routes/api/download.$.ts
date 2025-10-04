import { createAPIFileRoute } from '@tanstack/react-start/api';

import fs from 'fs/promises';
import path from 'path';

const DATA_DIR = process.env.DATA_DIR || '/data';


export const APIRoute = createAPIFileRoute('/api/download/$')({
  GET: async ({ request, params }) => {
    try {
      const { _splat } = params;
      
      // Allow paths with forward slashes for preview images (e.g., .previews/scan.pdf/page-1.png)
      if (_splat?.includes('..')) {
        return new Response('Invalid filename', { status: 400 });
      }
      
      // Allow both PDF files and PNG preview images
      if (!_splat?.endsWith('.png') && !_splat?.endsWith('.pdf') && !_splat?.endsWith('.jpg')) {
        return new Response('Only PDF and PNG files can be downloaded', { status: 400 });
      }
      
      const filepath = path.join(DATA_DIR, _splat);
      
      try {
        await fs.access(filepath);
      } catch {
        return new Response('File not found', { status: 404 });
      }
      
      const fileBuffer = await fs.readFile(filepath);
      
      // Determine content type based on file extension
      const contentType = _splat.endsWith('.png') ? 'image/png' : _splat.endsWith('.jpg') ? 'image/jpeg' : 'application/pdf';
      const disposition = _splat.endsWith('.png') ? 'inline' : `attachment; filename="${path.basename(_splat)}"`;
      
      return new Response(new Uint8Array(fileBuffer), {
        headers: {
          'Content-Type': contentType,
          'Content-Disposition': disposition,
          'Content-Length': fileBuffer.length.toString(),
        },
      });
    } catch (error) {
      console.error('Download error:', error);
      return new Response('Internal server error', { status: 500 });
    }
  },
});
