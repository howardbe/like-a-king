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
  async setState(state) {
    await super.setState(state);
    if (this.owner.isOwner) {
      switch (this.state) {
        case GameItemState.BASE:
          await this.ui.remove(GameItemAssetType.TIMER);
          await this.ui.append(GameItemAssetType.SLEEP);
          break;
        case GameItemState.ACTION:
          await this.ui.remove(GameItemAssetType.SLEEP);
          await this.ui.append(GameItemAssetType.TIMER);
          break;
      }
    }
  }
}
