import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { applyPdfEdits, uploadToPaperless, extractPdfPreviews } from '@/lib/scanner-api';
import type { ScanFile, PageRotation } from '@/types/scanner';

interface DocumentEditorProps {
  scan: ScanFile | null;
  onClose: () => void;
}

export function DocumentEditor({ scan, onClose }: DocumentEditorProps) {
  const queryClient = useQueryClient();
  const [rotations, setRotations] = useState<PageRotation[]>([]);
  const [pageOrder, setPageOrder] = useState<number[]>([]);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [previews, setPreviews] = useState<string[]>([]);
  const [mode, setMode] = useState<'edit' | 'upload'>('edit');

  // Fetch previews when scan changes
  useEffect(() => {
    if (scan) {
      extractPdfPreviews({ data: { filename: scan.filename } }).then(setPreviews);
    } else {
      setPreviews([]);
    }
  }, [scan]);

  // Initialize page order when scan changes
  useEffect(() => {
    if (scan?.pageCount) {
      setPageOrder(Array.from({ length: scan.pageCount }, (_, i) => i + 1));
    }
  }, [scan?.pageCount]);
  
  // Apply edits mutation
  const editMutation = useMutation({
    mutationFn: (data: { filename: string; rotations: PageRotation[]; pageOrder: number[] }) =>
      applyPdfEdits({ data }),
    onSuccess: () => {
      setStatusMessage({ type: 'success', text: 'Document edited successfully' });
      queryClient.invalidateQueries({ queryKey: ['recentScans'] });
    },
    onError: (error) => {
      setStatusMessage({ type: 'error', text: error.message });
    },
  });
  
  // Upload mutation
  const uploadMutation = useMutation({
    mutationFn: (data: { filepath: string; filename: string }) =>
      uploadToPaperless({ data }),
    onSuccess: () => {
      setStatusMessage({ type: 'success', text: 'Uploaded to paperless-ngx' });
      queryClient.invalidateQueries({ queryKey: ['recentScans'] });
      setTimeout(onClose, 1500);
    },
    onError: (error) => {
      setStatusMessage({ type: 'error', text: error.message });
    },
  });
  
  const handleRotatePage = (pageNumber: number) => {
    setRotations((prev) => {
      const existing = prev.find((r) => r.pageNumber === pageNumber);
      if (existing) {
        const newRotation = ((existing.rotation + 90) % 360) as 0 | 90 | 180 | 270;
        if (newRotation === 0) {
          return prev.filter((r) => r.pageNumber !== pageNumber);
        }
        return prev.map((r) =>
          r.pageNumber === pageNumber ? { ...r, rotation: newRotation } : r
        );
      } else {
        return [...prev, { pageNumber, rotation: 90 }];
      }
    });
  };
  
  const handleMovePageUp = (index: number) => {
    if (index === 0) return;
    setPageOrder((prev) => {
      const newOrder = [...prev];
      [newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]];
      return newOrder;
    });
  };
  
  const handleMovePageDown = (index: number) => {
    if (!scan?.pageCount || index === scan.pageCount - 1) return;
    setPageOrder((prev) => {
      const newOrder = [...prev];
      [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
      return newOrder;
    });
  };
  
  const handleApplyEdits = async () => {
    if (!scan) return;
    
    // Only apply if there are changes
    const hasRotations = rotations.length > 0;
    const hasReorder = pageOrder.some((page, idx) => page !== idx + 1);
    
    if (!hasRotations && !hasReorder) {
      setStatusMessage({ type: 'error', text: 'No changes to apply' });
      return;
    }
    
    setStatusMessage(null);
    editMutation.mutate({
      filename: scan.filename,
      rotations,
      pageOrder: hasReorder ? pageOrder : [],
    });
  };
  
  const handleUpload = () => {
    if (!scan) return;
    
    setStatusMessage(null);
    uploadMutation.mutate({
      filepath: scan.path,
      filename: scan.filename,
    });
  };
  
  const getPageRotation = (pageNumber: number): number => {
    return rotations.find((r) => r.pageNumber === pageNumber)?.rotation || 0;
  };
  
  if (!scan) return null;
  
  const hasChanges = rotations.length > 0 || pageOrder.some((page, idx) => page !== idx + 1);
  
  return (
    <Dialog open={!!scan} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Document</DialogTitle>
          <DialogDescription>
            {scan.filename} • {scan.pageCount} page{scan.pageCount !== 1 ? 's' : ''}
          </DialogDescription>
        </DialogHeader>

        {/* Stepper for Edit/Upload mode */}
        <div className="flex gap-4 mb-4">
          <Button variant={mode === 'edit' ? 'default' : 'outline'} onClick={() => setMode('edit')}>
            Edit
          </Button>
          <Button variant={mode === 'upload' ? 'default' : 'outline'} onClick={() => setMode('upload')}>
            Upload
          </Button>
        </div>

        {mode === 'edit' ? (
          <div className="space-y-4">
            {/* Page List with Thumbnails */}
            <div className="grid grid-cols-1 gap-2">
              {pageOrder.map((pageNumber, index) => {
                const rotation = getPageRotation(pageNumber);
                // Show up to 3 stacked thumbnails for each page
                const previewImg = previews[pageNumber - 1];
                return (
                  <div
                    key={`${pageNumber}-${index}`}
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-md bg-white"
                  >
                    <div className="flex items-center gap-4">
                      <div className="relative w-16 h-20">
                        {/* Stacked thumbnails for up to 3 pages */}
                        {previewImg && (
                          <img
                            src={`/api/download/${previewImg}`}
                            alt={`Page ${pageNumber}`}
                            className="absolute left-0 top-0 w-16 h-20 object-cover rounded shadow"
                            style={{ transform: `rotate(${rotation}deg)` }}
                          />
                        )}
                        {/* Optionally, stack more images for multi-page preview */}
                        {scan.pageCount && scan.pageCount > 1 && index < 3 &&
                          Array.from({ length: Math.min(3, scan.pageCount - index) }, (_, i) => (
                            previews[pageNumber - 1 + i] && (
                              <img
                                key={i}
                                src={`/api/download/${previews[pageNumber - 1 + i]}`}
                                alt={`Page ${pageNumber + i}`}
                                className={`absolute left-[${i * 8}px] top-[${i * 8}px] w-16 h-20 object-cover rounded shadow opacity-${100 - i * 30}`}
                                style={{ zIndex: 3 - i, transform: `rotate(${rotation}deg)` }}
                              />
                            )
                          ))}
                      </div>
                      <div>
                        <div className="font-medium">Page {pageNumber}</div>
                        {rotation > 0 && (
                          <div className="text-sm text-gray-500">Rotated {rotation}°</div>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRotatePage(pageNumber)}
                        disabled={editMutation.isPending || uploadMutation.isPending}
                      >
                        🔄 Rotate
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleMovePageUp(index)}
                        disabled={index === 0 || editMutation.isPending || uploadMutation.isPending}
                      >
                        ↑
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleMovePageDown(index)}
                        disabled={
                          index === pageOrder.length - 1 ||
                          editMutation.isPending ||
                          uploadMutation.isPending
                        }
                      >
                        ↓
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
            {/* Status Message */}
            {statusMessage && (
              <div
                className={`p-3 rounded-md ${
                  statusMessage.type === 'success'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                {statusMessage.text}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-lg font-medium mb-2">Ready to upload your document to paperless-ngx?</div>
            <div className="flex gap-2">
              <Button
                onClick={handleUpload}
                disabled={editMutation.isPending || uploadMutation.isPending || scan.status === 'uploaded'}
              >
                {uploadMutation.isPending ? (
                  <>
                    <Spinner className="w-4 h-4 mr-2" />
                    Uploading...
                  </>
                ) : scan.status === 'uploaded' ? (
                  'Already Uploaded'
                ) : (
                  'Upload to Paperless'
                )}
              </Button>
            </div>
            {/* Status Message */}
            {statusMessage && (
              <div
                className={`p-3 rounded-md ${
                  statusMessage.type === 'success'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                {statusMessage.text}
              </div>
            )}
          </div>
        )}
        <DialogFooter className="flex gap-2">
          <Button variant="outline" onClick={onClose} disabled={editMutation.isPending || uploadMutation.isPending}>
            Close
          </Button>
          {mode === 'edit' && hasChanges && (
            <Button
              onClick={handleApplyEdits}
              disabled={editMutation.isPending || uploadMutation.isPending}
            >
              {editMutation.isPending ? (
                <>
                  <Spinner className="w-4 h-4 mr-2" />
                  Applying...
                </>
              ) : (
                'Apply Changes'
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
