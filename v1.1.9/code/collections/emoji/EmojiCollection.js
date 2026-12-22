import { EmojiPackStructure } from "../../../../code/collections/emoji/EmojiPackStructure.js";
export class EmojiCollection {
  async init(unnamed) {
    let emojiPackStructure;
    this.collection = [];
    for (let unnamed2 in unnamed) {
      emojiPackStructure = new EmojiPackStructure(unnamed2, unnamed[unnamed2]);
      this.collection[unnamed2] = emojiPackStructure;
    }
  }
  getPack(race) {
    return this.collection[race];
  }
  getEmoji(race, id) {
    let pack = this.getPack(race);
    return pack.getById(id);
  }
}
