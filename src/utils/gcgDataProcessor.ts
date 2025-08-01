import { GCGData, ProcessedGCGData, SectionData } from '@/types/gcg';

const romanNumerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

const aspekColors = [
  'hsl(var(--aspek-1))',
  'hsl(var(--aspek-2))',
  'hsl(var(--aspek-3))',
  'hsl(var(--aspek-4))',
  'hsl(var(--aspek-5))',
  'hsl(var(--aspek-6))',
];

export const processGCGData = (data: GCGData[]): ProcessedGCGData[] => {
  // Group data by year
  const yearGroups = data.reduce((acc, row) => {
    if (!acc[row.Tahun]) {
      acc[row.Tahun] = [];
    }
    acc[row.Tahun].push(row);
    return acc;
  }, {} as Record<number, GCGData[]>);

  const processedData: ProcessedGCGData[] = [];

  Object.entries(yearGroups).forEach(([year, rows]) => {
    const yearNum = parseInt(year);
    
    // Find total score (Level 4)
    const level4Row = rows.find(row => row.Level === 4);
    if (!level4Row) return;
    
    const totalScore = level4Row.Skor;
    const penilai = level4Row.Penilai;
    const penjelasan = level4Row.Penjelasan;
    
    // Check if has Level 2 data
    const hasLevel2Data = rows.some(row => row.Level === 2);
    
    // Find Level 3 rows for sections
    const level3Rows = rows.filter(row => row.Level === 3);
    if (level3Rows.length === 0) return;
    
    // Get unique sections (excluding empty values) - reversed order for proper display
    const uniqueSections = [...new Set(
      level3Rows
        .map(row => row.Section)
        .filter(section => section && section.trim() !== '')
    )].sort().reverse();
    
    const totalCapaian = level3Rows.reduce((sum, row) => sum + Math.abs(row.Capaian), 0);
    const baseHeight = 0.07 * totalScore; // 5% of total score
    const remainingHeight = totalScore - (baseHeight * uniqueSections.length);
    
    const sections: SectionData[] = uniqueSections.map((sectionName, index) => {
      const sectionRow = level3Rows.find(row => row.Section === sectionName);
      const capaian = sectionRow ? sectionRow.Capaian : 0;
      const absCapaian = Math.abs(capaian);
      
      const additionalHeight = totalCapaian > 0 ? (absCapaian / totalCapaian) * remainingHeight : 0;
      const height = baseHeight + additionalHeight;
      
      // Get bobot, skor, and jumlah_parameter from level 3 data
      const bobot = sectionRow?.Bobot;
      const skor = sectionRow?.Skor;
      const jumlah_parameter = sectionRow?.Jumlah_Parameter;
      
      return {
        name: sectionName,
        romanNumeral: romanNumerals[uniqueSections.length - 1 - index] || `${uniqueSections.length - index}`,
        capaian,
        height,
        color: aspekColors[(uniqueSections.length - 1 - index) % aspekColors.length],
        bobot,
        skor,
        jumlah_parameter
      };
    });
    
    processedData.push({
      year: yearNum,
      totalScore,
      sections,
      hasLevel2Data,
      penilai,
      penjelasan
    });
  });
  
  return processedData.sort((a, b) => a.year - b.year);
};