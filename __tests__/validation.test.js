import { validateJob, isValidDate, normalizeUrl } from '../src/utils/validation';

const base = { company: 'A', title: 'B', url: '', appliedDate: '' };

describe('validation', () => {
  it('requires company and title', () => {
    const e = validateJob({ ...base, company: ' ', title: '' });
    expect(e.company).toBeDefined();
    expect(e.title).toBeDefined();
  });

  it('validates dates', () => {
    expect(isValidDate('2026-12-18')).toBe(true);
    expect(isValidDate('2026-02-31')).toBe(false);
    expect(isValidDate('18-12-2026')).toBe(false);
  });

  it('validates and normalizes urls', () => {
    expect(normalizeUrl('example.com')).toBe('https://example.com');
    expect(validateJob({ ...base, url: 'not a url' }).url).toBeDefined();
    expect(validateJob({ ...base, url: 'example.com/jobs/1' }).url).toBeUndefined();
  });
});
