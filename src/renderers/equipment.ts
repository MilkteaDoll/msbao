import { existsSync } from 'node:fs';
import type { Context } from 'koishi';
import type { CharacterBasicDto } from 'maplestory-openapi/tms';
import puppeteer, { type Page } from 'puppeteer-core';
import type { EquipmentSection } from '../services/equipment';
import { equipmentPage } from './template';

async function loadImages(urls: string[]) {
  const images = new Map<string, string>();
  const pending = [...new Set(urls)].filter(url =>
    url?.startsWith('https://open.api.nexon.com/static/maplestorytw/'));
  const signal = AbortSignal.timeout(15000);
  async function worker() {
    while (pending.length && !signal.aborted) {
      const url = pending.pop()!;
      try {
        const response = await fetch(url, { signal, redirect: 'error' });
        if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) continue;
        const data = Buffer.from(await response.arrayBuffer());
        images.set(url, 'data:image/png;base64,' + data.toString('base64'));
      } catch {
        // 单个图标加载失败时由模板显示占位符。
      }
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));
  return images;
}

async function screenshot(page: Page, html: string) {
  try {
    await page.setViewport({ width: 1600, height: 800 });
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate('document.fonts.ready');
    const panel = await page.$('main');
    if (!panel) throw new Error('找不到装备面板');
    return Buffer.from(await panel.screenshot({ type: 'png' }));
  } finally {
    await page.close();
  }
}

export async function renderEquipment(
  ctx: Context, chromePath: string | undefined, basic: CharacterBasicDto, sections: EquipmentSection[],
) {
  const items = sections.flatMap(section => section.rows.flat());
  const images = await loadImages([basic.characterImage, ...items.map(item => item.itemIcon)]);
  const html = equipmentPage(basic, sections, images);
  const service = ctx.get('puppeteer') as { page(): Promise<Page> } | undefined;
  if (service) return screenshot(await service.page(), html);

  const executablePath = chromePath?.trim() || process.env.PUPPETEER_EXECUTABLE_PATH || [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  ].find(path => existsSync(path));
  if (!executablePath) throw new Error('请启用 Koishi Puppeteer 服务或配置 chromePath');
  const browser = await puppeteer.launch({ executablePath, headless: true });
  try {
    return await screenshot(await browser.newPage(), html);
  } finally {
    await browser.close();
  }
}
