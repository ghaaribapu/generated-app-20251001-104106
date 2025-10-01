export function exportToCsv(data: Record<string, any>[], filename: string) {
  if (data.length === 0) {
    return;
  }
  const headers = Object.keys(data[0]);
  const csvRows = [
    headers.join(','), // header row
    ...data.map(row =>
      headers.map(fieldName => {
        let field = row[fieldName];
        if (field === null || field === undefined) {
          return '';
        }
        // Escape quotes and handle commas
        let formattedField = field.toString().replace(/"/g, '""');
        if (formattedField.includes(',')) {
          formattedField = `"${formattedField}"`;
        }
        return formattedField;
      }).join(',')
    )
  ];
  const csvString = csvRows.join('\n');
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}