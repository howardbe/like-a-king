import { MathUtils } from "../utils/MathUtils.js";
import * as sprintf from "sprintf";
const BitmapText = PIXI.extras.BitmapText;
const TweenLite = gsap.TweenLite;
export class NumericText extends BitmapText {
  constructor(e, t) {
    super(e, t);
    this.current = 0;
    this.additionText = "";
  }
  set count(count) {
    this.current = Math.floor(count);
    this.text = sprintf.sprintf(this.additionText, MathUtils.nbrToStr(this.current));
  }
  get count() {
    return this.current;
  }
  setText(text) {
    TweenLite.killTweensOf(this);
    this.text = text;
  }
  setAnimCount(count, t = 0.5, i) {
    this.additionText = i || "%s";
    TweenLite.killTweensOf(this);
    if (count && t) {
      TweenLite.to(this, t, {
        count: count,
      });
    } else {
      this.count = count;
    }
  }
}
