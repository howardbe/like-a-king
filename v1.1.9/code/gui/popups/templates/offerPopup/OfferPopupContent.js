const Container = PIXI.Container;
export class OfferPopupContent extends Container {
  constructor(container) {
    super();
    this.container = container;
  }
  async init(unnamed) {}
  activate() {
    if (!this.parent) {
      this.container.addChild(this);
    }
  }
  deactivate() {
    if (this.parent) {
      this.container.addChild(this);
    }
  }
  destroy() {
    this.deactivate();
    super.destroy();
  }
}
