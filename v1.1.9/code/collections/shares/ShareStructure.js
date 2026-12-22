export class ShareStructure {
  constructor(id, unnamed) {
    this.id = id;
    this.title = unnamed.title;
    this.message = unnamed.mes;
    this.src = unnamed.src;
  }
  static WIN = "win";
  static LOOT = "loot";
  static LEVEL = "level";
}
