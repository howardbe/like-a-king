import { Popup } from "../../Popup.js";
import { Button } from "../../../../com/valsap/ui/Button.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { UIComEvent } from "../../../../../../code/com/valsap/ui/UIComEvent.js";
import { OfferPopupBox } from "./box/OfferPopupBox.js";
import { GlobalTimer } from "../../../../main/time/GlobalTimer.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { TimerEvent } from "../../../../../../code/main/time/TimerEvent.js";
import { UserShop } from "../../../../collections/user/userOffers/UserShop.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { UserEvent } from "../../../../collections/user/UserEvent.js";
import { OfferPopupCard } from "./card/OfferPopupCard.js";
import { PriceLabel } from "../../../assets/PriceLabel.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { SocProvider } from "../../../../soc/SocProvider.js";
import { GlobalEvent } from "../../../../main/GlobalEvent.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { ResourceType } from "../../../../collections/reources/ResourceType.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const BitmapText = PIXI.extras.BitmapText;
const TweenLite = gsap.TweenLite;
const Container = PIXI.Container;
export class OfferPopup extends Popup {
  constructor(container3) {
    super(container3);
    let container = new Container();
    this.addChild(container);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("offerPopup_back.png"), 139, 219, 139, 200);
    nineSlicePlane.width = OfferPopup.POPUP_WIDTH;
    nineSlicePlane.height = OfferPopup.POPUP_HEIGHT;
    nineSlicePlane.pivot.set(nineSlicePlane.width / 2, nineSlicePlane.height / 2);
    container.addChild(nineSlicePlane);
    let nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("offerPopup_titleBack.png"), 53, 1, 15, 1);
    nineSlicePlane2.position.set(OfferPopup.POPUP_WIDTH / 2 - 455, -OfferPopup.POPUP_HEIGHT / 2 + 30);
    nineSlicePlane2.width = 465;
    container.addChild(nineSlicePlane2);
    container.cacheAsBitmap = true;
    container.interactive = true;
    this.titleField = new BitmapText("", Fonts.OFFER_TITLE);
    this.titleField.position.set(-OfferPopup.POPUP_WIDTH / 2 + 50, -OfferPopup.POPUP_HEIGHT / 2 + 30);
    this.addChild(this.titleField);
    this.descField = new BitmapText("", Fonts.OFFER_DESC);
    this.descField.position.set(this.titleField.x, this.titleField.y + this.titleField.textHeight);
    this.addChild(this.descField);
    this.timeDescField = new BitmapText(Locale.getByKey(LocaleMap.OFFER_EXPIRE), Fonts.OFFER_TIME_DESC);
    this.timeDescField.position.set(
      OfferPopup.POPUP_WIDTH / 2 - this.timeDescField.textWidth - 20,
      -OfferPopup.POPUP_HEIGHT / 2 + 40,
    );
    this.addChild(this.timeDescField);
    this.timeField = new BitmapText("00:00:00", Fonts.OFFER_TIME);
    this.timeField.anchor = 1;
    this.timeField.position.set(OfferPopup.POPUP_WIDTH / 2 - 20, this.timeDescField.y + this.timeField.textHeight + 30);
    this.addChild(this.timeField);
    this.closeButton = new Button(new Sprite(Texture.fromImage("offerPopup_close.png")));
    this.closeButton.attachSound("snd_clickBase");
    this.closeButton.view.position.set(OfferPopup.POPUP_WIDTH / 2 + 30, -OfferPopup.POPUP_HEIGHT / 2 + 140);
    this.addChildAt(this.closeButton.view, 0);
    let container2 = new Container();
    let nineSlicePlane3 = new NineSlicePlane(Texture.fromImage("greenButton.png"), 25, 25, 25, 25);
    nineSlicePlane3.width = 460;
    nineSlicePlane3.height = 120;
    nineSlicePlane3.cacheAsBitmap = true;
    container2.addChild(nineSlicePlane3);
    this.price = new PriceLabel();
    this.price.position.set(container2.width / 2, container2.height / 2 - 5);
    container2.addChild(this.price);
    this.buyButton = new Button(container2);
    this.buyButton.attachSound("snd_clickBase");
    this.buyButton.view.y = OfferPopup.POPUP_HEIGHT / 2 - 85;
    this.addChild(this.buyButton.view);
  }
  async init(data) {
    await super.init(data);
    this.offer = data.offer;
    if (this.offer.structure.box) {
      this.titleField.text = this.offer.structure.name;
      this.descField.text = this.offer.structure.desc;
      this.content = new OfferPopupBox(this);
    } else if (this.offer.structure.loot.card || this.offer.data.card) {
      this.titleField.text = this.offer.structure.name;
      this.descField.text = this.offer.structure.desc;
      this.content = new OfferPopupCard(this);
    }
    await this.content.init(this.offer).catch((error) => {
      Logger.warn("Init offer content error:", error);
    });
    await this.price.init(this.offer.structure.price);
  }
  refreshTime() {
    let unnamed = Math.floor((this.offer.expire - GlobalTimer.sTime) / 1000);
    if (unnamed > 86400) {
      this.timeField.text = Locale.getTimeStr(unnamed, true, true, false, false, true);
    } else {
      this.timeField.text = Locale.getTimeStr(unnamed, false, true, true, true, false);
    }
  }
  async onExpired(list) {
    if (list.indexOf(this.offer) != -1) {
      await this.close();
    }
  }
  async open() {
    await super.open();
    this.refreshTime();
    GlobalTimer.instance.addListener(TimerEvent.TICK, this.refreshTime, this);
    ProcessManager.user.addListener(UserEvent.PERSONAL_OFFER_EXPIRED, this.onExpired, this);
    ProcessManager.user.addListener(UserEvent.REMOVE_PERSONAL_OFFER, this.onExpired, this);
    this.content.activate();
    ProcessManager.instance.addListener(GlobalEvent.CHANGE_GAME_MODE, this.onChangeMode, this);
  }
  async onChangeMode(unnamed) {
    if (UserShop.MODES_TO_PERSONAL.indexOf(unnamed) == -1) {
      await this.close();
    }
  }
  async onTap() {
    if (this.offer.structure.price[ResourceType.CURRENCY]) {
      SocProvider.operator.showPayment(
        this.offer.structure.img,
        this.offer.structure.name,
        this.offer.structure.id,
        this.offer.structure.price[ResourceType.CURRENCY],
      );
    } else {
      ProcessManager.user.changeResources(this.offer.structure);
      await this.close();
    }
  }
  async openComplete() {
    await super.openComplete();
    this.closeButton.addListener(UIComEvent.TAP, this.close, this);
    this.buyButton.addListener(UIComEvent.TAP, this.onTap, this);
  }
  async close() {
    await super.close();
    ProcessManager.user.removeListener(UserEvent.PERSONAL_OFFER_EXPIRED, this.onExpired, this);
    ProcessManager.user.removeListener(UserEvent.REMOVE_PERSONAL_OFFER, this.onExpired, this);
    this.buyButton.removeListener(UIComEvent.TAP, this.onTap, this);
    ProcessManager.instance.removeListener(GlobalEvent.CHANGE_GAME_MODE, this.onChangeMode, this);
  }
  closeComplete() {
    TweenLite.killTweensOf(this.timeField);
    TweenLite.killTweensOf(this.timeDescField);
    this.closeButton.removeListener(UIComEvent.TAP, this.close, this);
    GlobalTimer.instance.removeListener(TimerEvent.TICK, this.refreshTime, this);
    this.content.destroy();
    delete this.content;
    super.closeComplete();
  }
  static POPUP_WIDTH = 1180;
  static POPUP_HEIGHT = 750;
}
