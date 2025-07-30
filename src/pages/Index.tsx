import React, { useState } from 'react';
import { BarChart3, Upload, TrendingUp, FileSpreadsheet } from 'lucide-react';
import { FileUpload } from '@/components/FileUpload';
import { GCGChart } from '@/components/GCGChart';
import { parseFile } from '@/utils/fileParser';
import { processGCGData } from '@/utils/gcgDataProcessor';
import { GCGData, ProcessedGCGData } from '@/types/gcg';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

const Index = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [gcgData, setGcgData] = useState<ProcessedGCGData[]>([]);
  const [fileName, setFileName] = useState<string>('');
  const { toast } = useToast();

  const handleFileSelect = async (file: File) => {
    setIsLoading(true);
    setFileName(file.name);
    try {
      const rawData: GCGData[] = await parseFile(file);
      if (rawData.length === 0) {
        throw new Error('File tidak mengandung data yang valid');
      }
      // Simpan hasil parsing ke localStorage agar bisa diakses PageA/PageB
      localStorage.setItem('gcgData', JSON.stringify(rawData));
      const processedData = processGCGData(rawData);
      if (processedData.length === 0) {
        throw new Error('Data tidak dapat diproses. Pastikan format data sesuai dengan yang diperlukan.');
      }
      setGcgData(processedData);
      toast({
        title: "File berhasil diproses",
        description: `Data dari ${file.name} telah berhasil dimuat dengan ${processedData.length} tahun data.`,
      });
    } catch (error) {
      console.error('Error processing file:', error);
      toast({
        title: "Error memproses file",
        description: error instanceof Error ? error.message : "Terjadi kesalahan saat memproses file",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dashboard-bg">
      {/* Header */}
      <div className="bg-white border-b border-border/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <BarChart3 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Dashboard Penilaian GCG</h1>
              <p className="text-sm text-muted-foreground">
                Visualisasi dan analisis skor Good Corporate Governance
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          

        </div>

        {/* File Upload Section */}
        {gcgData.length === 0 && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-xl font-semibold">Mulai Analisis GCG</h2>
              <p className="text-muted-foreground">
                Upload file Excel atau CSV untuk melihat visualisasi skor penilaian GCG
              </p>
            </div>
            <FileUpload onFileSelect={handleFileSelect} isLoading={isLoading} />
          </div>
        )}

        {/* Chart Section */}
        {gcgData.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">Visualisasi Data GCG</h2>
                {/* ...hapus keterangan data dari... */}
              </div>
              <FileUpload onFileSelect={handleFileSelect} isLoading={isLoading} />
            </div>
            
            <GCGChart data={gcgData} />
            
          </div>
        )}
      </div>
    </div>
  );
};

export default Index;