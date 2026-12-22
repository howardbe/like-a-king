export class GameItemAssetType {
  constructor(key) {
    this._key = key;
  }
  get key() {
    return this._key;
  }
  static HP = new GameItemAssetType("hp");
  static CASTLE_HP = new GameItemAssetType("hp");
  static COINS = new GameItemAssetType("coins");
  static ICONS = new GameItemAssetType("icons");
  static LEVEL = new GameItemAssetType("level");
  static BUILDER = new GameItemAssetType("builder");
  static TREE_DESTROYER = new GameItemAssetType("tree_destroyer");
  static STONE_DESTROYER = new GameItemAssetType("stone_destroyer");
  static EMO = new GameItemAssetType("emo");
  static NAME = new GameItemAssetType("name");
  static SLEEP = new GameItemAssetType("sleep");
  static TIMER = new GameItemAssetType("timer");
}
