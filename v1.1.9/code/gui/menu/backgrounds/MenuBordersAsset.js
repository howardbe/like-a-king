import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { BaseMenu } from "../BaseMenu.js";
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
export class MenuBordersAsset extends BaseMenu {
  async init() {
    await super.init();
    this.borderLeft = new Sprite(Texture.fromImage("backDefaultMenuBorders"));
    this.borderLeft.scale.x = -1;
    this.borderLeft.anchor.set(1, 0.5);
    this.container.addChild(this.borderLeft);
    this.borderRight = new Sprite(Texture.fromImage("backDefaultMenuBorders"));
    this.borderRight.anchor.set(1, 0.5);
    this.container.addChild(this.borderRight);
    this.container.interactiveChildren = false;
  }
  async show(unnamed) {
    await super.show(GlobalScene.centerMenuContainer);
  }
  async onResize() {
    const value = 100;
    this.borderLeft.x = -GlobalScene.TARGET_WIDTH / 2 - value;
    this.borderRight.x = GlobalScene.TARGET_WIDTH / 2 + value;
  }
}
