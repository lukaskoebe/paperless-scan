import { createFileRoute } from '@tanstack/react-router';
import { ScannerForm } from '@/components/scanner/ScannerForm';
import { RecentScans } from '@/components/scanner/RecentScans';

export const Route = createFileRoute('/scanner')({
  component: ScannerPage,
});

function ScannerPage() {
  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-8">Document Scanner</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-26">
        <div>
          <ScannerForm />
        </div>
        
        <div>
          <RecentScans />
        </div>
      </div>
    </div>
  );
}
