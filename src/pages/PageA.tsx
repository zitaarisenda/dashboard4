import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, TrendingUp, Table } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GCGData } from '@/types/gcg';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, LabelList } from 'recharts';

const PageA: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const year = parseInt(searchParams.get('year') || '');
  const [yearData, setYearData] = useState<GCGData[]>([]);
  const [hasLevel2Data, setHasLevel2Data] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  useEffect(() => {
    // Get data from localStorage or context
    const storedData = localStorage.getItem('gcgData');
    if (!storedData) {
      setDataError('Data tidak ditemukan di localStorage. Silakan upload file data terlebih dahulu.');
      setYearData([]);
      setHasLevel2Data(false);
      return;
    }
    try {
      const allData: GCGData[] = JSON.parse(storedData);
      if (!Array.isArray(allData)) {
        setDataError('Format data di localStorage tidak valid.');
        setYearData([]);
        setHasLevel2Data(false);
        return;
      }
      const filteredData = allData.filter(row => row.Tahun === year);
      setYearData(filteredData);
      setHasLevel2Data(filteredData.some(row => row.Level === 2));
      setDataError(null);
    } catch (e) {
      setDataError('Gagal membaca data dari localStorage. Format JSON tidak valid.');
      setYearData([]);
      setHasLevel2Data(false);
    }
  }, [year]);

  const level4Data = yearData.find(row => row.Level === 4);
  const level3Data = yearData.filter(row => row.Level === 3);
  const level2Data = yearData.filter(row => row.Level === 2);

  const totalScore = level4Data?.Skor || 0;
  const penilai = level4Data?.Penilai || 'Tidak diketahui';

  // Get unique sections for aspects
  const uniqueSections = [...new Set(
    level3Data
      .map(row => row.Section)
      .filter(section => section && section.trim() !== '')
  )].sort();

  const romanNumerals = ['I', 'II', 'III', 'IV', 'V', 'VI'];

  // Process aspect data
  const aspectData = uniqueSections.map((section, index) => {
    const sectionRow = level3Data.find(row => row.Section === section);
    return {
      name: section,
      romanNumeral: romanNumerals[index] || `${index + 1}`,
      capaian: sectionRow?.Capaian || 0,
      bobot: sectionRow?.Bobot || 0,
      skor: sectionRow?.Skor || 0,
      jumlah_parameter: sectionRow?.Jumlah_Parameter || 0,
      color: `hsl(var(--aspek-${index + 1}))`
    };
  });

  // Top and Bottom 5 indicators from Level 2 data
  // Menyimpan No, Section, Deskripsi, dan Capaian
  const sortedIndicators = [...level2Data]
    .sort((a, b) => (b.Capaian ?? 0) - (a.Capaian ?? 0));

  const top5 = sortedIndicators.slice(0, 5).map(row => ({
    no: row.No ?? '',
    section: row.Section ?? '',
    deskripsi: row.Deskripsi ?? '',
    capaian: row.Capaian ?? 0
  }));
  const bottom5 = sortedIndicators.slice(-5).reverse().map(row => ({
    no: row.No ?? '',
    section: row.Section ?? '',
    deskripsi: row.Deskripsi ?? '',
    capaian: row.Capaian ?? 0
  }));

  // Pie chart data for bobot percentage
  const totalBobot = aspectData.reduce((sum, aspect) => sum + (aspect.bobot || 0), 0);
  const bobotPieData = aspectData.map((aspect, idx) => ({
    name: `Aspek ${aspect.romanNumeral}`,
    value: totalBobot > 0 ? ((aspect.bobot || 0) / totalBobot) * 100 : 0,
    color: aspect.romanNumeral === 'VI' ? '#ef4444' : aspect.color
  }));

  // Pie chart data for "Penjelasan" column (Level 3 only, per tahun)
  const penjelasanData = yearData
    .filter(row => row.Level === 3 && row.Penjelasan && row.Penjelasan.trim() !== '')
    .reduce((acc, row) => {
      const key = row.Penjelasan!;
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

  const penjelasanPieData = Object.entries(penjelasanData).map(([key, value]) => ({
    name: key,
    value
  }));

  const handleAspectClick = (aspectName: string) => {
    navigate(`/page-b?year=${year}&section=${aspectName}`);
  };

  // Custom label render for BarChart (negatif di pangkal, positif di atas)
  const renderBarLabel = (props: any) => {
    const { x, y, width, height, value } = props;
    const isNegative = value < 0;
    const displayValue = Number.isInteger(value) ? value : value.toFixed(1);
    if (isNegative) {
      // pangkal batang (insideBottom)
      return (
        <text x={x + width / 2} y={y + height + 16} fill="#fff" textAnchor="middle" fontSize="16">
          {displayValue}
        </text>
      );
    } else {
      // atas batang (top)
      return (
        <text x={x + width / 2} y={y - 8} fill="#555" textAnchor="middle" fontSize="16">
          {displayValue}
        </text>
      );
    }
  };

  // Custom label component for negative/positive values
  const CustomBarLabel = (props: any) => {
    const { x, y, width, value, height } = props;
    const isInt = Number.isInteger(value);
    const displayValue = isInt ? value : value.toFixed(1);
    // If value negative, place label above zero line
    if (value < 0) {
      return (
        <text
          x={x + width / 2}
          y={y - 6}
          textAnchor="middle"
          fill="#555"
          fontSize="13"
        >
          {displayValue}
        </text>
      );
    }
    // Positive/zero: default position (top of bar)
    return (
      <text
        x={x + width / 2}
        y={y - 6}
        textAnchor="middle"
        fill="#555"
        fontSize="13"
      >
        {displayValue}
      </text>
    );
  };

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
  if (!level4Data) {
    return (
      <div className="min-h-screen bg-dashboard-bg p-6">
        <div className="max-w-6xl mx-auto">
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground">Data untuk tahun {year} tidak ditemukan</p>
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
              <Calendar className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-bold">
                Detail Penilaian GCG Tahun {year} - Skor: {totalScore.toFixed(1)} - Penilai: {penilai}
              </h1>
            </div>
          </div>
        </div>

        {hasLevel2Data ? (
          // Layout with Level 2 data (6 sections)
          <div className="space-y-6">
            {/* Top Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Top & Bottom 5 Indicators */}
              <div className="lg:col-span-2">
                <Card className="h-full">
                  <CardHeader>
                    <CardTitle>Top & Bottom 5 Indikator</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-semibold text-green-600 mb-3">Top 5 Indikator</h4>
                        <div className="space-y-2">
                          {top5.map((indicator, index) => (
                            <div key={index} className="flex flex-col md:flex-row md:justify-between p-2 bg-green-50 rounded">
                              <div className="flex flex-col md:flex-row md:space-x-2">
                                <span className="text-sm font-semibold">{indicator.no}</span>
                                <span className="text-sm">{indicator.section}</span>
                                <span className="text-sm text-muted-foreground">{indicator.deskripsi}</span>
                              </div>
                              <span className="font-medium text-green-700">
                                {Number.isInteger(indicator.capaian) ? indicator.capaian : indicator.capaian.toFixed(1)}%
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h4 className="font-semibold text-red-600 mb-3">Bottom 5 Indikator</h4>
                        <div className="space-y-2">
                          {bottom5.map((indicator, index) => (
                            <div key={index} className="flex flex-col md:flex-row md:justify-between p-2 bg-red-50 rounded">
                              <div className="flex flex-col md:flex-row md:space-x-2">
                                <span className="text-sm font-semibold">{indicator.no}</span>
                                <span className="text-sm">{indicator.section}</span>
                                <span className="text-sm text-muted-foreground">{indicator.deskripsi}</span>
                              </div>
                              <span className="font-medium text-red-700">
                                {Number.isInteger(indicator.capaian) ? indicator.capaian : indicator.capaian.toFixed(1)}%
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Capaian per Aspek - Bar Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Capaian per Aspek</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={aspectData} onClick={(data) => {}} margin={{ top: 30 }} style={{ overflow: 'visible' }}>
                      <XAxis dataKey="romanNumeral" />
                      <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                      <Bar
                        dataKey="capaian"
                        fill="#90cdf4"
                        name="Capaian"
                        onClick={(data) => handleAspectClick(data.name)}
                        style={{ cursor: 'pointer' }}
                      >
                        <LabelList dataKey="capaian" content={renderBarLabel} />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Bottom Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Jumlah Parameter per Aspek */}
              <Card>
                <CardHeader>
                  <CardTitle>Jumlah Parameter per Aspek</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={aspectData} margin={{ top: 30 }} style={{ overflow: 'visible' }}>
                      <XAxis dataKey="romanNumeral" />
                      <YAxis />
                      <Bar 
                        dataKey="jumlah_parameter" 
                        fill="#90cdf4"
                        onClick={(data) => handleAspectClick(data.name)}
                        style={{ cursor: 'pointer' }}
                        label={{ position: 'top', formatter: (value: number) => value.toFixed(0) }}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Bobot dan Skor per Aspek */}
              <Card>
                <CardHeader>
                  <CardTitle>Bobot dan Skor per Aspek</CardTitle>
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
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={aspectData} margin={{ top: 30 }} style={{ overflow: 'visible' }}>
                      <XAxis dataKey="romanNumeral" />
                      <YAxis />
                      <Bar 
                        dataKey="bobot" 
                        fill="#2b6cb0" 
                        name="Bobot"
                        onClick={(data) => handleAspectClick(data.name)}
                        style={{ cursor: 'pointer' }}
                        label={<CustomBarLabel />}
                      />
                      <Bar 
                        dataKey="skor" 
                        fill="#90cdf4" 
                        name="Skor"
                        onClick={(data) => handleAspectClick(data.name)}
                        style={{ cursor: 'pointer' }}
                        label={<CustomBarLabel />}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Pie Chart Persentase Bobot */}
              <Card>
                <CardHeader>
                  <CardTitle>Persentase Bobot per Aspek</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={bobotPieData}
                        cx="45%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="value"
                        onClick={(data) => {
                          const aspectName = aspectData.find(a => `Aspek ${a.romanNumeral}` === data.name)?.name;
                          if (aspectName) handleAspectClick(aspectName);
                        }}
                        style={{ cursor: 'pointer' }}
                        label={({ name, percent }) => {
                          const value = percent * 100;
                          // Use Math.round to avoid floating point issues like 7.0
                          const isInt = Math.abs(value - Math.round(value)) < 1e-6;
                          const valueStr = isInt ? Math.round(value).toString() : value.toFixed(1);
                          return `${name}: ${valueStr}%`;
                        }}
                      >
                        {bobotPieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </div>
        ) : (
          // Layout without Level 2 data (4 sections)
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Capaian per Aspek - Bar Chart (Vertical) */}
            <Card>
              <CardHeader>
                <CardTitle>Capaian per Aspek</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={aspectData} margin={{ top: 30 }} style={{ overflow: 'visible' }}>
                    <XAxis dataKey="romanNumeral" />
                    <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                    <Bar
                      dataKey="capaian"
                      fill="#90cdf4"
                      name="Capaian"
                      onClick={(data) => handleAspectClick(data.name)}
                      style={{ cursor: 'pointer' }}
                      label={{ position: 'top', formatter: (value: number) => Number.isInteger(value) ? value : value.toFixed(1) }}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Pie Chart Penjelasan */}
            <Card>
              <CardHeader>
                <CardTitle>Distribusi Penjelasan</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={penjelasanPieData}
                      cx="45%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                      label={(props) => {
                        const { name, value, cx, cy, midAngle, outerRadius } = props;
                        const total = penjelasanPieData.reduce((sum, d) => sum + (typeof d.value === 'number' ? d.value : 0), 0);
                        const percent = total > 0 ? (value / total) * 100 : 0;
                        const aspekList = level3Data
                          .filter(row => row.Penjelasan === name)
                          .map(row => {
                            const aspek = aspectData.find(a => a.name === row.Section);
                            return aspek ? aspek.romanNumeral : null;
                          })
                          .filter(Boolean);
                        // Mapping warna sesuai permintaan user
                        const colorMap = {
                          'Sangat Baik': '#3ac253ff', // hijau
                          'Baik': '#3b82f6',        // biru
                          'Cukup Baik': '#facc15',  // kuning
                          'Kurang Baik': '#f97316', // oranye
                          'Perlu Perbaikan': '#db5858ff' // merah
                        };
                        const labelColor = colorMap[name] || '#d1d5db';
                        // Geser label lebih jauh dari lingkaran
                        const RADIAN = Math.PI / 180;
                        const offset = 80; // jarak label dari lingkaran, diperbesar agar lebih jauh
                        const radius = (outerRadius || 80) + offset;
                        const labelX = cx + radius * Math.cos(-midAngle * RADIAN);
                        const labelY = cy + radius * Math.sin(-midAngle * RADIAN);
                        return (
                          <text x={labelX} y={labelY} textAnchor="middle" fill={labelColor} fontSize={14}>
                            <tspan x={labelX} dy="0">{`${name} (${percent.toFixed(1)}%)`}</tspan>
                            <tspan x={labelX} dy="18">{`Aspek ${aspekList.join(', ')}`}</tspan>
                          </text>
                        );
                      }}
                    >
                      {penjelasanPieData.map((entry, index) => {
                        // Mapping warna sesuai permintaan user
                        // Sangat Baik: hijau, Baik: biru, Cukup Baik: kuning, Kurang Baik: oranye, Perlu Perbaikan: merah
                        const colorMap: Record<string, string> = {
                          'Sangat Baik': '#3ac253ff', // hijau
                          'Baik': '#3b82f6',        // biru
                          'Cukup Baik': '#facc15',  // kuning
                          'Kurang Baik': '#f97316', // oranye
                          'Perlu Perbaikan': '#db5858ff' // merah
                        };
                        const color = colorMap[entry.name] || '#d1d5db'; // fallback abu-abu jika tidak ada mapping
                        return (
                          <Cell key={`cell-${index}`} fill={color} />
                        );
                      })}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>


            {/* Bobot dan Skor per Aspek */}
            <Card>
              <CardHeader>
                <CardTitle>Bobot dan Skor per Aspek</CardTitle>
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
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={aspectData} margin={{ top: 30 }} style={{ overflow: 'visible' }}>
                    <XAxis dataKey="romanNumeral" />
                    <YAxis />
                    <Bar dataKey="bobot" fill="#2b6cb0" name="Bobot">
                      <LabelList dataKey="bobot" content={renderBarLabel} />
                    </Bar>
                    <Bar dataKey="skor" fill="#90cdf4" name="Skor">
                      <LabelList dataKey="skor" content={renderBarLabel} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Pie Chart Persentase Bobot */}
            <Card>
              <CardHeader>
                <CardTitle>Persentase Bobot per Aspek</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={bobotPieData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                    >
                      {bobotPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Footer buttons */}
        <div className="flex justify-end space-x-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/page-c?year=${year}`)}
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

export default PageA;