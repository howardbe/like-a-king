const Container = PIXI.Container;
export class BaseEmptyInfo extends Container {
  constructor(container) {
    super();
    this.container = container;
  }
  async init() {}
  async show() {
    if (this.isShow) {
      return;
    }
    this.isShow = true;
    if (!this.isInit) {
      await this.init();
      this.isInit = true;
    }
    this.container.addChild(this);
  }
  async hide() {
    if (!this.isShow) {
      return;
    }
    this.isShow = false;
    this.container.removeChild(this);
  }
}
