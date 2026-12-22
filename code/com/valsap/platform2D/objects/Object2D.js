const Container = PIXI.Container;
export class Object2D extends Container {
  constructor(view) {
    super();
    this._layer = 0;
    this.view = view;
    this.interactive = this.interactiveChildren = false;
  }
  setGuide(guide, layer) {
    if (!guide) {
      throw new Error("Object 2D set the guide method error");
    }
    if (this.guide) {
      this.view.grid.removeObject(this);
    }
    this.guide = guide;
    this._layer = layer || this.layer;
    this.view.grid.addObject(this);
    this.setCartPosition(guide.cartX, guide.cartY);
  }
  setCartPosition(cartX, cartY) {
    this.x = cartX;
    this.y = cartY;
  }
  destroy() {}
  get layer() {
    return this._layer;
  }
  set layer(layer) {
    this.setGuide(this.guide, layer);
  }
}
