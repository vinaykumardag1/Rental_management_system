/**
 * Parses a CSV string into a 2D array of strings.
 * Properly handles fields with quotes, commas, and escaped quotes ("").
 */
export function parseCSV(csvText: string): string[][] {
  const result: string[][] = [];
  let row: string[] = [];
  let currentVal = "";
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    const nextChar = csvText[i + 1];

    if (inQuotes) {
      if (char === '"') {
        if (nextChar === '"') {
          // Escaped quote character (double quote inside quote)
          currentVal += '"';
          i++; // skip next quote
        } else {
          // Closing quote
          inQuotes = false;
        }
      } else {
        currentVal += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ",") {
        row.push(currentVal.trim());
        currentVal = "";
      } else if (char === "\n" || char === "\r") {
        row.push(currentVal.trim());
        currentVal = "";
        
        // Only push row if it contains at least one non-empty value
        if (row.length > 0 && (row.length > 1 || row[0] !== "")) {
          result.push(row);
        }
        row = [];

        // Skip windows standard CRLF \n if we saw \r
        if (char === "\r" && nextChar === "\n") {
          i++;
        }
      } else {
        currentVal += char;
      }
    }
  }

  // Handle last cell if file does not end with a newline
  if (currentVal !== "" || row.length > 0) {
    row.push(currentVal.trim());
    if (row.length > 0 && (row.length > 1 || row[0] !== "")) {
      result.push(row);
    }
  }

  return result;
}

/**
 * Converts headers and row data into a CSV string.
 * Escapes characters like commas, quotes, and newlines.
 */
export function arrayToCSV(headers: string[], rows: any[][]): string {
  const escapeField = (val: any) => {
    if (val === null || val === undefined) return "";
    const str = String(val);
    if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const headerRow = headers.map(escapeField).join(",");
  const dataRows = rows.map((row) => row.map(escapeField).join(","));
  return [headerRow, ...dataRows].join("\n");
}
