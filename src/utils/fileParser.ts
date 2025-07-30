import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { GCGData } from '@/types/gcg';

export const parseCSVFile = (file: File): Promise<GCGData[]> => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          // Simpan semua kolom dari file input
          const data = results.data.map((row: any) => ({ ...row }));
          resolve(data);
        } catch (error) {
          reject(error);
        }
      },
      error: (error) => {
        reject(error);
      }
    });
  });
};

export const parseExcelFile = (file: File): Promise<GCGData[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        // Simpan semua kolom dari file input
        const parsedData = jsonData.map((row: any) => ({ ...row }));
        resolve(parsedData);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsBinaryString(file);
  });
};

export const parseFile = async (file: File): Promise<GCGData[]> => {
  const fileExtension = file.name.split('.').pop()?.toLowerCase();
  
  if (fileExtension === 'csv') {
    return parseCSVFile(file);
  } else if (fileExtension === 'xlsx' || fileExtension === 'xls') {
    return parseExcelFile(file);
  } else {
    throw new Error('Format file tidak didukung. Gunakan file CSV atau Excel.');
  }
};