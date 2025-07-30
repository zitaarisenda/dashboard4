import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Target, Table } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GCGData } from '@/types/gcg';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from 'recharts';

const PageB: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const year = parseInt(searchParams.get('year') || '');
  const section = searchParams.get('section');
  const [yearData, setYearData] = useState<GCGData[]>([]);
  const [dataError, setDataError] = useState<string | null>(null);

  useEffect(() => {
    const storedData = localStorage.getItem('gcgData');
    if (!storedData) {
      setDataError('Data tidak ditemukan di localStorage. Silakan upload file data terlebih dahulu.');
      setYearData([]);
      return;
    }
    try {
      const allData: GCGData[] = JSON.parse(storedData);
      if (!Array.isArray(allData)) {
        setDataError('Format data di localStorage tidak valid.');
        setYearData([]);
        return;
      }
      const filteredData = allData.filter(row => row.Tahun === year);
      setYearData(filteredData);
      setDataError(null);
    } catch (e) {
      setDataError('Gagal membaca data dari localStorage. Format JSON tidak valid.');
      setYearData([]);
    }
  }, [year]);

  // Find the roman numeral for this section
  const level3Data = yearData.filter(row => row.Level === 3);
  const sectionData = level3Data.find(row => row.Section === section);
  
  // Get indicators (Level 2 data) for this section
  const level2Data = yearData.filter(row => row.Level === 2 && row.Section === section);

  // Convert section to roman numeral for display
  const uniqueSections = [...new Set(
    level3Data
      .map(row => row.Section)
      .filter(s => s && s.trim() !== '')
  )].sort();
  
  const sectionIndex = uniqueSections.findIndex(s => s === section);
  const romanNumerals = ['I', 'II', 'III', 'IV', 'V', 'VI'];
  const romanNumeral = romanNumerals[sectionIndex] || sectionIndex + 1;

  // Process indicator data, use 'No' for x-axis
  const indicatorData = level2Data.map((row) => ({
    no: row.No ?? '',
    capaian: row.Capaian || 0,
    bobot: row.Bobot || 0,
    skor: row.Skor || 0,
    jumlah_parameter: row.Jumlah_Parameter || 0
  }));

  // Prepare chart data for other charts
  const chartData = indicatorData.map((indicator) => ({
    no: indicator.no,
    bobot: indicator.bobot,
    skor: indicator.skor,
    jumlah_parameter: indicator.jumlah_parameter
  }));

  if (dataError) {
    return (
      <div className="min-h-screen bg-dashboard-bg p-6">
        <div className="max-w-6xl mx-auto">
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-red-600 font-semibold">{dataError}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }
  if (!sectionData) {
    return (
      <div className="min-h-screen bg-dashboard-bg p-6">
        <div className="max-w-6xl mx-auto">
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground">Data untuk aspek {section} tahun {year} tidak ditemukan</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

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
              <Target className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-bold">
                Aspek {romanNumeral} - Tahun {year}
              </h1>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Left: Capaian per Indikator - Bar Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Capaian per Indikator</CardTitle>
            </CardHeader>
            <CardContent>
              {indicatorData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={indicatorData} margin={{ top: 30 }} style={{ overflow: 'visible' }}>
                    <XAxis dataKey="no" height={40} />
                    <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                    <Bar
                      dataKey="capaian"
                      fill="hsl(var(--primary))"
                      name="Capaian"
                      label={{ position: 'top', formatter: (value: number) => Number.isInteger(value) ? value : value.toFixed(1) }}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="p-8 text-center">
                  <p className="text-muted-foreground">Tidak ada data indikator Level 2 untuk aspek ini</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Top Right: Diagram Batang Jumlah Parameter */}
          <Card>
            <CardHeader>
              <CardTitle>Jumlah Parameter per Indikator</CardTitle>
            </CardHeader>
            <CardContent>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData} margin={{ top: 30 }} style={{ overflow: 'visible' }}>
                    <XAxis 
                      dataKey="no"
                      height={40}
                    />
                    <YAxis />
                    <Bar 
                      dataKey="jumlah_parameter" 
                      fill="hsl(var(--primary))"
                      name="Jumlah Parameter"
                      label={{ position: 'top', formatter: (value: number) => value }}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center">
                  <p className="text-muted-foreground">Tidak ada data untuk ditampilkan</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Bottom: Bobot dan Skor per Indikator (Full Width) */}
          <div className="col-span-1 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Bobot dan Skor per Indikator</CardTitle>
              </CardHeader>
              <CardContent>
                {/* Legend */}
                <div className="flex items-center space-x-6 mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="inline-block w-4 h-4 rounded" style={{ background: '#2b6cb0' }}></span>
                    <span className="text-sm">Bobot</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="inline-block w-4 h-4 rounded" style={{ background: '#90cdf4' }}></span>
                    <span className="text-sm">Skor</span>
                  </div>
                </div>
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={chartData} margin={{ top: 30 }} style={{ overflow: 'visible' }}>
                      <XAxis 
                        dataKey="no"
                        height={40}
                      />
                      <YAxis />
                      <Bar 
                        dataKey="bobot" 
                        fill="#2b6cb0" 
                        name="Bobot"
                        label={{ position: 'top', formatter: (value: number) => value.toFixed(2) }}
                      />
                      <Bar 
                        dataKey="skor" 
                        fill="#90cdf4" 
                        name="Skor"
                        label={{ position: 'top', formatter: (value: number) => value.toFixed(2) }}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[350px] flex items-center justify-center">
                    <p className="text-muted-foreground">Tidak ada data untuk ditampilkan</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Footer buttons */}
        <div className="flex justify-end space-x-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/page-c?year=${year}&section=${section}`)}
            className="flex items-center space-x-2"
          >
            <Table className="h-4 w-4" />
            <span>Lihat Tabel</span>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PageB;