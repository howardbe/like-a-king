import { Object2D } from "../../../com/valsap/platform2D/objects/Object2D.js";
export class BaseSceneEffect extends Object2D {
  constructor(animation, view) {
    super(view);
    this.animation = animation;
  }
  async showByItem(item, explosionLayer) {
    this.x = item.x;
    this.y = item.y;
    await this.view.addObject(this);
    this.setGuide(item.guide, explosionLayer);
    this.animation.state.addListener({
      complete: this.hide.bind(this),
    });
    this.animation.autoUpdate = true;
    this.addChild(this.animation);
  }
  setCartPosition(cartX, cartY) {}
  async hide() {
    await this.view.removeObject(this);
  }
  destroy() {
    this.animation.autoUpdate = false;
    this.animation.removeAllListeners();
    super.destroy();
  }
}
