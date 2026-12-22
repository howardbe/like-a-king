import { BaseMenu } from "../BaseMenu.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
const Sprite = PIXI.Sprite;
const TilingSprite = PIXI.extras.TilingSprite;
const Texture = PIXI.Texture;
export class ManagerMenuBack extends BaseMenu {
  async init() {
    this.top = new TilingSprite(Texture.fromImage("managerMenuBack_asset3.png"), 57, 67);
    this.container.addChild(this.top);
    this.back = new Sprite(Texture.fromImage("managerMenuBack_asset2.png"));
    this.container.addChild(this.back);
    this.bottom = new TilingSprite(Texture.fromImage("managerMenuBack_asset4.png"), 57, 159);
    this.container.addChild(this.bottom);
    return super.init();
  }
  async onResize() {
    this.top.width = this.back.width = this.bottom.width = GlobalScene.fsWidth;
    this.top.position.set(-GlobalScene.centerX, -GlobalScene.centerY);
    this.back.position.set(-GlobalScene.centerX, -GlobalScene.centerY + this.top.height);
    this.back.height = GlobalScene.fsHeight - this.top.height - this.bottom.height;
    this.bottom.position.set(-GlobalScene.centerX, this.back.height + this.back.y);
    return super.onResize();
  }
}
