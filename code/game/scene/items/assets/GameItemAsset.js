export class GameItemAsset {
  constructor(type, item) {
    this.type = type;
    this.item = item;
  }
  async init() {}
  async refresh() {}
  remove(callback) {
    callback(this.type);
  }
  destroy() {
    delete this.item;
    delete this.type;
  }
}
