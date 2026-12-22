import { StaticStore } from "../../../../../com/valsap/net/sources/StaticStore.js";
const Spine = PIXI.spine.Spine;
const Container = PIXI.Container;
export class ShopMenuPriceIcon extends Container {
  async init(unnamed) {
    this.disp = new Spine(StaticStore.getResource("shopItems").spineData);
    this.disp.skeleton.setSkinByName(unnamed);
    this.disp.autoUpdate = false;
    this.disp.scale.set(0.9);
    this.addChild(this.disp);
    this.disp.state.setAnimation(0, "idle1", false);
  }
  activate() {
    this.disp.autoUpdate = true;
  }
  deactivate() {
    this.disp.autoUpdate = false;
  }
  destroy() {
    this.deactivate();
    this.disp.destroy();
    delete this.disp;
  }
}
