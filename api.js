import { API_BASE, API_KEY } from './config';

export async function api(method, path = '', body) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60000); // Render free tier wakes slowly
  try {
    const res = await fetch(API_BASE + path, {
      method,
      headers: { 'Content-Type': 'application/json', 'x-api-key': API_KEY },
      body: body && JSON.stringify(body),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`Server replied ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}
