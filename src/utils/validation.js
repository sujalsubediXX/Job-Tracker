export const isValidDate = (s) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
};

export const normalizeUrl = (s) => {
  const t = (s || '').trim();
  if (!t) return '';
  return /^https?:\/\//i.test(t) ? t : `https://${t}`;
};

export const isValidUrl = (s) => {
  if (!s) return true;
  return /^https?:\/\/[^\s.]+\.[^\s]{2,}$/i.test(normalizeUrl(s));
};

export function validateJob(values) {
  const errors = {};
  if (!values.company.trim()) errors.company = 'Company is required';
  if (!values.title.trim()) errors.title = 'Job title is required';
  if (values.appliedDate.trim() && !isValidDate(values.appliedDate.trim())) {
    errors.appliedDate = 'Use format YYYY-MM-DD';
  }
  if (values.url.trim() && !isValidUrl(values.url)) {
    errors.url = 'Enter a valid link';
  }
  return errors;
}

export const todayISO = () => new Date().toISOString().slice(0, 10);

export const makeId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
