import { StaticStore } from "../../../../../com/valsap/net/sources/StaticStore.js";
const Spine = PIXI.spine.Spine;
const Container = PIXI.Container;
export class ShopMenuPriceIcon extends Container {
  async init(e) {
    this.disp = new Spine(StaticStore.getResource("shopItems").spineData);
    this.disp.skeleton.setSkinByName(e);
    this.disp.autoUpdate = false;
    this.disp.scale.set(0.9);
    this.addChild(this.disp);
  }
  activate() {
    this.disp.autoUpdate = true;
    this.timeoutTimer = setTimeout(() => {
      this.disp.state.setAnimation(0, "idle1", true);
    }, Math.random() * 3000);
  }
  deactivate() {
    clearTimeout(this.timeoutTimer);
    this.disp.autoUpdate = false;
  }
  destroy() {
    clearTimeout(this.timeoutTimer);
    this.deactivate();
    this.disp.destroy();
    delete this.disp;
  }
}
