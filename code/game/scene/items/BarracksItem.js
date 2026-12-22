import { GameItem } from "./GameItem.js";
import { GameItemAssetType } from "./assets/GameItemAssetType.js";
import { GameItemState } from "./GameItemState.js";
export class BarracksItem extends GameItem {
  constructor(view, structure) {
    super(view, structure, 0.8);
  }
  async init(id) {
    await super.init(id);
    await this.ui.append(GameItemAssetType.HP);
  }
  async setState(state, t) {
    await super.setState(state, t);
    if (this.owner.isOwner) {
      switch (state) {
        case GameItemState.DEATH:
        case GameItemState.UNDEFINED:
          break;
        case GameItemState.BASE:
          await this.ui.append(GameItemAssetType.SLEEP);
          break;
        default:
          await this.ui.remove(GameItemAssetType.SLEEP);
      }
    }
  }
}
