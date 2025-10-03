import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Badge } from '@/components/ui/badge';
import { getRecentScans, deleteUploadedScans, deleteAllScans, checkPaperlessConfig, extractPdfPreviews, uploadToPaperless } from '@/lib/scanner-api';
import { DocumentEditor } from './DocumentEditor';
import type { ScanFile } from '@/types/scanner';

export function RecentScans() {
  const queryClient = useQueryClient();
  const [selectedScan, setSelectedScan] = useState<ScanFile | null>(null);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [showConfirmDeleteAll, setShowConfirmDeleteAll] = useState(false);
  const [previewCache, setPreviewCache] = useState<Record<string, string[]>>({});
  const [uploadingFile, setUploadingFile] = useState<string | null>(null);
  
  const { data: scans, isLoading, refetch } = useQuery({
    queryKey: ['recentScans'],
    queryFn: () => getRecentScans(),
    refetchInterval: 5000, // Refresh every 5 seconds
  });
  
  const { data: paperlessConfigured } = useQuery({
    queryKey: ['paperlessConfig'],
    queryFn: () => checkPaperlessConfig(),
  });
  
  // Load previews for all ready scans
  useEffect(() => {
    const loadPreviews = async () => {
      if (scans) {
        for (const scan of scans) {
          if (scan.status === 'ready' && !previewCache[scan.filename]) {
            try {
              const previews = await extractPdfPreviews({ data: { filename: scan.filename } });
              if (previews.length > 0) {
                setPreviewCache(prev => ({ ...prev, [scan.filename]: previews }));
              }
            } catch (error) {
              console.error(`Failed to load preview for ${scan.filename}:`, error);
            }
          }
        }
      }
    };
    loadPreviews();
  }, [scans, previewCache]);
  
  // Delete uploaded scans mutation
  const deleteMutation = useMutation({
    mutationFn: () => deleteUploadedScans(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recentScans'] });
      setShowConfirmDelete(false);
    },
  });
  
  // Delete all scans mutation
  const deleteAllMutation = useMutation({
    mutationFn: () => deleteAllScans(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recentScans'] });
      setShowConfirmDeleteAll(false);
      setPreviewCache({});
    },
  });
  
  // Upload mutation
  const uploadMutation = useMutation({
    mutationFn: (data: { filepath: string; filename: string }) => uploadToPaperless({ data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recentScans'] });
      setUploadingFile(null);
    },
    onError: () => {
      setUploadingFile(null);
    },
  });
  
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };
  
  const getStatusBadge = (status: ScanFile['status']) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-500">⏳ Scanning...</Badge>;
      case 'uploaded':
        return <Badge className="bg-green-500">✓ Uploaded</Badge>;
      default:
        return <Badge className="bg-blue-500">📄 Ready</Badge>;
    }
  };
  
  const handleDeleteUploaded = () => {
    setShowConfirmDelete(true);
  };
  
  const confirmDelete = () => {
    deleteMutation.mutate();
  };
  
  const handleDeleteAll = () => {
    setShowConfirmDeleteAll(true);
  };
  
  const confirmDeleteAll = () => {
    deleteAllMutation.mutate();
  };
  
  const handleUpload = (scan: ScanFile) => {
    setUploadingFile(scan.filename);
    const filepath = scan.filename;
    uploadMutation.mutate({ filepath, filename: scan.filename });
  };
  
  return (
    <>
      <DocumentEditor scan={selectedScan} onClose={() => setSelectedScan(null)} />
      
      <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Recent Scans</CardTitle>
            <CardDescription>Your last 20 scanned documents</CardDescription>
          </div>
          <div className="flex gap-2">
            {scans && scans.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleDeleteAll}
                disabled={deleteAllMutation.isPending}
              >
                {deleteAllMutation.isPending ? <Spinner className="w-4 h-4" /> : '🗑️ Clear All'}
              </Button>
            )}
            {scans && scans.some(s => s.status === 'uploaded') && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleDeleteUploaded}
                disabled={deleteMutation.isPending}
              >
                {deleteMutation.isPending ? <Spinner className="w-4 h-4" /> : '🗑️ Clear Uploaded'}
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isLoading}
            >
              {isLoading ? <Spinner className="w-4 h-4" /> : '🔄 Refresh'}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Spinner className="w-8 h-8" />
            <span className="ml-2">Loading scans...</span>
          </div>
        ) : scans && scans.length > 0 ? (
          <div className="space-y-2">
            {scans.map((scan) => (
              <div
                key={scan.filename}
                className="flex items-center justify-between p-3 border border-gray-200 rounded-md hover:bg-gray-50"
              >
                <div className="flex items-center gap-4 flex-1">
                  {/* Preview thumbnail - larger for better visibility */}
                  <div className="relative w-20 h-28 flex-shrink-0">
                    {previewCache[scan.filename]?.[0] ? (
                      <img
                        src={`/api/download/${previewCache[scan.filename][0]}`}
                        alt="Preview"
                        className="w-full h-full object-cover rounded shadow-md border border-gray-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-100 rounded flex items-center justify-center text-gray-400 text-sm font-medium">
                        PDF
                      </div>
                    )}
                    {scan.pageCount && scan.pageCount > 1 && (
                      <div className="absolute -bottom-2 -right-2 bg-blue-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-bold shadow-md">
                        {scan.pageCount}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <div className="font-medium text-base">{scan.filename}</div>
                      {getStatusBadge(scan.status)}
                    </div>
                    <div className="text-sm text-gray-500 mt-1">
                      {scan.sizeKB} KB • {scan.pageCount} page{scan.pageCount !== 1 ? 's' : ''} • {formatTimestamp(scan.timestamp)}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  {paperlessConfigured && scan.status === 'ready' && (
                    <Button
                      size="sm"
                      onClick={() => handleUpload(scan)}
                      disabled={uploadingFile === scan.filename}
                    >
                      {uploadingFile === scan.filename ? (
                        <>
                          <Spinner className="w-4 h-4 mr-2" />
                          Uploading...
                        </>
                      ) : (
                        '📤 Upload'
                      )}
                    </Button>
                  )}
                  {paperlessConfigured && scan.status !== 'pending' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedScan(scan)}
                    >
                      ✏️ Edit
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    asChild
                  >
                    <a href={`/api/download/${scan.filename}`} download>
                      ⬇️ Download
                    </a>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            No scans found. Start scanning to see your documents here.
          </div>
        )}
        
        {/* Confirm Delete Uploaded Dialog */}
        {showConfirmDelete && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg max-w-md">
              <h3 className="text-lg font-semibold mb-2">Clear Uploaded Documents?</h3>
              <p className="text-gray-600 mb-4">
                This will permanently delete all documents marked as uploaded. This action cannot be undone.
              </p>
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={() => setShowConfirmDelete(false)}
                  disabled={deleteMutation.isPending}
                >
                  Cancel
                </Button>
                <Button
                  onClick={confirmDelete}
                  disabled={deleteMutation.isPending}
                  className="bg-red-600 hover:bg-red-700"
                >
                  {deleteMutation.isPending ? (
                    <>
                      <Spinner className="w-4 h-4 mr-2" />
                      Deleting...
                    </>
                  ) : (
                    'Delete Uploaded'
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
        
        {/* Confirm Delete All Dialog */}
        {showConfirmDeleteAll && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg max-w-md">
              <h3 className="text-lg font-semibold mb-2">Clear All Scans?</h3>
              <p className="text-gray-600 mb-4">
                This will permanently delete ALL scanned documents. This action cannot be undone.
              </p>
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={() => setShowConfirmDeleteAll(false)}
                  disabled={deleteAllMutation.isPending}
                >
                  Cancel
                </Button>
                <Button
                  onClick={confirmDeleteAll}
                  disabled={deleteAllMutation.isPending}
                  className="bg-red-600 hover:bg-red-700"
                >
                  {deleteAllMutation.isPending ? (
                    <>
                      <Spinner className="w-4 h-4 mr-2" />
                      Deleting...
                    </>
                  ) : (
                    'Delete All'
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
    </>
  );
}
