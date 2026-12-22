import { AppScene } from "../../../main/scene/AppScene.js";
const Sprite = PIXI.Sprite;
const TilingSprite = PIXI.extras.TilingSprite;
const Container = PIXI.Container;
const Texture = PIXI.Texture;
export class ManagerMenuBack extends Container {
  async init() {
    this.top = new TilingSprite(Texture.fromImage("managerMenuBack_asset3.png"), 57, 67);
    this.addChild(this.top);
    this.bottom = new TilingSprite(Texture.fromImage("managerMenuBack_asset4.png"), 57, 159);
    this.addChild(this.bottom);
    this.back = new Sprite(Texture.fromImage("managerMenuBack_asset2.png"));
    this.addChild(this.back);
  }
  async onResize() {
    if (this.back) {
      this.top.width = this.back.width = this.bottom.width = AppScene.fsWidth;
      this.top.position.set(-AppScene.centerX, -AppScene.centerY);
      this.back.position.set(-AppScene.centerX, -AppScene.centerY + this.top.height);
      this.back.height = AppScene.fsHeight - this.top.height - this.bottom.height;
      this.bottom.position.set(-AppScene.centerX, this.back.height + this.back.y);
    }
  }
}
