import { ProcessManager } from "../../../../main/ProcessManager.js";
import { SoundManager, SoundMode } from "../../../../sound/SoundManager.js";
import { AppScene } from "../../../../main/scene/AppScene.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { ManagerInfoCard } from "./ManagerInfoCard.js";
import { ManagerInfoDetails } from "./details/ManagerInfoDetails.js";
import { AppMode } from "../../../../main/AppMode.js";
import { ManagerInfoShelter } from "./ManagerInfoShelter.js";
import { TextButton } from "../../../../com/valsap/ui/TextButton.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { Button } from "../../../../com/valsap/ui/Button.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { Collections } from "../../../../collections/Collections.js";
import { ResourceType } from "../../../../collections/reources/ResourceType.js";
import * as sprintf from "sprintf";
import { MathUtils } from "../../../../com/valsap/utils/MathUtils.js";
import { UIComEvent } from "../../../../com/valsap/ui/UIComEvent.js";
import { PopupTextAnimated } from "../../../assets/PopupTextAnimated.js";
import { TutorialManager } from "../../../../tutorial/TutorialManager.js";
import { TutorialConf } from "../../../../tutorial/TutorialConf.js";
import { GlobalEvent } from "../../../../main/GlobalEvent.js";
import { UserCards } from "../../../../collections/user/userCards/UserCards.js";
import { AdsManager } from "../../../../main/ads/AdsManager.js";
import { AdEventConfig } from "../../../../main/ads/AdEventConfig.js";
const Container = PIXI.Container;
const TweenLite = gsap.TweenLite;
const Point = PIXI.Point;
const BitmapText = PIXI.extras.BitmapText;
const Sprite = PIXI.Sprite;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
export class ManagerInfo extends Container {
  constructor(container, attachCallback, backCallback) {
    let nineSlicePlane;
    super();
    this.container = container;
    this.shelter = new ManagerInfoShelter(this.container, this.onBack.bind(this));
    this.attachCallback = attachCallback;
    this.backCallback = backCallback;
    this.details = [new ManagerInfoDetails(false), new ManagerInfoDetails(true)];
    nineSlicePlane = new NineSlicePlane(Texture.fromImage("redButton.png"), 10, 10, 10, 10);
    nineSlicePlane.width = 300;
    this.doneButton = new TextButton(nineSlicePlane);
    this.doneButton.attachSound("snd_clickBase");
    this.doneButton.label = Locale.getByKey(LocaleMap.CARD_INFO_DONE);
    nineSlicePlane = new NineSlicePlane(Texture.fromImage("greenButton.png"), 10, 10, 10, 10);
    nineSlicePlane.width = 300;
    this.attachButton = new TextButton(nineSlicePlane);
    this.attachButton.attachSound("snd_clickBase");
    this.attachButton.label = Locale.getByKey(LocaleMap.MANAGER_MENU_ACTIVE_ATTACH);
    nineSlicePlane = new NineSlicePlane(Texture.fromImage("blueButton.png"), 10, 10, 10, 10);
    nineSlicePlane.width = 300;
    this.findButton = new TextButton(nineSlicePlane);
    this.findButton.attachSound("snd_clickBase");
    this.findButton.label = Locale.getByKey(LocaleMap.FIND);
    this.upgradeButton = new Button(new Sprite(Texture.fromImage("managerMenuInfo_upgradeButton.png")));
    this.upgradeButton.attachSound("snd_clickBase");
    this.upgradeDescField = new BitmapText("", Fonts.CARD_INFO_MENU_UPGRADE_DESC);
    this.upgradeDescField.y = -64;
    this.upgradeDescField.anchor = 0.5;
    this.upgradeButton.view.addChild(this.upgradeDescField);
    this.upgradePrice = new BitmapText("", Fonts.CARD_INFO_MENU_UPGRADE_PRICE);
    this.upgradeButton.view.addChild(this.upgradePrice);
    this.upgradeExpField = new BitmapText("", Fonts.CARD_INFO_MENU_UPGRADE_EXP);
    this.upgradeExpField.anchor = 0.5;
    this.upgradeExpField.y = 56;
    this.upgradeButton.view.addChild(this.upgradeExpField);
    let resource = Collections.resources.getById(ResourceType.COINS);
    this.upgradePriceIcon = new Sprite(Texture.fromImage(resource.icon));
    this.upgradePriceIcon.anchor.set(0.5);
    this.upgradePriceIcon.width = 56;
    this.upgradePriceIcon.height = 56;
    this.upgradeButton.view.addChild(this.upgradePriceIcon);
    this.addChild(this.upgradeButton.view, this.findButton.view, this.attachButton.view, this.doneButton.view);
  }
  async init() {
    this.isInit = true;
  }
  async initInfo(e = true) {
    this.userCard = ProcessManager.user.cards.getById(this.structure.id);
    if (this.userCard) {
      UserCards.removeIsNewState(this.userCard);
      this.structure = this.userCard.structure;
    }
    await this.showCardData(this.structure, this.details[0], 1);
    let cardId = ProcessManager.user.decks.getActiveDeck().getCardIdByType(this.structure.cardType.key);
    if (cardId != this.structure.id && e) {
      let structure = ProcessManager.user.cards.getById(cardId).structure;
      await this.showCardData(structure, this.details[1], 2);
      if (e) {
        this.x = 0;
      }
    } else if (e) {
      this.x = 200;
    }
    this.showButtons();
  }
  async showCardData(container, detail, i) {
    await detail.init(container).catch((error) => Logger.warn(error));
    detail.show(i);
    this.addChild(detail);
  }
  showButtons() {
    this.attachButton.view.visible = this.findButton.view.visible = this.upgradeButton.view.visible = false;
    let list = [];
    if (this.userCard && this.userCard.structure.exp && this.userCard.exp >= this.userCard.structure.exp) {
      this.upgradePrice.text = MathUtils.nbrToStr(this.userCard.structure.price);
      let value2 = this.upgradePrice.textWidth + this.upgradePriceIcon.width + 10;
      this.upgradePriceIcon.position.set(-value2 / 2 + this.upgradePriceIcon.width / 2, -10);
      this.upgradePrice.position.set(this.upgradePriceIcon.x + this.upgradePriceIcon.width / 2 + 10, -45);
      list.push(this.upgradeButton.view);
      this.upgradeExpField.visible = true;
      this.upgradeExpField.text = sprintf.sprintf(Locale.getByKey(LocaleMap.UEXP), "+" + this.userCard.structure.uexp);
      this.upgradeDescField.text = sprintf.sprintf(
        Locale.getByKey(LocaleMap.CARD_INFO_UPGRADE_DESC),
        this.userCard.lvl + 1,
      );
    } else if (!this.userCard) {
      list.push(this.findButton.view);
    }
    let userCard = this.userCard && this.structure.unlockLevel <= ProcessManager.user.level;
    let activeDeck = ProcessManager.user.decks.getActiveDeck();
    if (userCard && activeDeck.getCardIdByType(this.userCard.structure.cardType.key) != this.userCard.structure.id) {
      list.push(this.attachButton.view);
    }
    list.push(this.doneButton.view);
    let a;
    let value = 190;
    for (let index = 0; index < list.length; index++) {
      a = list[index] != this.upgradeButton.view ? 100 : 170;
      list[index].position.set(ManagerInfoCard.POSITION.x, ManagerInfoCard.POSITION.y + value + a / 2);
      value += a + 15;
      list[index].visible = true;
    }
  }
  onAttach() {
    ProcessManager.setMode(AppMode.MENU_MANAGER).catch((error) => {
      Logger.warn(error);
    });
    this.attachCallback(this.target.structure);
  }
  onFind() {
    ProcessManager.setMode(AppMode.CAMPAIGN).catch((error) => Logger.warn("Error open campaign:", error));
  }
  onBack() {
    ProcessManager.setMode(AppMode.MENU_MANAGER)
      .then(() => this.backCallback())
      .catch((error) => {
        Logger.warn(error);
      });
  }
  async makeCard(structure = true) {
    await this.clearCard().catch((error) => {
      Logger.warn("Clear prev card error:", error);
    });
    this.card = new ManagerInfoCard();
    let t = AppScene.frontMenuContainer.toLocal(this.target.toGlobal(new Point()));
    await this.card.makeCard(this.structure, structure, t);
    this.addChild(this.card.container);
  }
  async onUpgrade() {
    if (!ProcessManager.user.resources.isEnough(ResourceType.COINS, this.userCard.structure.price, true)) {
      return;
    }
    SoundManager.playSound(["snd_cardUpgrade"], SoundMode.SOUND);
    new PopupTextAnimated(
      "+" + sprintf.sprintf(Locale.getByKey(LocaleMap.UEXP), this.userCard.structure.uexp),
      Fonts.ADD_EXP_POP,
      this.upgradeButton.view,
    );
    let level = ProcessManager.user.level;
    ProcessManager.user.cards.upgradeCard(this.userCard.structure);
    if (level == ProcessManager.user.level) {
      await this.initInfo(false).catch((error) => {
        Logger.warn("Show card info error:", error);
      });
      this.isCardUpgraded = true;
      this.card.showUpgrade();
      await new Promise((resolve) => {
        AdsManager.showInterstitial(AdEventConfig.UPGRADE_CARD, () => {
          resolve();
        });
      });
    }
  }
  changeCard(structure) {
    this.structure = structure;
    this.initInfo(false).catch((error) => {
      Logger.warn("Change card error:", error);
    });
  }
  async clearCard() {
    TweenLite.killTweensOf(this.scale);
    TweenLite.killTweensOf(this);
    if (this.card) {
      this.card.removeAllListeners();
      this.container.removeChild(this.card.container);
      this.card.destroy().catch((error) => {
        Logger.warn("Error destroy card info card:", error);
      });
      delete this.card;
    }
  }
  changeGameMode(e) {
    if (!e.equals(AppMode.MENU_MANAGER_INFO)) {
      this.backCallback();
    }
  }
  async show(target) {
    if (!this.isInit) {
      await this.init();
    }
    this.isCardUpgraded = false;
    this.shelter.show().catch();
    await ProcessManager.setMode(AppMode.MENU_MANAGER_INFO);
    this.target = target;
    ProcessManager.user.cards.getById(this.target.structure.id);
    this.structure = target.structure;
    this.target.visible = false;
    this.makeCard();
    let activeDeck = ProcessManager.user.decks.getActiveDeck();
    if (this.target.userCard) {
      activeDeck.isActive(this.target.structure);
    }
    this.container.addChild(this);
    SoundManager.playSound(["snd_cardSelect"], SoundMode.SOUND);
    await this.initInfo().catch((error) => Logger.warn("Error init card info:", error));
    this.doneButton.addListener(UIComEvent.TAP, this.onBack, this);
    this.upgradeButton.addListener(UIComEvent.TAP, this.onUpgrade, this);
    this.attachButton.addListener(UIComEvent.TAP, this.onAttach, this);
    this.findButton.addListener(UIComEvent.TAP, this.onFind, this);
    if (this.structure.exp && this.userCard && this.userCard.exp >= this.structure.exp) {
      if (this.structure.id == "hb_peasant" && this.userCard.lvl == 1) {
        await TutorialManager.trigger(TutorialConf.TUTORIAL_3, TutorialConf.T3_4, {
          btn: this.upgradeButton,
        });
      } else if (this.structure.id == "hb_archer" && this.userCard.lvl == 1) {
        await TutorialManager.trigger(TutorialConf.TUTORIAL_6, TutorialConf.T6_5, {
          btn: this.upgradeButton,
        });
      } else if (this.structure.id == "h_mine" && this.userCard.lvl == 1) {
        await TutorialManager.trigger(TutorialConf.TUTORIAL_7, TutorialConf.T7_4, {
          btn: this.upgradeButton,
        });
      } else if (this.structure.id == "ht_archer" && this.userCard.lvl == 1) {
        await TutorialManager.trigger(TutorialConf.TUTORIAL_9, TutorialConf.T9_4, {
          btn: this.upgradeButton,
        });
      }
    }
    ProcessManager.instance.addListener(GlobalEvent.CHANGE_MODE, this.changeGameMode, this);
  }
  async hide() {
    this.shelter.hide().catch();
    this.target.visible = true;
    this.container.removeChild(this);
    for (let detail of this.details) {
      detail.hide();
      this.removeChild(detail);
    }
    this.doneButton.removeListener(UIComEvent.TAP, this.onBack, this);
    this.attachButton.removeListener(UIComEvent.TAP, this.onAttach, this);
    this.upgradeButton.removeListener(UIComEvent.TAP, this.onUpgrade, this);
    this.findButton.removeListener(UIComEvent.TAP, this.onFind, this);
    ProcessManager.instance.removeListener(GlobalEvent.CHANGE_MODE, this.changeGameMode, this);
  }
  onResize() {
    this.shelter.onResize();
  }
  static SHOW_TIME = 0.2;
}
