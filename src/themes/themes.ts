export interface ThemeVars {
  '--bg': string;
  '--surface': string;
  '--surface-alt': string;
  '--text': string;
  '--text-muted': string;
  '--accent': string;
  '--accent-hover': string;
  '--accent-text': string;
  '--border': string;
  '--font-family': string;
  '--font-size-base': string;
}

export interface Theme {
  id: string;
  name: string;
  swatch: string;
  vars: ThemeVars;
}

export const themes: Theme[] = [
  {
    id: 'default',
    name: 'Default',
    swatch: '#3b82f6',
    vars: {
      '--bg': '#ffffff',
      '--surface': '#f1f5f9',
      '--surface-alt': '#e2e8f0',
      '--text': '#1e293b',
      '--text-muted': '#64748b',
      '--accent': '#3b82f6',
      '--accent-hover': '#2563eb',
      '--accent-text': '#ffffff',
      '--border': '#cbd5e1',
      '--font-family': '"Inter", system-ui, sans-serif',
      '--font-size-base': '16px',
    },
  },
  {
    id: 'dark',
    name: 'Dark',
    swatch: '#818cf8',
    vars: {
      '--bg': '#0f172a',
      '--surface': '#1e293b',
      '--surface-alt': '#334155',
      '--text': '#f1f5f9',
      '--text-muted': '#94a3b8',
      '--accent': '#818cf8',
      '--accent-hover': '#6366f1',
      '--accent-text': '#ffffff',
      '--border': '#334155',
      '--font-family': '"Inter", system-ui, sans-serif',
      '--font-size-base': '16px',
    },
  },
  {
    id: 'ocean',
    name: 'Ocean',
    swatch: '#06b6d4',
    vars: {
      '--bg': '#0c1628',
      '--surface': '#132240',
      '--surface-alt': '#1a3055',
      '--text': '#e0f2fe',
      '--text-muted': '#7dd3fc',
      '--accent': '#06b6d4',
      '--accent-hover': '#0891b2',
      '--accent-text': '#ffffff',
      '--border': '#1e3a5f',
      '--font-family': '"Nunito", "Segoe UI", sans-serif',
      '--font-size-base': '16px',
    },
  },
  {
    id: 'forest',
    name: 'Forest',
    swatch: '#16a34a',
    vars: {
      '--bg': '#f0fdf4',
      '--surface': '#dcfce7',
      '--surface-alt': '#bbf7d0',
      '--text': '#14532d',
      '--text-muted': '#4d7c5e',
      '--accent': '#16a34a',
      '--accent-hover': '#15803d',
      '--accent-text': '#ffffff',
      '--border': '#86efac',
      '--font-family': '"Georgia", "Times New Roman", serif',
      '--font-size-base': '15px',
    },
  },
  {
    id: 'sunset',
    name: 'Sunset',
    swatch: '#f97316',
    vars: {
      '--bg': '#fff7ed',
      '--surface': '#ffedd5',
      '--surface-alt': '#fed7aa',
      '--text': '#431407',
      '--text-muted': '#9a3412',
      '--accent': '#f97316',
      '--accent-hover': '#ea580c',
      '--accent-text': '#ffffff',
      '--border': '#fdba74',
      '--font-family': '"Poppins", "Helvetica Neue", sans-serif',
      '--font-size-base': '16px',
    },
  },
  {
    id: 'slate',
    name: 'Slate',
    swatch: '#475569',
    vars: {
      '--bg': '#f8fafc',
      '--surface': '#f1f5f9',
      '--surface-alt': '#e2e8f0',
      '--text': '#1e293b',
      '--text-muted': '#64748b',
      '--accent': '#475569',
      '--accent-hover': '#334155',
      '--accent-text': '#f8fafc',
      '--border': '#cbd5e1',
      '--font-family': '"IBM Plex Sans", "Segoe UI", sans-serif',
      '--font-size-base': '15px',
    },
  },
  {
    id: 'rose',
    name: 'Rose',
    swatch: '#e11d48',
    vars: {
      '--bg': '#fff1f2',
      '--surface': '#ffe4e6',
      '--surface-alt': '#fecdd3',
      '--text': '#881337',
      '--text-muted': '#be123c',
      '--accent': '#e11d48',
      '--accent-hover': '#be123c',
      '--accent-text': '#ffffff',
      '--border': '#fda4af',
      '--font-family': '"DM Sans", system-ui, sans-serif',
      '--font-size-base': '16px',
    },
  },
  {
    id: 'sand',
    name: 'Sand',
    swatch: '#d97706',
    vars: {
      '--bg': '#fffbeb',
      '--surface': '#fef3c7',
      '--surface-alt': '#fde68a',
      '--text': '#78350f',
      '--text-muted': '#a16207',
      '--accent': '#d97706',
      '--accent-hover': '#b45309',
      '--accent-text': '#ffffff',
      '--border': '#fcd34d',
      '--font-family': '"Lato", "Helvetica Neue", sans-serif',
      '--font-size-base': '16px',
    },
  },
  {
    id: 'midnight',
    name: 'Midnight',
    swatch: '#7c3aed',
    vars: {
      '--bg': '#0d0d1a',
      '--surface': '#15152a',
      '--surface-alt': '#1e1e3a',
      '--text': '#e2e0ff',
      '--text-muted': '#a5b4fc',
      '--accent': '#7c3aed',
      '--accent-hover': '#6d28d9',
      '--accent-text': '#ffffff',
      '--border': '#2d2b55',
      '--font-family': '"Space Grotesk", system-ui, sans-serif',
      '--font-size-base': '16px',
    },
  },
  {
    id: 'retro',
    name: 'Retro',
    swatch: '#b45309',
    vars: {
      '--bg': '#fdf6e3',
      '--surface': '#eee8d5',
      '--surface-alt': '#ddd6c1',
      '--text': '#3b2400',
      '--text-muted': '#7a5c2e',
      '--accent': '#b45309',
      '--accent-hover': '#92400e',
      '--accent-text': '#fdf6e3',
      '--border': '#c8b99a',
      '--font-family': '"Playfair Display", Georgia, serif',
      '--font-size-base': '17px',
    },
  },
];
