# Paperless Scanner Web Application

A modern web-based document scanner application built with TanStack Start that provides a browser interface for SANE-compatible scanners with direct upload integration to paperless-ngx document management system.

## Features

- **🖨️ SANE Scanner Support**: Works with any SANE-compatible scanner
- **📄 Multiple Scan Modes**: Flatbed, ADF, and ADF Duplex
- **🎨 Color Options**: Color, Grayscale, and Lineart scanning
- **📚 Batch Scanning**: Multi-page document scanning via ADF
- **📤 Paperless Integration**: Direct upload to paperless-ngx
- **📥 Download Scans**: Download scanned PDFs directly
- **🔄 Real-time Updates**: Automatic refresh of recent scans

## Technology Stack

- **TanStack Start** - Full-stack React framework
- **TanStack Router** - Type-safe routing
- **TanStack Query** - Server state management
- **React** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI components
- **SANE** - Scanner backend

## Environment Variables

Create a `.env` file:

```bash
# Data Storage
DATA_DIR=/data

# Default Scan Settings
SCAN_RESOLUTION=300
SCAN_MODE=Color
SCAN_DEVICE=

# Paperless-ngx Integration (optional)
PAPERLESS_URL=https://paperless.example.com
PAPERLESS_TOKEN=your-api-token-here
```

## Installation

```bash
pnpm install
pnpm dev
```

## Docker

```bash
docker-compose up -d
```

## Usage

1. Navigate to `/scanner`
2. Select scanner device
3. Configure settings
4. Click "Start Scan"
5. Download or upload to paperless

## License

MIT
