import { NotifyItem } from "./NotifyItem.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { ArrayUtils } from "../../../com/valsap/utils/ArrayUtils.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { TextButton } from "../../../../../code/com/valsap/ui/TextButton.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { LocationMode } from "../../../collections/world/locations/LocationMode.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
import { NotifyManager } from "../../../main/notify/NotifyManager.js";
import { NotifyEvent } from "../../../main/notify/NotifyEvent.js";
const Container = PIXI.Container;
const BitmapText = PIXI.extras.BitmapText;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
export class InvToBattleNotifyItem extends NotifyItem {
  constructor(mode, data) {
    super(mode, data);
    this.content = new Container();
    let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.INVITE_TO_BATTLE_FROM), Fonts.INVITE_NOTIFY_NAME_AD);
    bitmapText.y = -bitmapText.textHeight / 2;
    this.content.addChild(bitmapText);
    let value = bitmapText.textWidth + 10;
    bitmapText = new BitmapText(this.data.name, Fonts.INVITE_NOTIFY_NAME);
    bitmapText.y = -bitmapText.textHeight / 2;
    bitmapText.x = value;
    this.content.addChild(bitmapText);
    value += bitmapText.textWidth + 20;
    let sprite = new Sprite(Texture.fromImage("grayCrown.png"));
    sprite.scale.set(0.6);
    sprite.y = -sprite.height / 2 + 5;
    sprite.x = value;
    value += sprite.width + 10;
    this.content.addChild(sprite);
    let trophy = this.data.trophy;
    bitmapText = new BitmapText(trophy.toString(), Fonts.INVITE_NOTIFY_SCORE);
    bitmapText.y = -bitmapText.textHeight / 2;
    bitmapText.x = value;
    this.content.addChild(bitmapText);
    let localeItem = Locale.getByKey(ArrayUtils.getRandom(InvToBattleNotifyItem.MESSAGES));
    bitmapText = new BitmapText(localeItem, Fonts.INVITE_NOTIFY_MESSAGE);
    bitmapText.y = 30;
    this.content.addChild(bitmapText);
    this.content.position.set(140, 60);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("greenButton.png"), 20, 20, 20, 20);
    nineSlicePlane.width = 195;
    nineSlicePlane.height = 86;
    this.applyButton = new TextButton(nineSlicePlane);
    this.applyButton.label = Locale.getByKey(LocaleMap.INVITE_TO_BATTLE_APPLY);
    this.applyButton.view.position.set(this.applyButton.view.width / 2 + this.content.width + 20, 30);
    this.content.addChild(this.applyButton.view);
    this.notifyWidth = this.content.width + 210;
    NotifyManager.instance.addListener(NotifyEvent.CANCEL_INVITING, this.onCancel, this);
  }
  onCancel(unnamed) {
    if (this.data.uid != unnamed) {
      return;
    }
    if (this.isShow) {
      this.hide();
    } else {
      NotifyManager.instance.removeFromQueue(this);
      this.destroy();
    }
  }
  onConfirm() {
    ProcessManager.instance.prepareGame(LocationMode.P2P_FRIENDLY, null, this.data.uid);
    this.hide();
  }
  onClose() {
    ProcessManager.instance.cancelInviting(this.data);
    super.onClose();
  }
  showComplete() {
    super.showComplete();
    this.content.alpha = 0;
    this.addChild(this.content);
    TweenLite.to(this.content, 0.2, {
      alpha: 1,
    });
    this.applyButton.addListener(UIComEvent.TAP, this.onConfirm.bind(this));
  }
  hide() {
    super.hide();
    NotifyManager.instance.removeListener(NotifyEvent.CANCEL_INVITING, this.onCancel, this);
    TweenLite.to(this.content, 0.2, {
      alpha: 0,
    });
    this.applyButton.removeListener(UIComEvent.TAP, this.onConfirm.bind(this));
  }
  hideTemporary() {
    super.hideTemporary();
    this.content.alpha = 0;
    this.applyButton.removeListener(UIComEvent.TAP, this.onConfirm.bind(this));
  }
  destroy() {
    NotifyManager.instance.removeListener(NotifyEvent.CANCEL_INVITING, this.onCancel, this);
    super.destroy();
  }
  static MESSAGES = [
    LocaleMap.INVITE_TO_BATTLE_1,
    LocaleMap.INVITE_TO_BATTLE_2,
    LocaleMap.INVITE_TO_BATTLE_3,
    LocaleMap.INVITE_TO_BATTLE_4,
    LocaleMap.INVITE_TO_BATTLE_5,
    LocaleMap.INVITE_TO_BATTLE_6,
  ];
}
