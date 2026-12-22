import { BaseMenu } from "../BaseMenu.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { Locale } from "../../../collections/locale/Locale.js";
const BitmapText = PIXI.extras.BitmapText;
export class ClansMenu extends BaseMenu {
  async init() {
    await super.init();
    this.titleField = new BitmapText(Locale.getByKey(LocaleMap.DISABLED_MENU_MESSAGE), Fonts.DISABLED_TITLE);
    this.titleField.anchor = 0.5;
    this.titleField.maxWidth = 1000;
    this.titleField.y = 240;
    this.container.addChild(this.titleField);
  }
}
