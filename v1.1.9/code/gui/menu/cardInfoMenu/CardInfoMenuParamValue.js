import { Fonts } from "../../../collections/fonts/Fonts.js";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
export class CardInfoMenuParamValue extends Container {
  async addField(unnamed, itemInfo) {
    let bitmapText = new BitmapText(unnamed, itemInfo);
    bitmapText.position.set(this.width ? this.width + 5 : 0, -bitmapText.textHeight / 2);
    this.addChild(bitmapText);
  }
  async addGraph(sprite) {
    sprite.position.set(this.width ? this.width + 5 : 0, -sprite.height / 2);
    this.addChild(sprite);
  }
  async makeDif(unnamed, unnamed2 = true) {
    await this.addGraph(new Sprite(Texture.fromImage(unnamed2 ? "paramUpIcon.png" : "paramDownIcon.png")));
    await this.addField(unnamed, unnamed2 ? Fonts.ITEM_INFO_UP_PARAM_VALUE : Fonts.ITEM_INFO_DOWN_PARAM_VALUE);
  }
  clear() {
    this.removeChildren();
  }
}
