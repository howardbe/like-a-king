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
    if (!this.space) {
      this.space = [];
      await this.makeSpace(this.guide, Math.ceil(this.structure.attackRange / this.view.cSize) - 1);
    }
  }
  async makeSpace(point, t) {
    if (this.space.indexOf(point) != -1) {
      return;
    }
    this.space.push(point);
    if (Math.abs(this.guide.x - point.x) > t || Math.abs(this.guide.y - point.y) > t) {
      return;
    }
    let list = await this.view.grid.get8Neighbors(point.x, point.y);
    for (let e of list) {
      await this.makeSpace(e, t);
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
  async setState(state, t) {
    await super.setState(state, t);
    if (this.state.equals(GameItemState.DEATH) && this.rangeCircle) {
      this.rangeCircle.remove();
      delete this.rangeCircle;
    }
  }
}
