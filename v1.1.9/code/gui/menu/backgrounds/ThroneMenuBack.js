import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { BaseMenu } from "../BaseMenu.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class ThroneMenuBack extends BaseMenu {
  async init() {
    await super.init();
    this.back = new Sprite(Texture.fromImage("backDefaultMenu"));
    this.back.anchor.set(0.5, 0.5);
    this.container.addChild(this.back);
    this.container.interactiveChildren = false;
  }
  async show(unnamed) {
    await super.show(GlobalScene.backgroundContainer);
  }
}
