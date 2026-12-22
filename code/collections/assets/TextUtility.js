import { NumericText } from "../../com/valsap/ui/NumericText.js";
const BitmapText = PIXI.extras.BitmapText;
export class TextUtility {
  static make(localeItem, t = 50, i = 16777215, n = false, alignLeft = this.ALIGN_CENTER) {
    return new BitmapText(localeItem || "", {
      font: t + "px" + (n ? this.FONT_BOLD : TextUtility.FONT_BASE),
      align: alignLeft,
      tint: i,
    });
  }
  static makeNumeric(e, t = 50, s = 16777215, n = false, r = this.ALIGN_CENTER) {
    return new NumericText(e || "", {
      font: t + "px" + (n ? this.FONT_BOLD : TextUtility.FONT_BASE),
      align: r,
      tint: s,
    });
  }
  static ALIGN_LEFT = "left";
  static ALIGN_RIGHT = "right";
  static ALIGN_CENTER = "center";
  static FONT_BASE = " yanone";
  static FONT_BOLD = " yanone-stroke";
}
