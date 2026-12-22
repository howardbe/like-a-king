import { Popup } from "../../Popup.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { Button } from "../../../../com/valsap/ui/Button.js";
import { TextButton } from "../../../../com/valsap/ui/TextButton.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { UserLootState } from "../../../../collections/user/userLoots/UserLootState.js";
import { UIComEvent } from "../../../../com/valsap/ui/UIComEvent.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { GlobalTimer } from "../../../../main/time/GlobalTimer.js";
import { TimerEvent } from "../../../../main/time/TimerEvent.js";
import { UserEvent } from "../../../../collections/user/UserEvent.js";
import { Collections } from "../../../../collections/Collections.js";
import { ChestBase } from "../../../assets/chest/ChestBase.js";
import { ChestState } from "../../../assets/chest/ChestState.js";
import * as sprintf from "sprintf";
import { TutorialManager } from "../../../../tutorial/TutorialManager.js";
import { TutorialConf } from "../../../../tutorial/TutorialConf.js";
import { LootPane } from "../../../assets/loot/LootPane.js";
import { PopupTitle } from "../../PopupTitle.js";
import { AppMode } from "../../../../main/AppMode.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { PopupMode } from "../../PopupMode.js";
import { MessagePopup } from "../MessagePopup.js";
import { PopupsManager } from "../../PopupsManager.js";
import { AdsManager } from "../../../../main/ads/AdsManager.js";
import { AdEventConfig } from "../../../../main/ads/AdEventConfig.js";
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const BitmapText = PIXI.extras.BitmapText;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const Container = PIXI.Container;
export class ChestPopup extends Popup {
  constructor(container) {
    super(container);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("blackPopupBack.png"), 95, 95, 95, 95);
    nineSlicePlane.interactive = true;
    nineSlicePlane.width = 1190;
    nineSlicePlane.height = 800;
    nineSlicePlane.pivot.set(nineSlicePlane.width / 2, nineSlicePlane.height / 2 - 80);
    nineSlicePlane.cacheAsBitmap = true;
    this.addChild(nineSlicePlane);
    let bitmapText = new BitmapText(
      Locale.getByKey(LocaleMap.LOOTS_MENU_LOOTS_DESCRIPTION),
      Fonts.LOOTS_MENU_LOOT_DESC,
    );
    bitmapText.x = -200;
    bitmapText.y = -275;
    this.addChild(bitmapText);
    this.chanceField = new BitmapText("", Fonts.LOOTS_POPUP_CHANCE);
    this.chanceField.anchor = 0.5;
    this.chanceField.y = 110;
    this.addChild(this.chanceField);
    this.header = new PopupTitle(nineSlicePlane.width + 10);
    this.header.position.set(0, -nineSlicePlane.height / 2 + 30);
    this.addChild(this.header);
    this.closeButton = new Button(new Sprite(Texture.fromImage("closeButton.png")));
    this.closeButton.attachSound("snd_clickBase");
    this.closeButton.view.position.set(
      nineSlicePlane.width / 2 - this.closeButton.view.width / 2 - 10,
      this.header.y - 4,
    );
    this.addChild(this.closeButton.view);
    this.unlockInfoBack = new NineSlicePlane(Texture.fromImage("popupTextBackBlack.png"), 18, 18, 18, 18);
    this.unlockInfoBack.width = nineSlicePlane.width - 100;
    this.unlockInfoBack.height = 118;
    this.unlockInfoBack.position.set(-this.unlockInfoBack.width / 2, 176);
    this.addChild(this.unlockInfoBack);
    let nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("greenButton.png"), 25, 25, 25, 25);
    nineSlicePlane2.width = 300;
    nineSlicePlane2.height = 120;
    this.openButton = new TextButton(nineSlicePlane2, null, Fonts.LOOTS_POPUP_BTN);
    this.openButton.attachSound("snd_clickBase");
    this.openButton.label = Locale.getByKey(LocaleMap.OPEN);
    this.openButton.view.position.set(0, 235);
    this.addChild(this.openButton.view);
    nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("greenButton.png"), 25, 25, 25, 25);
    nineSlicePlane2.width = 470;
    nineSlicePlane2.height = 120;
    this.unlockButton = new Button(nineSlicePlane2);
    this.unlockButton.attachSound("snd_clickBase");
    this.unlockButton.view.position.set(0, 235);
    this.addChild(this.unlockButton.view);
    let sprite = new Sprite(Texture.fromImage("timeIcon.png"));
    sprite.scale.set(0.8);
    sprite.position.set(nineSlicePlane2.width / 2 - sprite.width, -sprite.height / 2 - 8);
    this.unlockButton.view.addChild(sprite);
    let bitmapText2 = new BitmapText(Locale.getByKey(LocaleMap.OPEN), Fonts.LOOTS_POPUP_BTN);
    bitmapText2.position.set(-nineSlicePlane2.width / 2 + 30, -bitmapText2.textHeight / 2 - 5);
    this.unlockButton.view.addChild(bitmapText2);
    this.unlockButtonTime = new BitmapText("", Fonts.LOOTS_POPUP_BTN);
    this.unlockButtonTime.y = -this.unlockButtonTime.textHeight / 2 - 5;
    this.unlockButton.view.addChild(this.unlockButtonTime);
    this.unlockingDesc = new Container();
    this.addChild(this.unlockingDesc);
    sprite = new Sprite(Texture.fromImage("timeIcon.png"));
    sprite.scale.set(0.7);
    sprite.position.set(-nineSlicePlane.width / 2 + 60, 195);
    this.unlockingDesc.addChild(sprite);
    bitmapText2 = new BitmapText(Locale.getByKey(LocaleMap.LOOTS_MENU_OPENING_DESC), Fonts.LOOTS_MENU_OPENING_DESC);
    bitmapText2.position.set(sprite.x + sprite.width + 10, 185);
    this.unlockingDesc.addChild(bitmapText2);
    this.unlockingTime = new BitmapText("", Fonts.LOOTS_MENU_OPENING_TIME);
    this.unlockingTime.position.set(sprite.x + sprite.width + 10, 215);
    this.unlockingDesc.addChild(this.unlockingTime);
    this.unlockingDifDesc = new BitmapText(
      Locale.getByKey(LocaleMap.LOOTS_MENU_UNLOCKING_DIFFERENT),
      Fonts.LOOTS_MENU_UNLOCKING_DIFFERENT,
    );
    this.unlockingDifDesc.position.set(-this.unlockingDifDesc.textWidth / 2, 205);
    this.unlockingDifDesc.addChild(this.unlockingDifDesc);
    this.addChild(this.unlockingDifDesc);
    this.helpButton = new Button(Sprite.fromImage("helpButton.png"));
    this.helpButton.view.position.set(515, -215);
    this.helpButton.attachSound("snd_clickBase");
    this.helpButton.createHint(this, 800);
    nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("greenButton.png"), 27, 27, 27, 27);
    nineSlicePlane2.width = 470;
    nineSlicePlane2.height = 120;
    this.adBtn = new Button(nineSlicePlane2);
    this.adBtn.view.position.set(310, 235);
    this.addChild(this.adBtn.view);
    let sprite2 = new Sprite(Texture.fromImage("adIcon.png"));
    sprite2.scale.set(0.8);
    sprite2.position.set(nineSlicePlane2.width / 2 - sprite2.width - 10, -sprite2.height / 2 - 10);
    this.adBtn.view.addChild(sprite2);
    this.adBtnField = new BitmapText("", Fonts.LOOTS_MENU_AD);
    this.adBtnField.position.set(-nineSlicePlane2.width / 2 + 30, -this.adBtnField.textHeight / 2 - 5);
    this.adBtn.view.addChild(this.adBtnField);
  }
  async init(data) {
    await super.init(data);
    this.structure = data.structure;
    this.userLootItem = data.userLootItem;
    this.closeButton.view.visible = ChestPopup.TUTORIAL_CHESTS.indexOf(this.structure.id) == -1;
    if (this.lootPane) {
      this.removeChild(this.lootPane.container);
      this.lootPane.container.destroy();
      delete this.lootPane;
    }
    this.lootPane = new LootPane(
      this.structure.loot.resources,
      this.structure.loot.cards,
      "lootsPopup_lootBack.png",
      720,
      138,
      LootPane.ALIGN_LEFT,
    );
    this.lootPane.container.position.set(160, -215);
    this.addChild(this.lootPane.container);
    await this.makeBox();
    await this.refreshState();
    let i = "";
    if (this.structure.loot.chance) {
      for (let chanceItem of this.structure.loot.chance) {
        for (let card of chanceItem.cards) {
          let cardCategorye = Collections.cardCategoryes.getById(card.category);
          i +=
            "\n" +
            sprintf.sprintf(
              Locale.getByKey(LocaleMap.LOOTS_MENU_CARD_CHANCE),
              chanceItem.chance * 100 + "%",
              Locale.getByKey(cardCategorye.name),
            );
        }
      }
    }
    this.chanceField.text = i;
    if (this.structure.loot.open && this.structure.loot.open.length) {
      this.helpButton.view.visible = true;
      let cardCategorye2;
      let value = "";
      for (let openItem of this.structure.loot.open) {
        cardCategorye2 = Collections.cardCategoryes.getById(openItem);
        value += value.length ? "\n" : "";
        value += sprintf.sprintf(
          Locale.getByKey(LocaleMap.LOOTS_MENU_FIND_CHANCE),
          ProcessManager.user.loots.story.getChanceToFind(openItem) + "%",
          Locale.getByKey(cardCategorye2.nameShort),
        );
      }
      this.addChild(this.helpButton.view);
      this.helpButton.setHintValue(value);
    } else {
      this.helpButton.view.visible = false;
    }
  }
  async refreshState() {
    this.unlockButton.view.visible = this.openButton.view.visible = false;
    this.unlockingDesc.visible = this.unlockingDifDesc.visible = false;
    switch (this.userLootItem.state) {
      case UserLootState.LOCKED:
        if (ProcessManager.user.loots.isUnlockPossible()) {
          this.unlockInfoBack.visible = false;
          this.unlockButtonTime.text = Locale.getTimeStr(
            this.structure.time,
            false,
            true,
            true,
            this.structure.time < 60,
          );
          this.unlockButtonTime.x = this.unlockButton.view.width / 2 - this.unlockButtonTime.textWidth - 80;
          this.unlockButton.view.visible = true;
        } else {
          this.unlockInfoBack.visible = true;
          this.unlockingDifDesc.visible = true;
        }
        this.box.setState(ChestState.POPUP);
        break;
      case UserLootState.UNLOCKING:
        this.unlockInfoBack.visible = true;
        this.unlockingDesc.visible = true;
        GlobalTimer.instance.addListener(TimerEvent.TICK, this.refreshTime, this);
        this.box.setState(ChestState.POPUP);
        break;
      case UserLootState.READY:
        this.unlockInfoBack.visible = false;
        this.openButton.view.visible = true;
        this.box.setState(ChestState.POPUP);
    }
    await this.refreshTime();
    this.updateMarketBlock();
  }
  async refreshTime() {
    if (this.userLootItem.state.isEquals(UserLootState.UNLOCKING)) {
      let value = this.structure.time - Math.ceil((GlobalTimer.sTime - this.userLootItem.time) / 1000);
      this.unlockingTime.text = Locale.getTimeStr(value, true, true, true, value < 60);
    } else {
      this.userLootItem.state.isEquals(UserLootState.LOCKED);
    }
  }
  updateMarketBlock() {
    this.adBtn.view.visible = false;
    if (this.userLootItem.state.isEquals(UserLootState.UNLOCKING)) {
      this.adBtn.view.visible = true;
      let value = this.userLootItem.time + this.userLootItem.box.time * 1000;
      if (GlobalTimer.sTime > value - Collections.loots.adSpeedUpTime) {
        this.adBtnField.text = Locale.getByKey(LocaleMap.LOOTS_MENU_AD_OPEN);
      } else {
        this.adBtnField.text = sprintf.sprintf(
          Locale.getByKey(LocaleMap.LOOTS_MENU_AD_TIME),
          Locale.getTimeStr(Math.floor(Collections.loots.adSpeedUpTime / 1000), false, false, true, false),
        );
      }
    }
  }
  async open() {
    await super.open();
    AdsManager.instance.addListener(AdsManager.REWARDED_AD_LOADED, this.updateMarketBlock, this);
    AdsManager.instance.addListener(AdsManager.REWARDED_AD_OPENED, this.updateMarketBlock, this);
    ProcessManager.user.addListener(UserEvent.LOOT_REFRESH_EVENT, this.refreshState, this);
    ProcessManager.user.addListener(UserEvent.LOOT_TIME_REFRESH_EVENT, this.refreshState, this);
    if (this.userLootItem.state.isEquals(UserLootState.LOCKED)) {
      if (this.structure.id == "tutorLoot1") {
        await TutorialManager.trigger(TutorialConf.TUTORIAL_2, TutorialConf.T2_4, {
          container: this,
          btn: this.unlockButton,
          box: this.data.box,
        });
      } else if (this.structure.id == "tutorLoot2") {
        await TutorialManager.trigger(TutorialConf.TUTORIAL_5, TutorialConf.T5_2, {
          container: this,
          btn: this.unlockButton,
          box: this.data.box,
        });
      }
    }
    this.box.play();
  }
  async makeBox() {
    this.box = new ChestBase(this.structure);
    this.box.scale.set(1.1);
    this.box.position.set(-380, 65);
    this.addChild(this.box);
    this.header.setTitle(this.structure.name);
  }
  async onUnlock() {
    this.userLootItem.unlock();
    if (this.structure.id == "tutorLoot1" || this.structure.id == "tutorLoot2") {
      await this.close();
    }
  }
  async onOpen() {
    this.userLootItem.open();
    await this.close();
  }
  onAdSpeedUp() {
    AdsManager.showRewarded(
      AdEventConfig.LOOT_SPEED,
      (e) => {
        if (e) {
          this.userLootItem.changeTime(this.userLootItem.time - Collections.loots.adSpeedUpTime);
          PopupsManager.add(MessagePopup, PopupMode.POPUP, {
            title: Locale.getByKey(LocaleMap.AD_REGISTER_TITLE),
            message: Locale.getByKey(LocaleMap.AD_REGISTER_LOOTSPEED),
          });
        }
      },
      {
        cell: this.userLootItem.id,
      },
    );
  }
  onShowKeeper() {
    ProcessManager.setMode(AppMode.MENU_SHOP).catch((error) => {
      Logger.warn(error);
    });
    this.close().catch();
  }
  async openComplete() {
    await super.openComplete();
    this.closeButton.addListener(UIComEvent.TAP, this.close, this);
    this.unlockButton.addListener(UIComEvent.TAP, this.onUnlock, this);
    this.openButton.addListener(UIComEvent.TAP, this.onOpen, this);
    this.adBtn.addListener(UIComEvent.TAP, this.onAdSpeedUp, this);
  }
  async clearCurrent() {
    delete this.structure;
    if (this.box) {
      this.removeChild(this.box);
      await this.box.destroy();
      delete this.box;
    }
  }
  async close() {
    await super.close();
    await this.clearCurrent();
    AdsManager.instance.removeListener(AdsManager.REWARDED_AD_LOADED, this.updateMarketBlock, this);
    AdsManager.instance.removeListener(AdsManager.REWARDED_AD_OPENED, this.updateMarketBlock, this);
    GlobalTimer.instance.removeListener(TimerEvent.TICK, this.refreshTime, this);
    ProcessManager.user.removeListener(UserEvent.LOOT_REFRESH_EVENT, this.refreshState, this);
    ProcessManager.user.removeListener(UserEvent.LOOT_TIME_REFRESH_EVENT, this.refreshState, this);
    this.closeButton.removeListener(UIComEvent.TAP, this.close, this);
    this.unlockButton.removeListener(UIComEvent.TAP, this.onUnlock, this);
    this.openButton.removeListener(UIComEvent.TAP, this.onOpen, this);
    this.adBtn.removeListener(UIComEvent.TAP, this.onAdSpeedUp, this);
  }
  closeComplete() {
    super.closeComplete();
  }
  static TUTORIAL_CHESTS = ["tutorLoot1", "tutorLoot2", "tutorLoot3"];
}
