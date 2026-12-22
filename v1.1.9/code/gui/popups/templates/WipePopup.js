import { Popup } from "../Popup.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { Button } from "../../../com/valsap/ui/Button.js";
import { Goblin } from "../../assets/goblin/Goblin.js";
import { GoblinState } from "../../assets/goblin/GoblinState.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { Collections } from "../../../collections/Collections.js";
import { ResourceType } from "../../../collections/reources/ResourceType.js";
import { MathUtils } from "../../../com/valsap/utils/MathUtils.js";
import * as sprintf from "sprintf";
import { PopupsManager } from "../PopupsManager.js";
import { MessagePopup } from "./MessagePopup.js";
import { PopupMode } from "../../../../../code/gui/popups/PopupMode.js";
import { GameMode } from "../../../main/GameMode.js";
import { MainConnection } from "../../../connect/MainConnection.js";
import { ActionMode } from "../../../connect/ActionMode.js";
import { OffersCollection } from "../../../collections/offers/OffersCollection.js";
import { PopupTitle } from "../../../../../code/gui/popups/PopupTitle.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { ShopMenu } from "../../menu/shopMenu/ShopMenu.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const BitmapText = PIXI.extras.BitmapText;
const Container = PIXI.Container;
export class WipePopup extends Popup {
  constructor(container2) {
    super(container2);
    this.price = Collections.offers.getById(OffersCollection.WIPE_ID);
    let container = new Container();
    this.addChild(container);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("basePopupBack.png"), 95, 95, 95, 95);
    nineSlicePlane.width = WipePopup.POPUP_WIDTH;
    nineSlicePlane.height = WipePopup.POPUP_HEIGHT;
    nineSlicePlane.pivot.x = nineSlicePlane.width / 2;
    nineSlicePlane.pivot.y = nineSlicePlane.height / 2;
    container.addChild(nineSlicePlane);
    let nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("popupTextBackGray.png"), 19, 19, 19, 19);
    nineSlicePlane2.width = 700;
    nineSlicePlane2.height = 500;
    nineSlicePlane2.pivot.set(nineSlicePlane2.width / 2, nineSlicePlane2.height / 2);
    nineSlicePlane2.x = 150;
    nineSlicePlane2.y = -20;
    container.addChild(nineSlicePlane2);
    container.interactive = container.cacheAsBitmap = true;
    let nineSlicePlane3 = new NineSlicePlane(Texture.fromImage("greenButton.png"), 25, 20, 25, 20);
    nineSlicePlane3.width = 400;
    nineSlicePlane3.height = 110;
    nineSlicePlane3.cacheAsBitmap = true;
    this.okButton = new Button(nineSlicePlane3);
    this.okButton.attachSound("snd_clickBase");
    this.okButton.view.y = WipePopup.POPUP_HEIGHT / 2 - 90;
    this.addChild(this.okButton.view);
    let bitmapText = new BitmapText(
      sprintf.sprintf(Locale.getByKey(LocaleMap.WIPE_BTN), this.price.price[ResourceType.RUBY]),
      Fonts.WIPE_BTN,
    );
    this.okButton.view.addChild(bitmapText);
    let resource = Collections.resources.getById(ResourceType.RUBY);
    let sprite = new Sprite(Texture.fromImage(resource.icon));
    sprite.scale.set(0.8);
    sprite.anchor.set(0.5);
    this.okButton.view.addChild(sprite);
    let value = bitmapText.textWidth + sprite.width + 10;
    bitmapText.position.set(-value / 2, -bitmapText.textHeight / 2 - 5);
    sprite.position.set(sprite.width / 2 + bitmapText.x + bitmapText.textWidth + 10, -5);
    let popupTitle = new PopupTitle(nineSlicePlane.width + 10);
    popupTitle.setTitle(Locale.getByKey(LocaleMap.WIPE_TITLE));
    popupTitle.position.set(0, -nineSlicePlane.height / 2 + 30);
    this.addChild(popupTitle);
    this.messageField = new BitmapText(Locale.getByKey(LocaleMap.WIPE_MESSAGE), Fonts.TEXT_LEFT);
    this.messageField.maxWidth = 640;
    this.messageField.x = nineSlicePlane2.x;
    this.messageField.y = nineSlicePlane2.y - 30;
    this.messageField.anchor = 0.5;
    this.addChild(this.messageField);
    this.goblin = new Goblin();
    this.goblin.scale.set(-1, 1);
    this.goblin.position.set(-370, 230);
    this.addChild(this.goblin);
    this.closeButton = new Button(new Sprite(Texture.fromImage("closeButton.png")));
    this.closeButton.attachSound("snd_clickBase");
    this.closeButton.view.position.set(
      nineSlicePlane.width / 2 - this.closeButton.view.width / 2 - 10,
      popupTitle.y - 4,
    );
    this.addChild(this.closeButton.view);
    this.returnField = new BitmapText(Locale.getByKey(LocaleMap.WIPE_RETURN), Fonts.WIPE_RETURN);
    this.addChild(this.returnField);
    resource = Collections.resources.getById(ResourceType.COINS);
    this.coinIcon = new Sprite(Texture.fromImage(resource.icon));
    this.coinIcon.anchor.set(0.5);
    this.addChild(this.coinIcon);
    this.coinsField = new BitmapText("", Fonts.WIPE_RESOURCE);
    this.addChild(this.coinsField);
  }
  async init(data) {
    await super.init(data);
    let list = ProcessManager.user.cards.list;
    let listItem;
    let unnamed = 0;
    let card;
    for (let listItemKey in list) {
      listItem = list[listItemKey];
      for (let value2 = listItem.lvl - 1; value2 >= 1; value2--) {
        card = Collections.cards.getById(listItemKey, value2);
        unnamed += card.price;
      }
    }
    this.coinsField.text = MathUtils.nbrToStr(unnamed);
    let value = this.returnField.textWidth + this.coinIcon.width + this.coinsField.textWidth + 20;
    this.returnField.position.set(150 - value / 2, 150);
    this.coinIcon.position.set(
      this.returnField.x + this.returnField.textWidth + this.coinIcon.width / 2 + 10,
      this.returnField.y + this.returnField.textHeight / 2,
    );
    this.coinsField.position.set(this.coinIcon.x + this.coinIcon.width / 2 + 10, this.returnField.y - 10);
    this.goblin.setState(GoblinState.BASE);
  }
  async openComplete() {
    await super.openComplete();
    this.okButton.on(UIComEvent.TAP, this.agreeHandler, this);
    this.closeButton.on(UIComEvent.TAP, this.close, this);
    await this.goblin.show();
  }
  async agreeHandler() {
    await this.close();
    if (!ProcessManager.user.resources.isEnough(ResourceType.RUBY, this.price.price[ResourceType.RUBY])) {
      let resource = Collections.resources.getById(ResourceType.RUBY);
      PopupsManager.addPopup(MessagePopup, PopupMode.POPUP, {
        title: Locale.getByKey(LocaleMap.WARNING),
        message: sprintf.sprintf(Locale.getByKey(LocaleMap.NOT_ENOUGH_RESOURCES), resource.names[0]),
        button: Locale.getByKey(LocaleMap.NOT_ENOUGH_RESOURCES_BUTTON),
        onConfirm: () => {
          ShopMenu.setFocus(ResourceType.RUBY);
          ProcessManager.setMode(GameMode.MENU_SHOP).catch((error) => {
            Logger.warn(error);
          });
        },
      });
    } else {
      PopupsManager.addPopup(MessagePopup, PopupMode.POPUP, {
        message: Locale.getByKey(LocaleMap.WIPE_CONFIRM),
        title: Locale.getByKey(LocaleMap.WARNING),
        onConfirm: WipePopup.onConfirm,
      });
    }
  }
  static onConfirm() {
    MainConnection.instance.send(ActionMode.WIPE, {});
  }
  async close() {
    await super.close();
    await this.goblin.hide();
    this.okButton.removeListener(UIComEvent.TAP, this.agreeHandler, this);
    this.closeButton.removeListener(UIComEvent.TAP, this.close, this);
  }
  static POPUP_WIDTH = 1100;
  static POPUP_HEIGHT = 800;
}
