This project is a web-based document scanner application for paperless-ngx integration.

The repository is based on a boilerplate that originally contained a hangman game. Please only remove files that are not needed for the scanner application when explicitly requested.

Use exclusively shadcn ui components and corresponding Tailwind classes for the UI. Other UI libraries or components must not be used. If really necessary and not already available, additional shadcn ui components can be installed.

Currently available shadcn ui components:

- badge
- button
- card
- dialog
- input
- label
- spinner

Please update this list when you install additional shadcn ui components.

## Recent Feature Additions

**Document Management:**
- Pending state tracking during scanning
- Upload status tracking (ready/uploaded)
- Document editing (rotate pages, reorder pages)
- Confirmation before re-uploading
- Clear uploaded documents functionality

**Services:**
- `src/lib/metadata-service.ts` - Track scan status and upload state
- `src/lib/pdf-service.ts` - PDF manipulation (rotation, reordering, page count)

## Project Architecture

**Server-side functionality:**
- `src/lib/scanner-service.ts` - SANE scanner operations (device detection, scanning, PDF generation)
- `src/lib/paperless-service.ts` - Paperless-ngx API integration (uploads)
- `src/lib/scanner-api.ts` - Server functions using `createServerFn`

**Client-side components:**
- `src/components/scanner/ScannerForm.tsx` - Scanner configuration and control
- `src/components/scanner/RecentScans.tsx` - List of recently scanned documents

**Routes:**
- `src/routes/scanner.tsx` - Main scanner page
- `src/routes/api/download.$filename.ts` - PDF download API endpoint

**Key patterns:**
- Use TanStack Query for async operations (`useQuery`, `useMutation`)
- Server functions with `createServerFn` for backend operations
- Type-safe with TypeScript throughout
- Zod schemas for validation

Für die Kommunikation zwischen Frontend und Backend nutze @tanstack/react-query in Kombination mit dem @tanstack/start Framework und createServerFn:

```typescript
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const projectSchema = z.object({
  name: z.string(),
  startDate: z.string(),
  endDate: z.string().optional(),
});

const createProject = createServerFn()
  .validator(projectSchema)
  .handler(({ data }) => {
    // Hier kann die Projekterstellung erfolgen
    return data.name;
  });

// Beispiel für die Verwendung
createProject({
  data: {
    name: "Neubau Bürogebäude",
    startDate: "2025-09-15",
  },
});
```