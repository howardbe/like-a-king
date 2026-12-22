import { Popup } from "../../Popup.js";
import { CheckBox } from "../../../../com/valsap/ui/CheckBox.js";
import { PopupTitle } from "../../../../../../code/gui/popups/PopupTitle.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { UIComEvent } from "../../../../../../code/com/valsap/ui/UIComEvent.js";
import { PopupsManager } from "../../PopupsManager.js";
import { MessagePopup } from "../MessagePopup.js";
import { PopupMode } from "../../../../../../code/gui/popups/PopupMode.js";
import { ConfirmPopup } from "../ConfirmPopup.js";
import { SocProvider } from "../../../../soc/SocProvider.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { GameMode } from "../../../../main/GameMode.js";
import { GlobalEvent } from "../../../../main/GlobalEvent.js";
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
const TweenLite = gsap.TweenLite;
const Power0 = gsap.Power0;
export class RatePopup extends Popup {
  constructor(container) {
    super(container);
    this.currentStars = 0;
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("basePopupBack.png"), 95, 95, 95, 95);
    nineSlicePlane.interactive = true;
    nineSlicePlane.width = RatePopup.POPUP_WIDTH;
    nineSlicePlane.height = RatePopup.POPUP_HEIGHT;
    nineSlicePlane.pivot.x = nineSlicePlane.width / 2;
    nineSlicePlane.pivot.y = nineSlicePlane.height / 2;
    this.addChild(nineSlicePlane);
    let popupTitle = new PopupTitle(nineSlicePlane.width + 10);
    popupTitle.setTitle(Locale.getByKey(LocaleMap.RATE_APP_TITLE));
    popupTitle.position.set(0, -nineSlicePlane.height / 2 + 30);
    this.addChild(popupTitle);
    const value = 150;
    const value2 = 5;
    this.stars = [];
    let checkBox;
    let value3 = value * value2;
    for (let index = 0; index < value2; index++) {
      checkBox = new CheckBox(
        new Sprite(Texture.fromImage("ratePopup_starFront.png")),
        new Sprite(Texture.fromImage("ratePopup_starBack.png")),
      );
      checkBox.setData({
        id: index + 1,
      });
      this.addChild(checkBox.view);
      checkBox.view.position.set(value * index - (value3 - value) / 2, 30);
      this.stars.push(checkBox);
    }
  }
  static show() {
    function callback() {
      if (RatePopup.SHOW_MODES.indexOf(ProcessManager.instance.gameMode) == -1) {
        return;
      }
      ProcessManager.instance.removeListener(GlobalEvent.CHANGE_GAME_MODE, callback);
      PopupsManager.addPopup(RatePopup, PopupMode.QUEUE_PUSH);
    }
    if (RatePopup.SHOW_MODES.indexOf(ProcessManager.instance.gameMode) != -1) {
      callback();
    } else {
      ProcessManager.instance.addListener(GlobalEvent.CHANGE_GAME_MODE, callback);
    }
  }
  async init(data) {
    return super.init(data);
  }
  set star(currentStars) {
    this.currentStars = currentStars;
    for (let star of this.stars) {
      star.check = star.data.id <= currentStars;
    }
  }
  get star() {
    return this.currentStars;
  }
  async onTap(unnamed) {
    TweenLite.killTweensOf(this);
    this.star = unnamed.data.id;
    await this.close();
    if (unnamed.data.id == 5) {
      PopupsManager.addPopup(ConfirmPopup, PopupMode.QUEUE_UNSHIFT, {
        title: Locale.getByKey(LocaleMap.RATE_APP_DONE),
        message: Locale.getByKey(LocaleMap.RATE_APP_POSITIVE_DESC),
        confirmCallback: () => {
          window.location.href = SocProvider.instance.appPage;
        },
      });
    } else {
      PopupsManager.addPopup(MessagePopup, PopupMode.QUEUE_UNSHIFT, {
        title: Locale.getByKey(LocaleMap.RATE_APP_DONE),
        message: Locale.getByKey(LocaleMap.RATE_APP_NEGATIVE_DESC),
      });
    }
  }
  async openComplete() {
    for (let star of this.stars) {
      star.addListener(UIComEvent.TAP, this.onTap, this);
    }
    await super.openComplete();
    TweenLite.to(this, 0.6, {
      star: 5,
      ease: Power0.easeNone,
    });
    TweenLite.to(this, 0.6, {
      star: 0,
      delay: 1,
      ease: Power0.easeNone,
    });
  }
  async close(...unnamed) {
    for (let star of this.stars) {
      star.removeListener(UIComEvent.TAP, this.onTap, this);
    }
    return super.close(unnamed);
  }
  static POPUP_WIDTH = 800;
  static POPUP_HEIGHT = 350;
  static SHOW_MODES = [GameMode.MENU_BATTLE];
}
