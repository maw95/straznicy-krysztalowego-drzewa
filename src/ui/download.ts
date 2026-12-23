/** Hands the player a file made here (a save, a report). */
export function downloadFile(name: string, text: string): void {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

/** A name of a save as a file name: letters, digits and dashes only. */
export const fileName = (name: string): string => `gleamroot-${name.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'zapis'}`;
