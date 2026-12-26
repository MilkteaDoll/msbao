import { MapleStoryApi } from 'maplestory-openapi/tms';

export class MapleService {
  private readonly api: MapleStoryApi;

  constructor(apiKey: string) {
    this.api = new MapleStoryApi(apiKey);
  }

  async getOcid(name: string) {
    const character = await this.api.getCharacter(name);
    return character.ocid;
  }

  getCharacterBasic(ocid: string, date?: { year: number; month: number; day: number }) {
    return date ? this.api.getCharacterBasic(ocid, date) : this.api.getCharacterBasic(ocid);
  }

  async getEquipment(ocid: string) {
    const basic = await this.api.getCharacterBasic(ocid);
    const equipment = await this.api.getCharacterItemEquipment(ocid);
    return { basic, equipment };
  }

  async getCharacterInfo(ocid: string) {
    const basic = await this.api.getCharacterBasic(ocid);
    const stat = await this.api.getCharacterStat(ocid);
    if (!basic || !stat?.finalStat) {
      throw new Error('无法获取完整角色数据');
    }
    return { ocid, basic, finalStat: stat.finalStat };
  }
}

export type CharacterInfo = Awaited<ReturnType<MapleService['getCharacterInfo']>>;
