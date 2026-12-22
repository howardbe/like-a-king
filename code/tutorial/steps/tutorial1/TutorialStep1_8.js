import { TutorialStep } from "../TutorialStep.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
const BitmapText = PIXI.extras.BitmapText;
export class TutorialStep1_8 extends TutorialStep {
  constructor(data) {
    super(data);
    let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.T_1_8), Fonts.TUTORIAL_MESSAGE);
    bitmapText.maxWidth = 1500;
    bitmapText.anchor = 0.5;
    bitmapText.y = 300;
    this.container.addChild(bitmapText);
  }
  async showComplete() {
    await super.showComplete();
    this.timer = setTimeout(this.hide.bind(this), 2000);
  }
  async hide() {
    clearTimeout(this.timer);
    return super.hide();
  }
}
