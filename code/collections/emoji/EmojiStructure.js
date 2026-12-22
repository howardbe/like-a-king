export class EmojiStructure {
  constructor(id, pack, instance, item) {
    this.id = id;
    this.pack = pack;
    this.instance = instance;
    this.menuSkin = item.static;
    this.activeSkin = item.active;
  }
}
