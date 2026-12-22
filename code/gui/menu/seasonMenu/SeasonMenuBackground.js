import { AppScene } from "../../../main/scene/AppScene.js";
import { SeasonMenu } from "./SeasonMenu.js";
const TilingSprite = PIXI.extras.TilingSprite;
const Container = PIXI.Container;
const Texture = PIXI.Texture;
export class SeasonMenuBackground extends Container {
  async init() {
    this.leftPart = new TilingSprite(Texture.fromImage("seasonsMenu_backgroundAsset_1.png"), 138, 1080);
    this.addChild(this.leftPart);
    this.rightPart = new TilingSprite(Texture.fromImage("seasonsMenu_backgroundAsset_2.png"), 138, 1080);
    this.addChild(this.rightPart);
    this.interactive = this.interactiveChildren = false;
  }
  async onResize() {
    this.cacheAsBitmap = false;
    this.leftPart.width = SeasonMenu.LEFT_CONTENT_WIDTH;
    this.rightPart.width = AppScene.fsWidth - SeasonMenu.LEFT_CONTENT_WIDTH;
    this.rightPart.x = SeasonMenu.LEFT_CONTENT_WIDTH;
    this.position.set(-AppScene.centerX, -AppScene.centerY);
    this.cacheAsBitmap = true;
  }
}
