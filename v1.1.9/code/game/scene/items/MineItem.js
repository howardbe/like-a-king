import { GameItem } from "./GameItem.js";
import { GameItemAssetType } from "./assets/GameItemAssetType.js";
export class MineItem extends GameItem {
  constructor(view, structure) {
    super(view, structure, 0.8);
  }
  async init(id) {
    await super.init(id);
    await this.ui.append(GameItemAssetType.HP);
  }
}
