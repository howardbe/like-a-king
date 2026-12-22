import { Button } from "../../../com/valsap/ui/Button.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { PopupsManager } from "../../popups/PopupsManager.js";
import { OfferPopup } from "../../popups/templates/offerPopup/OfferPopup.js";
import { PopupMode } from "../../../../../code/gui/popups/PopupMode.js";
import { GlobalTimer } from "../../../main/time/GlobalTimer.js";
import { TimerEvent } from "../../../../../code/main/time/TimerEvent.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
const Sprite = PIXI.Sprite;
const BitmapText = PIXI.extras.BitmapText;
const Texture = PIXI.Texture;
export class OfferMenuCell {
  async init(offer, container) {
    this.offer = offer;
    this.container = container;
    this.img = new Sprite(Texture.fromImage("offerIcon.png"));
    this.timeField = new BitmapText("00:00:00", Fonts.HOME_MENU_OFFER_TIME);
    this.timeField.anchor = 0.5;
    this.timeField.position.set(this.img.width / 2 - 10, this.img.height - 60);
    this.img.addChild(this.timeField);
    this.btn = new Button(this.img);
  }
  isActual() {
    return this.offer.expire < GlobalTimer.sTime && ProcessManager.user.shop.isActive(this.offer);
  }
  async refreshTime() {
    let unnamed = Math.floor((this.offer.expire - GlobalTimer.sTime) / 1000);
    if (unnamed > 86400) {
      this.timeField.text = Locale.getTimeStr(unnamed, true, true, false, false, true);
    } else {
      this.timeField.text = Locale.getTimeStr(unnamed, false, true, true, true, false);
    }
  }
  showInfo() {
    PopupsManager.addPopup(OfferPopup, PopupMode.QUEUE_PUSH, {
      offer: this.offer,
    });
  }
  show() {
    if (this.isShow) {
      return;
    }
    this.isShow = true;
    this.container.addChild(this.btn.view);
    this.refreshTime().catch();
    GlobalTimer.instance.addListener(TimerEvent.TICK, this.refreshTime, this);
    this.btn.addListener(UIComEvent.TAP, this.showInfo, this);
  }
  hide() {
    if (!this.isShow) {
      return;
    }
    this.isShow = false;
    this.container.removeChild(this.btn.view);
    GlobalTimer.instance.removeListener(TimerEvent.TICK, this.refreshTime, this);
    this.btn.removeListener(UIComEvent.TAP, this.showInfo, this);
  }
  getDisplay() {
    return this.btn.view;
  }
  async destroy() {
    await this.hide();
    this.img.destroy();
  }
}
