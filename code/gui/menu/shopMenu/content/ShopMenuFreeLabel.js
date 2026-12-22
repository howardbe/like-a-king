import { TextUtility } from "../../../../collections/assets/TextUtility.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
const Sprite = PIXI.Sprite;
const Container = PIXI.Container;
export class ShopMenuFreeLabel extends Container {
  constructor() {
    super();
    let e = TextUtility.make(Locale.getByKey(LocaleMap.FREE), 50, 16777215, true);
    this.addChild(e);
    let t = Sprite.fromImage("adIcon.png");
    t.anchor.set(0.5);
    t.scale.set(0.7);
    this.addChild(t);
    let value = t.width + 20 + e.textWidth;
    t.position.x = (-value + t.width) / 2 - 15;
    e.position.set(t.x + t.width / 2 + 20, -e.textHeight / 2);
  }
}
