import { LootMenuBoxInfo } from "../../../../../../../code/gui/menu/homeMenu/loots/info/LootMenuBoxInfo.js";
import { Fonts } from "../../../../../collections/fonts/Fonts.js";
import { Locale } from "../../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../../collections/locale/LocaleMap.js";
const Sprite = PIXI.Sprite;
const BitmapText = PIXI.extras.BitmapText;
const Texture = PIXI.Texture;
export class LootMenuBoxLockedInfo extends LootMenuBoxInfo {
  constructor(userLootItem, view) {
    super(userLootItem, view);
    let sprite = new Sprite(Texture.fromImage("lootsMenu_messageBack.png"));
    sprite.anchor.set(0.5, 0.5);
    sprite.y = 10;
    this.addChild(sprite);
    let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.LOOTS_MENU_UNLOCK), Fonts.LOOTS_MENU_LOCKED_BOX_TITLE);
    bitmapText.anchor = 0.5;
    bitmapText.maxWidth = sprite.width - 20;
    bitmapText.y = sprite.y;
    this.addChild(bitmapText);
  }
}
