import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { h } from 'koishi';

export function withRandomImage(text: string, images?: string[]) {
  const files = (images ?? [])
    .map(filename => filename.trim())
    .filter(Boolean)
    .map(filename => resolve(process.cwd(), filename))
    .filter(filename => existsSync(filename));

  if (!files.length) return text;
  const picked = files[Math.floor(Math.random() * files.length)];
  return [text, h.image(pathToFileURL(picked).href)];
}
