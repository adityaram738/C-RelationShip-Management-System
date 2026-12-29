/**
 * Download the supplied rows as an Excel-friendly UTF-8 CSV file.
 * Every caller should pass the same filtered array used by its directory table.
 */
export type CsvCell = string | number | boolean | null | undefined;

export function downloadCsv(
  baseFileName: string,
  headers: string[],
  rows: CsvCell[][]
): void {
  const escapeCell = (value: CsvCell): string => {
    if (value === null || value === undefined) {
      return '';
    }

    let text = String(value);

    // Prevent spreadsheet formula execution for untrusted text values.
    if (typeof value === 'string' && /^[\t\r ]*[=+\-@]/.test(text)) {
      text = `'${text}`;
    }

    // Quote only when needed, keeping ordinary numeric values easy to use.
    if (/[",\r\n]/.test(text) || (typeof value === 'string' && text.startsWith("'"))) {
      return `"${text.replace(/"/g, '""')}"`;
    }

    return text;
  };

  const csvContent = [headers, ...rows]
    .map(row => row.map(escapeCell).join(','))
    .join('\r\n');

  // BOM makes UTF-8 names and other non-ASCII characters display correctly in Excel.
  const blob = new Blob(['\uFEFF', csvContent], {
    type: 'text/csv;charset=utf-8;'
  });

  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const now = new Date();
  const dateStamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0')
  ].join('-');

  link.href = objectUrl;
  link.download = `${baseFileName}-${dateStamp}.csv`;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Revoke after the browser has had a chance to start the download.
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}
