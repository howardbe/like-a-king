const Container = PIXI.Container;
export class MapInteractives extends Container {
  async init(container) {
    this.container = container;
  }
  select() {}
  deselect() {}
  show() {}
  hide() {}
  activate() {}
  deactivate() {}
}
