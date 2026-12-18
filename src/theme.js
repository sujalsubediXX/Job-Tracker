const light = {
  bg: '#F5F6FA',
  surface: '#FFFFFF',
  text: '#16181D',
  muted: '#6B7280',
  border: '#E3E5EB',
  primary: '#4F46E5',
  onPrimary: '#FFFFFF',
  danger: '#DC2626',
  input: '#FFFFFF',
  status: {
    wishlist: '#6B7280',
    applied: '#2563EB',
    interview: '#D97706',
    offer: '#16A34A',
    rejected: '#DC2626',
  },
};

const dark = {
  bg: '#0E1015',
  surface: '#181B22',
  text: '#F3F4F6',
  muted: '#9CA3AF',
  border: '#2A2E38',
  primary: '#818CF8',
  onPrimary: '#0E1015',
  danger: '#F87171',
  input: '#1F232C',
  status: {
    wishlist: '#9CA3AF',
    applied: '#60A5FA',
    interview: '#FBBF24',
    offer: '#4ADE80',
    rejected: '#F87171',
  },
};

export const getTheme = (scheme) => (scheme === 'dark' ? dark : light);
