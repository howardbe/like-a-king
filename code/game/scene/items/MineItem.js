import { GameItem } from "./GameItem.js";
import { GameItemAssetType } from "./assets/GameItemAssetType.js";
export class MineItem extends GameItem {
  constructor(view, structure, scale = 0.8) {
    super(view, structure, scale);
    this.mineCoins = structure.mineCoins;
  }
  async init(id) {
    await super.init(id);
    await this.ui.append(GameItemAssetType.HP);
  }
}
