import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import type { Config } from '../config';
import { existsSync } from 'node:fs';
import type { Context } from 'koishi';
import type { CharacterBasicDto } from 'maplestory-openapi/tms';
import puppeteer, { type Browser, type Page } from 'puppeteer-core';
import type { EquipmentSection } from '../services/equipment';
import { equipmentPage } from './template';

async function loadImage(url: string, directory: string, signal: AbortSignal) {
  // 角色立绘会随装扮改变，只持久化 Nexon 的装备图标。
  const isIcon = url.startsWith('https://open.api.nexon.com/static/maplestorytw/item/icon/');
  const file = join(directory, createHash('sha256').update(url).digest('hex') + '.png');
  if (isIcon) {
    const cached = await readFile(file).catch(() => null);
    if (cached?.length) return cached;
  }
  const response = await fetch(url, { signal, redirect: 'error' });
  if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) return;
  const data = Buffer.from(await response.arrayBuffer());
  if (isIcon && data.length) {
    const temp = file + '.' + randomUUID();
    try {
      await writeFile(temp, data);
      await rename(temp, file);
    } catch {
      // 缓存目录不可写时仍使用本次下载的图片。
      await unlink(temp).catch(() => {});
    }
  }
  return data;
}

async function loadImages(urls: string[], directory: string) {
  await mkdir(directory, { recursive: true }).catch(() => {});
  const images = new Map<string, string>();
  const pending = [...new Set(urls)].filter(url =>
    url?.startsWith('https://open.api.nexon.com/static/maplestorytw/'));
  const signal = AbortSignal.timeout(15000);
  async function worker() {
    while (pending.length) {
      const url = pending.pop()!;
      const data = await loadImage(url, directory, signal).catch(() => null);
      if (data?.length) images.set(url, 'data:image/png;base64,' + data.toString('base64'));
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  return images;
}

async function screenshot(page: Page, html: string, format: 'jpeg' | 'webp') {
  try {
    await page.setViewport({ width: 1600, height: 800, deviceScaleFactor: 0.75 });
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate('document.fonts.ready');
    const panel = await page.$('main');
    if (!panel) throw new Error('找不到装备面板');
    return Buffer.from(await panel.screenshot({ type: format, quality: 82 }));
  } finally {
    await page.close();
  }
}

export function createEquipmentRenderer(ctx: Context, config: Config) {
  const directory = resolve(config.ms.dataPath?.trim() || 'data/msbao', 'cache', 'icons');
  let browser: Browser | undefined;
  let idle: NodeJS.Timeout | undefined;
  let disposed = false;

  async function closeBrowser() {
    clearTimeout(idle);
    const current = browser;
    browser = undefined;
    await current?.close();
  }

  ctx.on('dispose', () => {
    disposed = true;
    return closeBrowser();
  });

  async function openPage() {
    const service = ctx.get('puppeteer') as { page(): Promise<Page> } | undefined;
    if (service) return service.page();
    clearTimeout(idle);
    if (!browser?.connected) {
      const executablePath = config.chromePath?.trim() || process.env.PUPPETEER_EXECUTABLE_PATH || [
        'C:/Program Files/Google/Chrome/Application/chrome.exe',
        'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
        '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
      ].find(path => existsSync(path));
      if (!executablePath) throw new Error('请启用 Puppeteer 服务或配置 chromePath');
      browser = await puppeteer.launch({ executablePath, headless: true });
      if (disposed) {
        await closeBrowser();
        throw new Error('装备查询已停止');
      }
    }
    return browser.newPage();
  }

  return async (basic: CharacterBasicDto, sections: EquipmentSection[], preset: number | null, totalStars?: number, inactive = false) => {
    const items = sections.flatMap(section => section.rows.flat());
    const urls = [basic.characterImage, ...items.map(item => item.itemIcon)];
    const images = await loadImages(urls, directory);
    if (disposed) throw new Error('装备查询已停止');
    const html = equipmentPage(basic, sections, images, preset, totalStars, inactive);
    try {
      const data = await screenshot(await openPage(), html, config.ms.equipmentFormat ?? 'jpeg');
      return { data, complete: urls.every(url => images.has(url)) };
    } finally {
      if (browser) {
        idle = setTimeout(() => {
          closeBrowser().catch(error => ctx.logger('msbao').warn(error));
        }, 120_000);
      }
    }
  };
}
