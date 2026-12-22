import { GameItem } from "./GameItem.js";
import { GameItemAssetType } from "./assets/GameItemAssetType.js";
import { TowerRangeItem } from "../place/TowerRangeItem.js";
import { GameItemState } from "./GameItemState.js";
export class TowerItem extends GameItem {
  constructor(view, structure) {
    super(view, structure, 0.8);
  }
  async init(id) {
    await super.init(id);
    await this.ui.append(GameItemAssetType.HP);
    if (this.structure.attackRange) {
      this.rangeCircle = new TowerRangeItem(this.view, this);
    }
  }
  activateItem() {
    if (this.rangeCircle) {
      this.rangeCircle.show();
    }
    return super.activateItem();
  }
  deactivateItem() {
    if (this.rangeCircle) {
      this.rangeCircle.hide();
    }
    return super.deactivateItem();
  }
  async setState(state) {
    await super.setState(state);
    if (this.state.equals(GameItemState.DEATH)) {
      if (this.rangeCircle) {
        this.rangeCircle.remove();
        delete this.rangeCircle;
      }
    }
  }
}
