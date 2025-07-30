import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { GCGData } from '@/types/gcg';

const PageC: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const year = parseInt(searchParams.get('year') || '');
  const section = searchParams.get('section');
  const [yearData, setYearData] = useState<GCGData[]>([]);

  useEffect(() => {
    const storedData = localStorage.getItem('gcgData');
    if (storedData) {
      const allData: GCGData[] = JSON.parse(storedData);
      let filteredData = allData.filter(row => row.Tahun === year);
      
      // If section is specified, filter by section too
      if (section) {
        filteredData = filteredData.filter(row => row.Section === section);
      }
      
      setYearData(filteredData.sort((a, b) => a.Level - b.Level));
    }
  }, [year, section]);

  const getTitle = () => {
    if (section) {
      // Find the roman numeral for this section
      const level3Data = yearData.filter(row => row.Level === 3);
      const uniqueSections = [...new Set(
        level3Data
          .map(row => row.Section)
          .filter(s => s && s.trim() !== '')
      )].sort();
      
      const sectionIndex = uniqueSections.findIndex(s => s === section);
      const romanNumerals = ['I', 'II', 'III', 'IV', 'V', 'VI'];
      const romanNumeral = romanNumerals[sectionIndex] || sectionIndex + 1;
      
      return `Tabel Data Aspek ${romanNumeral} (${section}) - Tahun ${year}`;
    }
    return `Tabel Data GCG Tahun ${year}`;
  };

  const getLevelName = (level: number) => {
    switch (level) {
      case 1: return 'Kategori';
      case 2: return 'Indikator';
      case 3: return 'Aspek';
      case 4: return 'Total';
      default: return `Level ${level}`;
    }
  };

  return (
    <div className="min-h-screen bg-dashboard-bg p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/')}
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Kembali ke Dashboard</span>
            </Button>
            <div className="flex items-center space-x-2">
              <FileText className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-bold">
                {getTitle()}
              </h1>
            </div>
          </div>
        </div>

        {/* Table */}
        <Card>
          <CardHeader>
            <CardTitle>Data Detail</CardTitle>
          </CardHeader>
          <CardContent>
            {yearData.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Level</TableHead>
                      <TableHead>Kategori</TableHead>
                      <TableHead>Section</TableHead>
                      <TableHead>Skor</TableHead>
                      <TableHead>Capaian (%)</TableHead>
                      <TableHead>Bobot</TableHead>
                      <TableHead>Jumlah Parameter</TableHead>
                      <TableHead>Penjelasan</TableHead>
                      <TableHead>Penilai</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {yearData.map((row, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <span className="font-medium">
                            {row.Level} - {getLevelName(row.Level)}
                          </span>
                        </TableCell>
                        <TableCell>{row.Section || '-'}</TableCell>
                        <TableCell>{row.Section || '-'}</TableCell>
                        <TableCell>
                          <span className="font-medium">
                            {row.Skor ? row.Skor.toFixed(2) : '0.00'}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className={`font-medium ${
                            (row.Capaian || 0) >= 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {row.Capaian ? 
                              `${row.Capaian >= 0 ? '+' : ''}${row.Capaian.toFixed(1)}%` : 
                              '0.0%'
                            }
                          </span>
                        </TableCell>
                        <TableCell>
                          {row.Bobot ? row.Bobot.toFixed(2) : '-'}
                        </TableCell>
                        <TableCell>
                          {row.Jumlah_Parameter || '-'}
                        </TableCell>
                        <TableCell>
                          <span className="text-sm max-w-xs truncate block">
                            {row.Penjelasan || '-'}
                          </span>
                        </TableCell>
                        <TableCell>{row.Penilai || '-'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="p-8 text-center">
                <p className="text-muted-foreground">Tidak ada data untuk ditampilkan</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Summary */}
        {yearData.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Ringkasan</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-4 bg-primary/10 rounded-lg text-center">
                  <div className="text-2xl font-bold text-primary">
                    {yearData.filter(row => row.Level === 1).length}
                  </div>
                  <div className="text-sm text-muted-foreground">Kategori</div>
                </div>
                <div className="p-4 bg-chart-success/10 rounded-lg text-center">
                  <div className="text-2xl font-bold text-chart-success">
                    {yearData.filter(row => row.Level === 2).length}
                  </div>
                  <div className="text-sm text-muted-foreground">Indikator</div>
                </div>
                <div className="p-4 bg-chart-warning/10 rounded-lg text-center">
                  <div className="text-2xl font-bold text-chart-warning">
                    {yearData.filter(row => row.Level === 3).length}
                  </div>
                  <div className="text-sm text-muted-foreground">Aspek</div>
                </div>
                <div className="p-4 bg-chart-secondary/10 rounded-lg text-center">
                  <div className="text-2xl font-bold text-chart-secondary">
                    {yearData.filter(row => row.Level === 4).length}
                  </div>
                  <div className="text-sm text-muted-foreground">Total</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default PageC;