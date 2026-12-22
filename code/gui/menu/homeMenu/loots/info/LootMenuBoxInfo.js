const Container = PIXI.Container;
export class LootMenuBoxInfo extends Container {
  constructor(userLootItem, container) {
    super();
    this.container = container;
    this.userLootItem = userLootItem;
  }
  show() {
    if (!this.parent) {
      this.container.addChild(this);
    }
  }
  hide() {
    if (this.parent) {
      this.container.removeChild(this);
    }
  }
  destroy() {
    this.hide();
    delete this.container;
  }
}
