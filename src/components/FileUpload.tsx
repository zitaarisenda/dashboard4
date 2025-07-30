import React, { useCallback } from 'react';
import { Upload, FileSpreadsheet, File } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isLoading?: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, isLoading }) => {
  const [isDragOver, setIsDragOver] = React.useState(false);
  const [manualLoaded, setManualLoaded] = React.useState(false);

  // Auto load Manual file from public folder if exists
  React.useEffect(() => {
    if (manualLoaded) return;
    const tryFetchManual = async () => {
      const manualNames = ["Manual.xlsx", "Manual.xls", "Manual.csv"];
      for (const name of manualNames) {
        try {
          const res = await fetch(`/${name}`);
          if (res.ok) {
            const blob = await res.blob();
            let file;
            try {
              file = new File([blob], name, { type: blob.type });
            } catch (err) {
              file = Object.assign(blob, { name });
            }
            onFileSelect(file);
            setManualLoaded(true);
            break;
          }
        } catch (err) {
          // ignore fetch error
        }
      }
    };
    tryFetchManual();
  }, [onFileSelect, manualLoaded]);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    const validFile = files.find(file => {
      const extension = file.name.split('.').pop()?.toLowerCase();
      return extension === 'csv' || extension === 'xlsx' || extension === 'xls';
    });
    
    if (validFile) {
      onFileSelect(validFile);
    }
  }, [onFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  }, [onFileSelect]);

  // Hide upload box if Manual file is loaded
  if (manualLoaded) return null;
  return (
    <Card className="w-full">
      <CardContent className="p-6">
        <div
          className={cn(
            "border-2 border-dashed rounded-lg p-8 text-center transition-colors",
            isDragOver ? "border-primary bg-primary/5" : "border-border",
            isLoading && "opacity-50 pointer-events-none"
          )}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <div className="flex flex-col items-center space-y-4">
            <div className="p-4 rounded-full bg-primary/10">
              <Upload className="h-8 w-8 text-primary" />
            </div>
            
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">Upload File Data GCG</h3>
              <p className="text-muted-foreground text-sm">
                Drag & drop file Excel atau CSV, atau klik untuk browse
              </p>
            </div>
            
            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
              <div className="flex items-center space-x-1">
                <FileSpreadsheet className="h-4 w-4" />
                <span>.xlsx, .xls</span>
              </div>
              <div className="flex items-center space-x-1">
                <File className="h-4 w-4" />
                <span>.csv</span>
              </div>
            </div>
            
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileInput}
              className="hidden"
              id="file-upload"
              disabled={isLoading}
            />
            
            <Button 
              variant="outline" 
              onClick={() => document.getElementById('file-upload')?.click()}
              disabled={isLoading}
            >
              {isLoading ? 'Memproses...' : 'Pilih File'}
            </Button>
          </div>
        </div>
        
        <div className="mt-4 p-4 bg-muted/50 rounded-lg">
          <h4 className="font-medium text-sm mb-2">Format Data yang Diperlukan:</h4>
          <ul className="text-xs text-muted-foreground space-y-1">
            <li>• <strong>Tahun:</strong> Tahun penilaian (contoh: 2022)</li>
            <li>• <strong>Skor:</strong> Skor penilaian (contoh: 85.232)</li>
            <li>• <strong>Level:</strong> Level data (3 untuk aspek, 4 untuk total)</li>
            <li>• <strong>Section:</strong> Nama aspek (contoh: I, II, III)</li>
            <li>• <strong>Capaian:</strong> Persentase capaian (contoh: 90.4)</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};