import { BaseMenu } from "../BaseMenu.js";
import { TextButton } from "../../../../../code/com/valsap/ui/TextButton.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { ArrayUtils } from "../../../com/valsap/utils/ArrayUtils.js";
import { WaitingMenuUsersBlock } from "./WaitingMenuUsersBlock.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { GamePreparingEvent } from "../../../../../code/game/preparing/GamePreparingEvent.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
const TweenLite = gsap.TweenLite;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
export class WaitingMenu extends BaseMenu {
  async init() {
    await super.init();
    this.back = new NineSlicePlane(Texture.fromImage("game_info_blueBack.png"), 96, 97, 96, 97);
    this.container.addChild(this.back);
    let sprite = new Sprite(Texture.fromImage("lightAsset"));
    sprite.width = 1600;
    sprite.height = 800;
    sprite.anchor.set(0.5, 0.5);
    sprite.y = 80;
    sprite.tint = 45567;
    this.container.addChild(sprite);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("titleBackRed_2.png"), 366, 1, 366, 1);
    nineSlicePlane.width = 1025;
    nineSlicePlane.pivot.set(nineSlicePlane.width / 2, nineSlicePlane.height / 2);
    nineSlicePlane.y = -370;
    this.container.addChild(nineSlicePlane);
    let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.WAITING_MENU_DESC), Fonts.WAITING_MENU_TITLE);
    bitmapText.anchor = 0.5;
    bitmapText.y = nineSlicePlane.y - 20;
    this.container.addChild(bitmapText);
    this.usersBlock = new WaitingMenuUsersBlock();
    this.usersBlock.position.set(0, -150);
    let nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("redButton.png"), 30, 30, 30, 30);
    nineSlicePlane2.width = 450;
    nineSlicePlane2.height = 120;
    this.cancelButton = new TextButton(nineSlicePlane2, undefined, Fonts.WAITING_MENU_CANCEL);
    this.cancelButton.attachSound("snd_clickBase");
    this.cancelButton.label = Locale.getByKey(LocaleMap.WAITING_MENU_CANCEL);
    this.cancelButton.view.position.set(0, 390);
    this.container.addChild(this.cancelButton.view);
    this.tipsField = new BitmapText("", Fonts.WAITING_MENU_TIPS);
    this.tipsField.maxWidth = 1000;
    this.tipsField.anchor = 0.5;
    this.tipsField.position.set(0, 200);
    this.container.addChild(this.tipsField);
    this.container.addChild(this.usersBlock);
    this.waitField = new BitmapText(Locale.getByKey(LocaleMap.WAITING_PLAYERS), Fonts.WAITING_PLAYERS);
    this.waitField.anchor = 0.5;
    this.waitField.position.set(0, 390);
    this.container.addChild(this.waitField);
  }
  async changeTip() {
    let list = WaitingMenu.TIPS.concat();
    if (this.lastTip) {
      list.splice(list.indexOf(this.lastTip), 1);
    }
    this.lastTip = ArrayUtils.getRandom(list);
    this.tipsField.alpha = 1;
    this.tipsField.text = Locale.getByKey(this.lastTip);
    TweenLite.to(this.tipsField, WaitingMenu.TIPS_SHOWING_TIME, {
      alpha: 0,
      delay: WaitingMenu.TIPS_SHOWING_DELAY,
      onComplete: this.changeTip.bind(this),
    });
  }
  refresh(hp2) {
    this.cancelButton.view.visible = hp2.length < ProcessManager.instance.gamePreparing.mode.players;
    this.waitField.visible = !this.cancelButton.view.visible;
    this.usersBlock.update(hp2.length);
  }
  async show() {
    await super.show();
    this.cancelButton.on(UIComEvent.TAP, ProcessManager.instance.cancelWaiting, this);
    this.waitField.visible = false;
    this.changeTip().catch((error) => {
      Logger.warn("Change tip error:", error);
    });
    await this.usersBlock.create(ProcessManager.instance.gamePreparing.mode.players);
    ProcessManager.instance.gamePreparing.addListener(GamePreparingEvent.REFRESH, this.refresh, this);
  }
  async hide() {
    await super.hide();
    this.cancelButton.removeListener(UIComEvent.TAP, ProcessManager.instance.cancelWaiting, this);
    TweenLite.killTweensOf(this.tipsField);
    this.usersBlock.destroy();
    ProcessManager.instance.gamePreparing.removeListener(GamePreparingEvent.REFRESH, this.refresh, this);
  }
  async onResize() {
    await super.onResize();
    this.back.width = GlobalScene.fsWidth;
    this.back.height = GlobalScene.fsHeight;
    this.back.position.set(-GlobalScene.fsWidth / 2, -GlobalScene.centerY);
  }
  static TIPS_SHOWING_TIME = 1;
  static TIPS_SHOWING_DELAY = 5;
  static TIPS = [
    LocaleMap.WAITING_MENU_TIP_1,
    LocaleMap.WAITING_MENU_TIP_2,
    LocaleMap.WAITING_MENU_TIP_3,
    LocaleMap.WAITING_MENU_TIP_4,
    LocaleMap.WAITING_MENU_TIP_5,
    LocaleMap.WAITING_MENU_TIP_6,
    LocaleMap.WAITING_MENU_TIP_7,
    LocaleMap.WAITING_MENU_TIP_8,
    LocaleMap.WAITING_MENU_TIP_9,
    LocaleMap.WAITING_MENU_TIP_10,
    LocaleMap.WAITING_MENU_TIP_11,
    LocaleMap.WAITING_MENU_TIP_12,
    LocaleMap.WAITING_MENU_TIP_13,
  ];
}
