import { TextUtility } from "../../../../collections/assets/TextUtility.js";
import { GlobalTimer } from "../../../../main/time/GlobalTimer.js";
import { TimerEvent } from "../../../../main/time/TimerEvent.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
export class ShopMenuItemFreeInfo extends Container {
  constructor(offer) {
    super();
    this.offer = offer;
    let point = Sprite.fromImage("timeIcon.png");
    let point2 = TextUtility.make(
      Locale.getByKey(LocaleMap.SHOP_TIMER_FREE),
      28,
      16777215,
      false,
      TextUtility.ALIGN_LEFT,
    );
    point.position.set(50, 560);
    point.scale.set(0.7);
    point2.position.set(point.x + point.width + 15, point.y + 5);
    this.addChild(point);
    this.addChild(point2);
    this.timerField = TextUtility.make("", 40, 16777215, true, TextUtility.ALIGN_LEFT);
    this.timerField.position.set(point2.x, point2.y + 20);
    this.addChild(this.timerField);
  }
  refresh() {
    let free = ProcessManager.user.shop.getFree(this.offer.id);
    if (!free) {
      this.deactivate();
      return;
    }
    let value = this.offer.freeTime + free - GlobalTimer.sTime;
    if (value <= 0) {
      this.deactivate();
    } else {
      this.visible = true;
      let e = Math.floor(value / 1000);
      this.timerField.text =
        e >= 86400 ? Locale.getTimeStr(e, true, true, false, false) : Locale.getTimeStr(e, false, true, true, e < 60);
    }
  }
  activate() {
    if (!this.isActive) {
      this.isActive = true;
      GlobalTimer.instance.addListener(TimerEvent.TICK, this.refresh, this);
    }
  }
  deactivate() {
    if (this.isActive) {
      this.isActive = false;
      this.visible = false;
      GlobalTimer.instance.removeListener(TimerEvent.TICK, this.refresh, this);
    }
  }
  show() {
    this.activate();
    this.refresh();
  }
  hide() {
    this.deactivate();
  }
}
