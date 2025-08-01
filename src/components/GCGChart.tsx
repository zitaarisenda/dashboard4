import React from 'react';

// Mapping warna untuk setiap aspek (I-VI)
const aspekColorMap: Record<string, string> = {
  I: '#9EDDFF',
  II: '#80C4E9',
  III: 'rgba(123, 211, 234, 1)',
  IV: '#578FCA',
  V: '#3674B5',
  VI: '#638889',
};
import { ProcessedGCGData } from '@/types/gcg';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';

interface GCGChartProps {
  data: ProcessedGCGData[];
  onBarClick?: (year: string) => void;
}

export const GCGChart: React.FC<GCGChartProps> = ({ data, onBarClick }) => {
  const [hovered, setHovered] = React.useState<{year:number, section:string}|null>(null);
  const [hoveredBar, setHoveredBar] = React.useState<number|null>(null);
  const navigate = useNavigate();

  if (!data || data.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="text-muted-foreground">Tidak ada data untuk ditampilkan. Pastikan file yang diupload sesuai format dan berisi data yang valid.</p>
        </CardContent>
      </Card>
    );
  }

  // Dynamic Y axis: min = lowest score - 10, max = highest score + 5, clamp to 0/100 if out of bounds
  const rawMinScore = Math.min(...data.map(d => d.totalScore));
  const rawMaxScore = Math.max(...data.map(d => d.totalScore));
  let minScore = rawMinScore - 10;
  let maxScore = rawMaxScore + 3;
  if (minScore < 0) minScore = 0;
  if (maxScore > 100) maxScore = 100;
  // If min and max are equal, force a range
  if (minScore === maxScore) {
    minScore = Math.max(0, minScore - 10);
    maxScore = Math.min(100, maxScore + 10);
  }
  // Make chart fill the screen (minus some padding for header/footer)
  const chartHeight = Math.max(window.innerHeight - 180, 400); // 180px for header/footer, min 400px

  // Cek apakah tahun punya Level 2
  const hasLevel2 = (yearData: ProcessedGCGData) => yearData.hasLevel2Data;

  // Batang tahun hanya bisa diklik jika ada Level 2, atau jika tidak ada Level 2 aspek tidak bisa diklik
  const handleBarClick = (e: React.MouseEvent, yearData: ProcessedGCGData) => {
    e.stopPropagation();
    navigate(`/page-a?year=${yearData.year}`);
  };

  const handleSectionClick = (e: React.MouseEvent, yearData: ProcessedGCGData, section: string) => {
    e.stopPropagation();
    if (hasLevel2(yearData)) {
      navigate(`/page-b?year=${yearData.year}&section=${section}`);
    }
  };

  return (
    <Card className="w-full h-[calc(100vh-32px)]">
      <CardContent className="p-2 h-full">
        <div className="w-full h-full overflow-x-auto">
          <div className="min-w-full h-full flex flex-col" style={{ minWidth: `${data.length * 120}px` }}>
            {/* Y-axis labels dynamic and proportional */}
            <div className="relative mb-4" style={{height: '48px'}}>
              <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-muted-foreground">
                {(() => {
                  // Dynamic interval: always show 6 ticks (including min and max)
                  const numTicks = 6;
                  const interval = (maxScore - minScore) / (numTicks - 1);
                  const labels = [];
                  for (let i = 0; i < numTicks; i++) {
                    labels.push(minScore + i * interval);
                  }
                  return labels.map((value, i) => {
                    const percent = (value - minScore) / (maxScore - minScore);
                    const bottom = (1 - percent) * chartHeight;
                    return (
                      <div key={i} className="flex items-center h-4" style={{position:'absolute', bottom: `${bottom}px`, left:0}}>
                        <span className="w-12 text-right pr-2">{value.toFixed(0)}</span>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>

            {/* Chart area */}
            <div className="relative ml-14" style={{ height: `${chartHeight}px`, minHeight: `${chartHeight}px` }}>
              {/* Grid lines */}
              <div className="absolute inset-0">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-full border-t border-border/30"
                    style={{ top: `${(i * chartHeight) / 5}px` }}
                  />
                ))}
              </div>

              {/* Bars */}
              <div className="relative h-full flex items-end justify-center space-x-8">
                {data.map((yearData) => {
                  // Batang tahun menyesuaikan sumbu Y dinamis
                  const barHeight = ((yearData.totalScore - minScore) / (maxScore - minScore)) * chartHeight;
                  return (
                    <div key={yearData.year} className="flex flex-col items-center">
                      {/* Kotak area batang dan label tahun, seluruh area bisa diklik */}
                      <div
                        className={`relative flex flex-col items-center justify-end rounded-lg bg-background transition-shadow ${hoveredBar === yearData.year ? 'shadow-2xl' : ''}`}
                        style={{ height: `${chartHeight + 60}px`, width: '100px', cursor: 'pointer', marginBottom: '4px' }}
                        onClick={(e) => {
                          handleBarClick(e, yearData);
                          onBarClick && onBarClick(yearData.year.toString());
                        }}
                        onMouseEnter={() => setHoveredBar(yearData.year)}
                        onMouseLeave={() => setHoveredBar(null)}
                      >
                        {/* Batang bar sebenarnya */}
                        <div style={{height: `${barHeight}px`, width: '80px', position: 'absolute', bottom: '60px', left: '50%', transform: 'translateX(-50%)', boxShadow: hoveredBar === yearData.year ? '0 8px 32px 0 rgba(0,0,0,0.25)' : undefined, transition: 'box-shadow 0.2s'}}>
                          {/* Sections */}
                          {yearData.sections.map((section, sectionIndex) => {
                            // Gunakan aspekColorMap agar warna aspek bisa diatur
                            const sectionColor = aspekColorMap[section.romanNumeral] || section.color;
                            // Section stacking: proportional to section.height/totalScore, but scaled to barHeight
                            const sectionHeight = (section.height / yearData.totalScore) * barHeight;
                            const bottomOffset = yearData.sections
                              .slice(0, sectionIndex)
                              .reduce((sum, s) => sum + (s.height / yearData.totalScore) * barHeight, 0);
                            const isHovered = hovered && hovered.year === yearData.year && hovered.section === section.name;
                            // Aspek lain memudar jika ada hover
                            const faded = hovered && hovered.year === yearData.year && hovered.section !== section.name;
                            return (
                              <div
                                key={section.name}
                                className={`absolute w-full border border-white/20 ${hasLevel2(yearData) ? 'cursor-pointer' : 'cursor-default'} transition-all`}
                                style={{
                                  height: `${sectionHeight}px`,
                                  bottom: `${bottomOffset}px`,
                                  backgroundColor: sectionColor,
                                  opacity: isHovered ? 1 : faded ? 0.3 : 0.9,
                                  zIndex: isHovered ? 2 : 1,
                                }}
                                onMouseEnter={() => setHovered({year: yearData.year, section: section.name})}
                                onMouseLeave={() => setHovered(null)}
                                onClick={(e) => hasLevel2(yearData) ? handleSectionClick(e, yearData, section.name) : undefined}
                              >
                                {/* Section label - only show if section is tall enough */}
                                {sectionHeight > 25 && (
                                  <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="text-xs font-medium text-white text-center leading-tight px-1">
                                      <div>Aspek {section.romanNumeral}</div>
                                      <div className="text-[10px] opacity-90">
                                        {section.capaian.toFixed(1)}%
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                          {/* Skor di ujung atas batang */}
                          <div className="absolute left-1/2 transform -translate-x-1/2 text-xs font-bold text-center" style={{top: '-18px'}}>
                            <div className="text-foreground">{yearData.totalScore.toFixed(1)}</div>
                          </div>
                        </div>
                        {/* Label tahun dan keterangan di bawah batang, dalam kotak */}
                        <div className="absolute bottom-0 left-0 w-full flex flex-col items-center justify-center text-center bg-background rounded-b-lg py-1" style={{minHeight: 60}}>
                          <div className="text-sm font-medium">{yearData.year}</div>
                          {yearData.penilai && (
                            <div className="text-[11px] text-muted-foreground leading-tight">{yearData.penilai}</div>
                          )}
                          {yearData.penjelasan && (
                            <div className="text-[11px] text-muted-foreground leading-tight">{yearData.penjelasan}</div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ...hapus legend... */}
          </div>
        </div>
        
        {/* ...hapus keterangan cara membaca chart... */}
      </CardContent>
    </Card>
  );
};