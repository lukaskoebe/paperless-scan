import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Badge } from '@/components/ui/badge';
import { 
  getDevices, 
  performScan,
  getDefaultOptions 
} from '@/lib/scanner-api';
import type { ScanOptions } from '@/types/scanner';

export function ScannerForm() {
  const queryClient = useQueryClient();
  
  // Scanner form state
  const [device, setDevice] = useState<string>('');
  const [resolution, setResolution] = useState(300);
  const [mode, setMode] = useState<ScanOptions['mode']>('Color');
  const [source, setSource] = useState<ScanOptions['source']>('Flatbed');
  const [batch, setBatch] = useState(false);
  const [duplex, setDuplex] = useState(false);
  const [duplexStep, setDuplexStep] = useState<'front' | 'back' | null>(null);
  const [duplexFrontFile, setDuplexFrontFile] = useState<string | null>(null);
  
  // Status messages
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  // Load default options
  const { data: defaultOptions } = useQuery({
    queryKey: ['defaultOptions'],
    queryFn: () => getDefaultOptions(),
  });
  
  // Load devices
  const { data: devices, isLoading: devicesLoading, refetch: refetchDevices } = useQuery({
    queryKey: ['devices'],
    queryFn: () => getDevices(),
  });
  
  // Scan mutation
  const scanMutation = useMutation({
    mutationFn: (options: ScanOptions) => performScan({ data: options }),
    onSuccess: (result) => {
      if (result.success) {
        // Handle duplex workflow
        if (duplex && duplexStep === 'front') {
          setDuplexStep('back');
          setDuplexFrontFile(result.filename || null);
          setStatusMessage({ 
            type: 'success', 
            text: result.message || 'Front pages scanned. Now flip the stack and scan the back pages.' 
          });
        } else if (duplex && duplexStep === 'back') {
          setDuplexStep(null);
          setDuplexFrontFile(null);
          setDuplex(false);
          setStatusMessage({ 
            type: 'success', 
            text: result.message || 'Duplex scan completed successfully!' 
          });
        } else {
          setStatusMessage({ 
            type: 'success', 
            text: result.message || 'Scan completed successfully. Use "Edit & Upload" to review and upload.' 
          });
        }
        
        // Refresh recent scans list
        queryClient.invalidateQueries({ queryKey: ['recentScans'] });
      } else {
        setStatusMessage({ type: 'error', text: result.error || 'Scan failed' });
      }
    },
    onError: (error) => {
      setStatusMessage({ type: 'error', text: error.message });
      // Reset duplex state on error
      if (duplex) {
        setDuplexStep(null);
        setDuplexFrontFile(null);
      }
    },
  });
  
  const handleScan = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatusMessage(null);
    
    const options: ScanOptions = {
      device: device || undefined,
      resolution,
      mode,
      source,
      batch,
      duplex: duplex && batch && source === 'ADF',
      duplexStep: duplex && batch && source === 'ADF' ? (duplexStep || 'front') : undefined,
      duplexFrontFile: duplexStep === 'back' ? duplexFrontFile || undefined : undefined,
    };
    
    scanMutation.mutate(options);
  };
  
  const handleRefreshDevices = () => {
    refetchDevices();
  };
  
  // Set default values from server when they load
  useEffect(() => {
    if (defaultOptions) {
      console.log('Loaded default options:', defaultOptions);
      setResolution(defaultOptions.resolution);
      setMode(defaultOptions.mode);
      setSource(defaultOptions.source);
      if (defaultOptions.device) {
        setDevice(defaultOptions.device);
      }
    }
  }, [defaultOptions]);
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Scanner</CardTitle>
        <CardDescription>Configure and start a new scan</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleScan} className="space-y-4">
          {/* Device Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="device">Scanner Device</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleRefreshDevices}
                disabled={devicesLoading}
              >
                {devicesLoading ? <Spinner className="w-4 h-4" /> : '🔄 Refresh'}
              </Button>
            </div>
            <select
              id="device"
              value={device}
              onChange={(e) => setDevice(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              disabled={devicesLoading || scanMutation.isPending}
            >
              <option value="">Auto-detect</option>
              {devicesLoading && <option disabled>Loading devices...</option>}
              {devices?.map((dev) => (
                <option key={dev.id} value={dev.id}>
                  {dev.displayName}
                </option>
              ))}
            </select>
          </div>
          
          {/* Resolution */}
          <div className="space-y-2">
            <Label htmlFor="resolution">Resolution (DPI)</Label>
            <Input
              id="resolution"
              type="number"
              min={75}
              max={1200}
              value={resolution}
              onChange={(e) => setResolution(parseInt(e.target.value))}
              disabled={scanMutation.isPending}
            />
          </div>
          
          {/* Color Mode */}
          <div className="space-y-2">
            <Label htmlFor="mode">Color Mode</Label>
            <select
              id="mode"
              value={mode}
              onChange={(e) => setMode(e.target.value as ScanOptions['mode'])}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              disabled={scanMutation.isPending}
            >
              <option value="Color">Color</option>
              <option value="Gray">Grayscale</option>
              <option value="Lineart">Lineart</option>
            </select>
          </div>
          
          {/* Source */}
          <div className="space-y-2">
            <Label htmlFor="source">Source</Label>
            <select
              id="source"
              value={source}
              onChange={(e) => setSource(e.target.value as ScanOptions['source'])}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              disabled={scanMutation.isPending}
            >
              <option value="Flatbed">Flatbed</option>
              <option value="ADF">ADF (Auto Document Feeder)</option>
              <option value="ADF Duplex">ADF Duplex (Both Sides)</option>
            </select>
          </div>
          
          {/* Batch Mode */}
          <div className="flex items-center space-x-2">
            <input
              id="batch"
              type="checkbox"
              checked={batch}
              onChange={(e) => {
                setBatch(e.target.checked);
                if (!e.target.checked) {
                  setDuplex(false);
                  setDuplexStep(null);
                  setDuplexFrontFile(null);
                }
              }}
              disabled={scanMutation.isPending || source === 'Flatbed'}
              className="w-4 h-4"
            />
            <Label htmlFor="batch">Batch Mode (Multi-page)</Label>
          </div>
          
          {/* Duplex Mode */}
          {batch && source === 'ADF' && (
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <input
                  id="duplex"
                  type="checkbox"
                  checked={duplex}
                  onChange={(e) => {
                    setDuplex(e.target.checked);
                    if (e.target.checked) {
                      setDuplexStep('front');
                      setDuplexFrontFile(null);
                    } else {
                      setDuplexStep(null);
                      setDuplexFrontFile(null);
                    }
                  }}
                  disabled={scanMutation.isPending}
                  className="w-4 h-4"
                />
                <Label htmlFor="duplex">Duplex Mode (Manual two-sided scan)</Label>
              </div>
              
              {duplex && duplexStep && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-blue-500">
                      {duplexStep === 'front' ? 'Step 1 of 2' : 'Step 2 of 2'}
                    </Badge>
                    <span className="text-sm text-blue-800 font-medium">
                      {duplexStep === 'front' 
                        ? '📄 Place documents face-down in ADF (scan front pages)' 
                        : '🔄 Flip the stack over and place in ADF (scan back pages)'}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
          
          {/* Scan Button */}
          <Button
            type="submit"
            disabled={scanMutation.isPending}
            className="w-full"
          >
            {scanMutation.isPending ? (
              <>
                <Spinner className="w-4 h-4 mr-2" />
                Scanning...
              </>
            ) : duplex && duplexStep === 'back' ? (
              '📄 Scan Back Pages'
            ) : (
              'Start Scan'
            )}
          </Button>
          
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
        </form>
      </CardContent>
    </Card>
  );
}
