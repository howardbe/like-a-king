import { BaseMenu } from "../BaseMenu.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class EventsMenuBack extends BaseMenu {
  async init() {
    await super.init();
    this.back = new Sprite(Texture.fromImage("events_back_asset1.png"));
    this.back.anchor.set(0.5, 0.5);
    this.back.interactive = this.back.interactiveChildren = false;
    this.container.addChild(this.back);
  }
  async show(unnamed) {
    await super.show(GlobalScene.centerMenuContainer);
    GlobalScene.backgroundContainer.addChild(this.back);
  }
  async hide() {
    await super.hide();
    GlobalScene.backgroundContainer.removeChild(this.back);
  }
  async onResize() {
    this.back.width = GlobalScene.fsWidth;
    this.back.height = GlobalScene.fsHeight;
    return super.onResize();
  }
}
