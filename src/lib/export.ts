import { fullProduct, limitsOf, SECTIONS, type Row } from './data';
import { dictionaries, formatDate, type Lang } from './i18n';

export async function exportRows(rows: Row[], lang: Lang, format: 'csv' | 'xlsx', name: string) {
  const t = dictionaries[lang];
  const table = [
    Object.values(t.cols),
    ...rows.flatMap((r) =>
      limitsOf(r, lang).map((l) => [
        r.code,
        SECTIONS.get(r.section)![lang],
        fullProduct(r, lang),
        l.label,
        l.now ?? t.notYet,
        l.next ? t.nextFrom(l.next.value, formatDate(l.next.date, lang)) : '',
        r.unit[lang],
        r.note[lang],
      ]),
    ),
  ];
  const file = `${name}_${new Date().toISOString().slice(0, 10)}.${format}`;
  if (format === 'xlsx') {
    const XLSX = await import('xlsx');
    const ws = XLSX.utils.aoa_to_sheet(table);
    ws['!cols'] = [9, 24, 60, 24, 14, 22, 10, 60].map((wch) => ({ wch }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Limits');
    XLSX.writeFile(wb, file);
    return;
  }
  // Les cellules débutant par = + - @ seraient lues comme des formules par un tableur.
  const cell = (c: string) => `"${(/^[=+\-@]/.test(c) ? `'${c}` : c).replace(/"/g, '""')}"`;
  const csv = table.map((r) => r.map(cell).join(';')).join('\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
  link.download = file;
  link.click();
  URL.revokeObjectURL(link.href);
}
