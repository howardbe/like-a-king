const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class SceneBackground {
  constructor(container) {
    this.container = container;
  }
  init(unnamed) {
    this.skin = new Sprite(Texture.fromImage(unnamed.skin));
    this.skin.pivot.set(this.skin.width / 2, this.skin.height / 2);
    this.container.addChild(this.skin);
    this.container.interactive = true;
  }
  clear() {
    this.container.removeChild(this.skin);
    delete this.skin;
  }
}
