import { EmojiStructure } from "./EmojiStructure.js";
export class EmojiPackStructure {
  constructor(id, tile) {
    let emojiStructure;
    this.id = id;
    this.items = [];
    let items = tile.items;
    for (let itemKey in items) {
      emojiStructure = new EmojiStructure(itemKey, id, tile.instance, items[itemKey]);
      this.items[emojiStructure.id] = emojiStructure;
    }
  }
  getById(id) {
    return this.items[id];
  }
}
