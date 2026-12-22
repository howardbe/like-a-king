const Container = PIXI.Container;
export class PaneCell extends Container {
  constructor(xCount, yCount) {
    super();
    this.xCount = xCount;
    this.yCount = yCount;
  }
  async show() {}
  async hide() {}
  async activate() {}
  async deactivate() {}
  onAlign() {}
  async onResize() {}
  async clear() {}
}
