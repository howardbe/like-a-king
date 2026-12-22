import { QuestStructure } from "./QuestStructure.js";
import { SocProvider } from "../../soc/SocProvider.js";
import { QuestType } from "./QuestType.js";
export class QuestCollection {
  async init(unnamed) {
    this.collection = [];
    let questStructure;
    let unnamed2;
    for (let unnamed3 in unnamed) {
      unnamed2 = unnamed[unnamed3];
      if (!QuestType.getById(unnamed2.type)) {
        continue;
      }
      if (unnamed2.platforms && unnamed2.platforms.indexOf(SocProvider.instance.platform.prefix) == -1) {
        continue;
      }
      questStructure = new QuestStructure(unnamed3, unnamed2);
      this.collection[unnamed3] = questStructure;
      if (questStructure.qType.id == QuestCollection.VIRAL) {
        this.viralQuest = questStructure;
      }
    }
  }
  getById(id) {
    return this.collection[id];
  }
  getAll() {
    return this.collection;
  }
  static VIRAL = "vir";
}
