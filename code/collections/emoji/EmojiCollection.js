import { EmojiPackStructure } from "./EmojiPackStructure.js";
export class EmojiCollection {
  async init(e) {
    let emojiPackStructure;
    this.collection = [];
    for (let s in e) {
      emojiPackStructure = new EmojiPackStructure(s, e[s]);
      this.collection[s] = emojiPackStructure;
    }
  }
  getPack(race) {
    return this.collection[race];
  }
  getEmoji(race, coins) {
    return this.getPack(race).getById(coins);
  }
  static SMILE_ID = "1";
  static RESPECT_ID = "2";
  static CRY_ID = "3";
  static ANGRY_ID = "4";
}
