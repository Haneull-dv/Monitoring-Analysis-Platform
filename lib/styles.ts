// Consulting Firm Design System
// 맥킨지/BCG 스타일의 미니멀하고 전문적인 디자인 시스템

export const styles = {
  // Layout
  page: {
    container: 'px-10 pt-12 pb-12',
    background: 'bg-consulting-slate-50',
  },

  // Typography
  heading: {
    h1: 'text-2xl font-semibold text-consulting-navy tracking-tight',
    h2: 'text-xl font-semibold text-consulting-navy tracking-tight',
    h3: 'text-lg font-medium text-consulting-navy',
    subtitle: 'text-sm text-consulting-slate-500 mt-1',
  },

  // Cards
  card: {
    base: 'bg-white border border-consulting-slate-200',
    noPadding: 'bg-white border border-consulting-slate-200',
    withPadding: 'bg-white border border-consulting-slate-200 p-6',
    stat: 'bg-white border border-consulting-slate-200 p-6 hover:border-consulting-slate-300 transition-colors',
  },

  // Stats/Metrics
  stat: {
    label: 'text-xs font-medium text-consulting-slate-500 uppercase tracking-wider',
    value: 'text-3xl font-bold text-consulting-navy mt-3',
    change: {
      positive: 'text-xs text-green-600 font-medium mt-2',
      negative: 'text-xs text-red-600 font-medium mt-2',
      neutral: 'text-xs text-consulting-slate-500 font-medium mt-2',
    }
  },

  // Buttons
  button: {
    primary: 'px-4 py-2 bg-consulting-navy text-white font-medium text-sm hover:bg-consulting-blue transition-colors',
    secondary: 'px-4 py-2 border border-consulting-slate-200 text-consulting-navy font-medium text-sm hover:bg-consulting-slate-50 transition-colors',
    ghost: 'px-4 py-2 text-consulting-slate-600 font-medium text-sm hover:bg-consulting-slate-50 transition-colors',
  },

  // Tables
  table: {
    container: 'bg-white border border-consulting-slate-200 overflow-hidden',
    wrapper: 'overflow-x-auto',
    base: 'w-full',
    header: {
      row: 'border-b border-consulting-slate-200 bg-consulting-slate-50',
      cell: 'px-6 py-3 text-left text-xs font-semibold text-consulting-slate-600 uppercase tracking-wider',
    },
    body: {
      row: 'border-b border-consulting-slate-100 last:border-0 hover:bg-consulting-slate-50 transition-colors',
      cell: 'px-6 py-4 text-sm text-consulting-slate-700',
    }
  },

  // Inputs
  input: {
    base: 'w-full px-4 py-2 border border-consulting-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-consulting-navy focus:border-transparent',
    label: 'block text-sm font-medium text-consulting-slate-700 mb-1.5',
  },

  // Badges/Pills
  badge: {
    base: 'inline-flex items-center px-2.5 py-0.5 text-xs font-medium',
    variants: {
      default: 'bg-consulting-slate-100 text-consulting-slate-700',
      primary: 'bg-consulting-navy text-white',
      success: 'bg-green-100 text-green-800',
      warning: 'bg-yellow-100 text-yellow-800',
      danger: 'bg-red-100 text-red-800',
    }
  },

  // Spacing
  spacing: {
    sectionGap: 'space-y-6',
    cardGap: 'gap-6',
  }
};

// Utility function to combine classes
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}
