import React, { useState } from 'react';
import { BarChart3, Upload, TrendingUp, FileSpreadsheet } from 'lucide-react';
import { FileUpload } from '@/components/FileUpload';
import { GCGChart } from '@/components/GCGChart';
import { parseFile } from '@/utils/fileParser';
import { processGCGData } from '@/utils/gcgDataProcessor';
import { GCGData, ProcessedGCGData } from '@/types/gcg';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

const Index = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [gcgData, setGcgData] = useState<ProcessedGCGData[]>([]);
  const [fileName, setFileName] = useState<string>('');
  const [chartMode, setChartMode] = useState<'aspek' | 'tahun'>('aspek');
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

      <div className="w-full py-0 space-y-0">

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
          <div className="space-y-0">
            <FileUpload onFileSelect={handleFileSelect} isLoading={isLoading} />
            <GCGChart data={gcgData} chartMode={chartMode} setChartMode={setChartMode} />
          </div>
        )}
      </div>
    </div>
  );
};

export default Index;