import { ChatNavigationRadioCell, ChatNavigationCellType } from "./ChatNavigationRadioCell.js";
import { Fonts } from "../../../../../collections/fonts/Fonts.js";
import { Locale } from "../../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../../collections/locale/LocaleMap.js";
const BitmapText = PIXI.extras.BitmapText;
export class ChatNavigationMainCell extends ChatNavigationRadioCell {
  constructor() {
    super(ChatNavigationCellType.MAIN);
    let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.CHAT_NAVI_MAIN), Fonts.CHAT_MENU_NAVI_CELL);
    bitmapText.position.set(-150, -bitmapText.textHeight / 2);
    this.addChild(bitmapText);
  }
}
