import { Fonts } from "../../../../../../collections/fonts/Fonts.js";
import { ManagerInfoDetails } from "../ManagerInfoDetails.js";
import { ManagerInfoParamItem } from "./ManagerInfoParamItem.js";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
export class ManagerInfoParamValue extends Container {
  async addField(e, managerInfoCardParam, i) {
    let bitmapText = new BitmapText(e, managerInfoCardParam);
    bitmapText.maxWidth = ManagerInfoDetails.WIDTH;
    if (i) {
      bitmapText.tint = i;
    }
    bitmapText.position.set(this.width ? this.width + 5 : 0, -bitmapText.textHeight / 2);
    this.addChild(bitmapText);
  }
  async addGraph(sprite) {
    sprite.position.set(this.width ? this.width + 5 : 0, -sprite.height / 2);
    this.addChild(sprite);
  }
  async makeDif(e, t = true) {
    await this.addGraph(new Sprite(Texture.fromImage(t ? "paramUpIcon.png" : "paramDownIcon.png")));
    await this.addField(e, t ? Fonts.MANAGER_INFO_CARD_PARAM_UP_VALUE : Fonts.MANAGER_INFO_CARD_PARAM_DOWN_VALUE);
  }
  getHeight() {
    if (this.height > ManagerInfoParamItem.SIZES.y) {
      return this.height;
    } else {
      return ManagerInfoParamItem.SIZES.y;
    }
  }
  clear() {
    this.removeChildren();
  }
}
