import { Popup } from "../../Popup.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { Button } from "../../../../com/valsap/ui/Button.js";
import { TextButton } from "../../../../../../code/com/valsap/ui/TextButton.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { UserLootState } from "../../../../../../code/collections/user/userLoots/UserLootState.js";
import { UIComEvent } from "../../../../../../code/com/valsap/ui/UIComEvent.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { GlobalTimer } from "../../../../main/time/GlobalTimer.js";
import { TimerEvent } from "../../../../../../code/main/time/TimerEvent.js";
import { UserEvent } from "../../../../collections/user/UserEvent.js";
import { Collections } from "../../../../collections/Collections.js";
import { ResourceType } from "../../../../collections/reources/ResourceType.js";
import { PopupsManager } from "../../PopupsManager.js";
import { MessagePopup } from "../MessagePopup.js";
import { PopupMode } from "../../../../../../code/gui/popups/PopupMode.js";
import { GameMode } from "../../../../main/GameMode.js";
import { ChestBase } from "../../../assets/chest/ChestBase.js";
import { ChestState } from "../../../assets/chest/ChestState.js";
import * as sprintf from "sprintf";
import { TutorialManager } from "../../../../tutorial/TutorialManager.js";
import { TutorialConf } from "../../../../tutorial/TutorialConf.js";
import { LootPane } from "../../../assets/loot/LootPane.js";
import { CardCategoryStructure } from "../../../../collections/world/cards/CardCategoryStructure.js";
import { PopupTitle } from "../../../../../../code/gui/popups/PopupTitle.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { ShopMenu } from "../../../menu/shopMenu/ShopMenu.js";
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
    nineSlicePlane.height = 620;
    nineSlicePlane.pivot.set(nineSlicePlane.width / 2, nineSlicePlane.height / 2 - 80);
    nineSlicePlane.cacheAsBitmap = true;
    this.addChild(nineSlicePlane);
    let bitmapText = new BitmapText(
      Locale.getByKey(LocaleMap.LOOTS_MENU_LOOTS_DESCRIPTION),
      Fonts.LOOTS_MENU_LOOT_DESC,
    );
    bitmapText.x = -200;
    bitmapText.y = -210;
    this.addChild(bitmapText);
    this.chanceField = new BitmapText("Шанс выпадения легендарной карты 5%", Fonts.LOOTS_POPUP_CHANCE);
    this.chanceField.anchor = 0.5;
    this.chanceField.y = 185;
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
    this.unlockInfoBack.position.set(-this.unlockInfoBack.width / 2, 241);
    this.addChild(this.unlockInfoBack);
    let nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("greenButton.png"), 25, 25, 25, 25);
    nineSlicePlane2.width = 300;
    nineSlicePlane2.height = 120;
    this.openButton = new TextButton(nineSlicePlane2, null, Fonts.LOOTS_POPUP_BTN);
    this.openButton.attachSound("snd_clickBase");
    this.openButton.label = Locale.getByKey(LocaleMap.LOOTS_MENU_UNLOCK);
    this.openButton.view.position.set(0, 300);
    this.addChild(this.openButton.view);
    nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("greenButton.png"), 25, 25, 25, 25);
    nineSlicePlane2.width = 470;
    nineSlicePlane2.height = 120;
    this.unlockButton = new Button(nineSlicePlane2);
    this.unlockButton.attachSound("snd_clickBase");
    this.unlockButton.view.position.set(0, 300);
    this.addChild(this.unlockButton.view);
    let sprite = new Sprite(Texture.fromImage("timeIcon.png"));
    sprite.scale.set(0.8);
    sprite.position.set(nineSlicePlane2.width / 2 - sprite.width, -sprite.height / 2 - 8);
    this.unlockButton.view.addChild(sprite);
    let bitmapText2 = new BitmapText(Locale.getByKey(LocaleMap.LOOTS_MENU_UNLOCK_BUTTON), Fonts.LOOTS_POPUP_BTN);
    bitmapText2.position.set(-nineSlicePlane2.width / 2 + 30, -bitmapText2.textHeight / 2 - 5);
    this.unlockButton.view.addChild(bitmapText2);
    this.unlockButtonTime = new BitmapText("", Fonts.LOOTS_POPUP_BTN);
    this.unlockButtonTime.y = -this.unlockButtonTime.textHeight / 2 - 5;
    this.unlockButton.view.addChild(this.unlockButtonTime);
    nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("blueButton.png"), 25, 25, 25, 25);
    nineSlicePlane2.width = 470;
    nineSlicePlane2.height = 120;
    this.expressOpenButton = new Button(nineSlicePlane2);
    this.expressOpenButton.attachSound("snd_clickBase");
    this.expressOpenButton.view.position.set(
      nineSlicePlane.width / 2 - this.expressOpenButton.view.width / 2 - 50,
      300,
    );
    this.addChild(this.expressOpenButton.view);
    let sprite2 = new Sprite(Texture.fromImage("resourceIcon2.png"));
    sprite2.position.set(nineSlicePlane2.width / 2 - sprite2.width - 20, -sprite2.height / 2 - 8);
    this.expressOpenButton.view.addChild(sprite2);
    bitmapText2 = new BitmapText(Locale.getByKey(LocaleMap.LOOTS_MENU_OPEN_BUTTON), Fonts.LOOTS_POPUP_BTN);
    bitmapText2.position.set(-nineSlicePlane2.width / 2 + 30, -bitmapText2.textHeight / 2 - 5);
    this.expressOpenButton.view.addChild(bitmapText2);
    this.expressOpenPrice = new BitmapText("", Fonts.LOOTS_POPUP_BTN);
    this.expressOpenPrice.anchor = 1;
    this.expressOpenPrice.position.set(
      this.expressOpenButton.view.width / 2 - 110,
      this.expressOpenPrice.textHeight / 2 - 5,
    );
    this.expressOpenButton.view.addChild(this.expressOpenPrice);
    this.unlockingDesc = new Container();
    this.addChild(this.unlockingDesc);
    sprite = new Sprite(Texture.fromImage("timeIcon.png"));
    sprite.scale.set(0.7);
    sprite.position.set(-nineSlicePlane.width / 2 + 60, 260);
    this.unlockingDesc.addChild(sprite);
    bitmapText2 = new BitmapText(Locale.getByKey(LocaleMap.LOOTS_MENU_OPENING_DESC), Fonts.LOOTS_MENU_OPENING_DESC);
    bitmapText2.position.set(sprite.x + sprite.width + 10, 250);
    this.unlockingDesc.addChild(bitmapText2);
    this.unlockingTime = new BitmapText("", Fonts.LOOTS_MENU_OPENING_TIME);
    this.unlockingTime.position.set(sprite.x + sprite.width + 10, 280);
    this.unlockingDesc.addChild(this.unlockingTime);
    this.unlockingDifDesc = new BitmapText(
      Locale.getByKey(LocaleMap.LOOTS_MENU_UNLOCKING_DIFFERENT),
      Fonts.LOOTS_MENU_UNLOCKING_DIFFERENT,
    );
    this.unlockingDifDesc.position.set(-nineSlicePlane.width / 2 + 70, 270);
    this.unlockingDifDesc.addChild(this.unlockingDifDesc);
    this.addChild(this.unlockingDifDesc);
  }
  async init(data) {
    await super.init(data);
    this.structure = data.structure;
    this.lootData = data.userLootItem;
    this.closeButton.view.visible =
      this.structure.id != "tutorLoot1" && this.structure.id != "tutorLoot2" && this.structure.id != "tutorLoot3";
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
    this.lootPane.container.position.set(160, -150);
    this.addChild(this.lootPane.container);
    await this.makeBox();
    await this.refreshState();
    let list = "";
    if (this.structure.loot.chance) {
      for (let chanceItem of this.structure.loot.chance) {
        list += list.length ? "|" : "";
        switch (chanceItem.category) {
          case CardCategoryStructure.USUAL:
            list += sprintf.sprintf(Locale.getByKey(LocaleMap.LOOT_CARD_CHANCE_USUAL), chanceItem.chance * 100 + "%");
            break;
          case CardCategoryStructure.UNUSUAL:
            list += sprintf.sprintf(Locale.getByKey(LocaleMap.LOOT_CARD_CHANCE_UNUSUAL), chanceItem.chance * 100 + "%");
            break;
          case CardCategoryStructure.EPIC:
            list += sprintf.sprintf(Locale.getByKey(LocaleMap.LOOT_CARD_CHANCE_EPIC), chanceItem.chance * 100 + "%");
            break;
          case CardCategoryStructure.LEGENDARY:
            list += sprintf.sprintf(
              Locale.getByKey(LocaleMap.LOOT_CARD_CHANCE_LEGENDARY),
              chanceItem.chance * 100 + "%",
            );
            break;
        }
      }
    }
    this.chanceField.text = list;
  }
  async refreshState() {
    this.expressOpenButton.view.visible = this.unlockButton.view.visible = this.openButton.view.visible = false;
    this.unlockingDesc.visible = this.unlockingDifDesc.visible = false;
    switch (this.lootData.state) {
      case UserLootState.LOCKED:
        let isUnlockPossible = ProcessManager.user.loots.isUnlockPossible();
        if (isUnlockPossible) {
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
          this.expressOpenButton.view.visible = true;
        }
        this.box.setState(ChestState.POPUP);
        break;
      case UserLootState.UNLOCKING:
        this.unlockInfoBack.visible = true;
        this.expressOpenButton.view.visible = true;
        this.unlockingDesc.visible = true;
        this.updateExpress();
        GlobalTimer.instance.addListener(TimerEvent.TICK, this.refreshTime, this);
        this.box.setState(ChestState.POPUP);
        break;
      case UserLootState.READY:
        this.unlockInfoBack.visible = false;
        this.openButton.view.visible = true;
        this.box.setState(ChestState.POPUP);
        break;
    }
    await this.refreshTime();
  }
  async refreshTime() {
    if (this.lootData.state.isEquals(UserLootState.UNLOCKING)) {
      let value = this.structure.time - Math.ceil((GlobalTimer.sTime - this.lootData.time) / 1000);
      this.unlockingTime.text = Locale.getTimeStr(value, true, true, true, value < 60);
      this.updateExpress(value / 60 / 60);
    } else if (this.lootData.state.isEquals(UserLootState.LOCKED)) {
      let isUnlockPossible = ProcessManager.user.loots.isUnlockPossible();
      if (!isUnlockPossible) {
        this.updateExpress();
      }
    }
  }
  updateExpress(unnamed = 0) {
    let expressOpenPricePerHour = Collections.loots.expressOpenPricePerHour;
    for (let expressOpenPricePerHourItem of expressOpenPricePerHour) {
      if (expressOpenPricePerHourItem.id == ResourceType.RUBY) {
        this.expressOpenPrice.text = Math.ceil(
          expressOpenPricePerHourItem.count * (unnamed ? Math.ceil(unnamed) : this.structure.time / 60 / 60),
        ).toString();
        break;
      }
    }
  }
  async open() {
    await super.open();
    ProcessManager.user.addListener(UserEvent.LOOT_REFRESH_EVENT, this.refreshState, this);
    if (this.lootData.state.isEquals(UserLootState.LOCKED)) {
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
      } else if (this.structure.id == "tutorLoot3") {
      }
    }
  }
  async makeBox() {
    this.box = new ChestBase(this.structure);
    this.box.setState(ChestState.POPUP);
    this.box.scale.set(1.1);
    this.box.position.set(-380, 130);
    this.addChild(this.box);
    this.header.setTitle(this.structure.name);
    if (this.structure.league > 1) {
      let league = Collections.leagues.getById(this.structure.league);
      this.leagueIcon = new Sprite(Texture.fromImage(league.icon));
      this.leagueIcon.scale.set(0.6);
      this.leagueIcon.position.set(-320, 20);
      this.addChild(this.leagueIcon);
    }
  }
  async onUnlock() {
    this.lootData.unlock();
    await this.close();
  }
  async onOpen() {
    this.lootData.open();
    await this.close();
  }
  async onExpressOpen() {
    let unnamed;
    if (this.lootData.state.isEquals(UserLootState.UNLOCKING)) {
      unnamed = Math.ceil((this.structure.time - (GlobalTimer.sTime - this.lootData.time) / 1000) / 60 / 60);
    } else {
      unnamed = this.structure.time / 60 / 60;
    }
    for (let expressOpenPricePerHourItem of Collections.loots.expressOpenPricePerHour) {
      if (expressOpenPricePerHourItem.id == ResourceType.RUBY) {
        if (
          !ProcessManager.user.resources.isEnough(
            expressOpenPricePerHourItem.id,
            unnamed * expressOpenPricePerHourItem.count,
          )
        ) {
          let resource = Collections.resources.getById(expressOpenPricePerHourItem.id);
          await this.close();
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
          return;
        }
      }
    }
    for (let expressOpenPricePerHourItem2 of Collections.loots.expressOpenPricePerHour) {
      if (expressOpenPricePerHourItem2.id == ResourceType.RUBY) {
        ProcessManager.user.resources.spend(
          expressOpenPricePerHourItem2.id,
          unnamed * expressOpenPricePerHourItem2.count,
        );
      }
    }
    this.lootData.open(true);
    await this.close();
  }
  async openComplete() {
    await super.openComplete();
    this.closeButton.addListener(UIComEvent.TAP, this.close, this);
    this.unlockButton.addListener(UIComEvent.TAP, this.onUnlock, this);
    this.expressOpenButton.addListener(UIComEvent.TAP, this.onExpressOpen, this);
    this.openButton.addListener(UIComEvent.TAP, this.onOpen, this);
  }
  async clearCurrent() {
    delete this.structure;
    if (this.box) {
      this.removeChild(this.box);
      await this.box.destroy();
      delete this.box;
      if (this.leagueIcon) {
        this.removeChild(this.leagueIcon);
        this.leagueIcon.destroy();
        delete this.leagueIcon;
      }
    }
  }
  async close() {
    await super.close();
    await this.clearCurrent();
    GlobalTimer.instance.removeListener(TimerEvent.TICK, this.refreshTime, this);
    ProcessManager.user.removeListener(UserEvent.LOOT_REFRESH_EVENT, this.refreshState, this);
    this.closeButton.removeListener(UIComEvent.TAP, this.close, this);
    this.unlockButton.removeListener(UIComEvent.TAP, this.onUnlock, this);
    this.expressOpenButton.removeListener(UIComEvent.TAP, this.onExpressOpen, this);
    this.openButton.removeListener(UIComEvent.TAP, this.onOpen, this);
  }
}
