import { BaseEmptyInfo } from "./BaseEmptyInfo.js";
import { Fonts } from "../../../../../collections/fonts/Fonts.js";
import { LocaleMap } from "../../../../../collections/locale/LocaleMap.js";
import { Locale } from "../../../../../collections/locale/Locale.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
export class MainEmptyInfo extends BaseEmptyInfo {
  async init() {
    let sprite = new Sprite(Texture.fromImage("chatMenuEmptyAsset_1.png"));
    sprite.y = -sprite.height / 2;
    this.addChild(sprite);
    let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.CHAT_MAIN_EMPTY), Fonts.CHAT_MENU_EMPTY_MAIN);
    bitmapText.maxWidth = 700;
    bitmapText.position.set(sprite.width + 30, -bitmapText.textHeight / 2 - 10);
    this.addChild(bitmapText);
    this.position.set(-this.width / 2 + 215, 0);
    return super.init();
  }
}
