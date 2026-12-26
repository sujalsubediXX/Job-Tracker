import { File, Paths } from 'expo-file-system';

const fileFor = (key) => new File(Paths.document, `shot-${key}.txt`);
export async function writeImage(key, data) {
  const f = fileFor(key);
  if (!f.exists) f.create();
  f.write(data);
}
export async function readImage(key) {
  const f = fileFor(key);
  return f.exists ? await f.text() : '';
}
