import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

export class BindingService {
  private readonly file: string;
  private bindings: Record<string, string> = {};

  constructor(dataPath?: string) {
    const directory = resolve(dataPath?.trim() || 'data/msbao');
    this.file = resolve(directory, 'bindings.json');
    mkdirSync(directory, { recursive: true });

    if (existsSync(this.file)) {
      try {
        this.bindings = JSON.parse(readFileSync(this.file, 'utf-8'));
      } catch (error) {
        console.error('读取绑定数据失败，使用空数据:', error);
      }
    }
  }

  get(userId: string): string | null {
    return this.bindings[userId] || null;
  }

  bind(userId: string, characterName: string): void {
    this.bindings[userId] = characterName;
    this.save();
  }

  unbind(userId: string): void {
    if (!Object.hasOwn(this.bindings, userId)) return;
    delete this.bindings[userId];
    this.save();
  }

  private save(): void {
    writeFileSync(this.file, JSON.stringify(this.bindings, null, 2), 'utf-8');
  }
}
