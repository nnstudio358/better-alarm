export function format12h(time: string): { display: string; period: 'AM' | 'PM' } {
  const [h, m] = time.split(':').map(Number);
  const period: 'AM' | 'PM' = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 || 12;
  return { display: `${hour}:${String(m).padStart(2, '0')}`, period };
}
