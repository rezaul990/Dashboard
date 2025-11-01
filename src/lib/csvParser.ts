import { BranchData } from "@/types/dashboard";

// Improved CSV parsing function that handles quoted values
const parseCSVLine = (line: string): string[] => {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        // Escaped quote
        current += '"';
        i++; // Skip next quote
      } else {
        // Toggle quote state
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      // End of field
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }

  // Push the last field
  result.push(current.trim());
  return result;
};

// Helper function to parse numeric values, handling percentage signs and empty values
const parseNumber = (value: string): number => {
  if (!value || value.trim() === "" || value.trim() === "-") return 0;
  // Remove percentage signs, commas, and any whitespace
  const cleaned = value.replace(/%/g, "").replace(/,/g, "").trim();
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
};

export const parseCSVData = (csvText: string): BranchData[] => {
  const lines = csvText.trim().split("\n");
  const data: BranchData[] = [];

  // Skip header row
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue; // Skip empty lines

    const values = parseCSVLine(line);
    
    // Need at least 22 columns (0-21 index) for base data, profit fields optional
    if (values.length < 22 || !values[0]) continue;

    try {
      // Calculate profit achievement percent if target exists
      const profitTarget = parseNumber(values[22] || "0");
      const profitAch = parseNumber(values[23] || "0");
      const profitAchPercent = profitTarget > 0 ? (profitAch / profitTarget) * 100 : parseNumber(values[24] || "0");

      data.push({
        branchName: values[0].trim(),
        hireCollectionTarget: parseNumber(values[1]),
        hireCollectionAch: parseNumber(values[2]),
        hireCollectionAchPercent: parseNumber(values[3]),
        hireSales: parseNumber(values[4]),
        hireCollection: parseNumber(values[5]),
        hireSalesVsCollectionRatio: parseNumber(values[6]),
        posOverdueOct2025: parseNumber(values[7]),
        posOverdueNov2025: parseNumber(values[8]),
        posIncreaseDecrease: parseNumber(values[9]),
        manualOverdueOct2025: parseNumber(values[10]),
        manualOverdueNov2025: parseNumber(values[11]),
        manualIncreaseDecrease: parseNumber(values[12]),
        matureOverdueQtyPos: parseNumber(values[13]),
        matureOverdueAmountPos: parseNumber(values[14]),
        matureOverdueQtyManual: parseNumber(values[15]),
        matureOverdueAmountManual: parseNumber(values[16]),
        hireOutstandingPos: parseNumber(values[17]),
        hireOutstandingManual: parseNumber(values[18]),
        onlyDpQty: parseNumber(values[19]),
        onlyDpWithoutReschedule: parseNumber(values[20]),
        threeMonthNoCollManual: parseNumber(values[21]),
        profitTarget: profitTarget,
        profitAch: profitAch,
        profitAchPercent: profitAchPercent,
      });
    } catch (error) {
      console.warn(`Error parsing row ${i + 1}:`, error, values);
      // Continue to next row
    }
  }

  return data;
};

export const fetchCSVData = async (url: string): Promise<BranchData[]> => {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Failed to fetch CSV data");
    }
    const csvText = await response.text();
    return parseCSVData(csvText);
  } catch (error) {
    console.error("Error fetching CSV:", error);
    throw error;
  }
};
