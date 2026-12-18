export const STATUSES = [
  { key: 'wishlist', label: 'Wishlist' },
  { key: 'applied', label: 'Applied' },
  { key: 'interview', label: 'Interview' },
  { key: 'offer', label: 'Offer' },
  { key: 'rejected', label: 'Rejected' },
];

export const STATUS_KEYS = STATUSES.map((s) => s.key);

export const STATUS_LABELS = STATUSES.reduce((acc, s) => {
  acc[s.key] = s.label;
  return acc;
}, {});

export const STORAGE_KEY = '@jobtracker/jobs/v1';
