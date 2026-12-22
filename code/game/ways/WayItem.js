import { Object2D } from "../../com/valsap/platform2D/objects/Object2D.js";
import { WayItemSkin } from "./WayItemSkin.js";
export class WayItem extends Object2D {
  constructor(view) {
    super(view);
    this.skin = new WayItemSkin(this);
    this.parentWays = [];
  }
  draw(config, t = true, i) {
    this.skin.draw(config, t, i);
  }
  select() {
    this.skin.select();
  }
  deselect(e = false) {
    this.skin.deselect(e);
  }
  pushWay(key) {
    if (this.parentWays.indexOf(key) == -1) {
      this.parentWays.push(key);
    }
  }
  removeWay(mUid) {
    let index = this.parentWays.indexOf(mUid);
    if (index != -1) {
      this.parentWays.splice(index, 1);
    }
  }
  isClean() {
    return !this.parentWays.length;
  }
  getWays() {
    return this.parentWays;
  }
  destroy() {
    delete this.parentWays;
    delete this.skin;
    super.destroy();
  }
}
