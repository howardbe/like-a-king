import { TextButton } from "../../../../../../code/com/valsap/ui/TextButton.js";
import { CardInfoMenu } from "../../cardInfoMenu/CardInfoMenu.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { UIComEvent } from "../../../../../../code/com/valsap/ui/UIComEvent.js";
import { CardBase } from "../../../assets/card/CardBase.js";
import { Collections } from "../../../../collections/Collections.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { SoundManager, SoundMode } from "../../../../sound/SoundManager.js";
import { TutorialManager } from "../../../../tutorial/TutorialManager.js";
import { TutorialConf } from "../../../../tutorial/TutorialConf.js";
import { GlobalScene } from "../../../../main/scene/GlobalScene.js";
import { CardType } from "../../../../collections/world/cards/CardType.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
const Container = PIXI.Container;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
const Back = gsap.Back;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Point = PIXI.Point;
export class ManagerMenuOperationsCell extends Container {
  constructor(container, attachCallback) {
    super();
    this.container = container;
    this.attachCallback = attachCallback;
  }
  async init() {
    this.isInit = true;
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("greenButton.png"), 30, 30, 30, 30);
    nineSlicePlane.width = 210;
    nineSlicePlane.height = 78;
    this.attachButton = new TextButton(nineSlicePlane);
    this.attachButton.attachSound("snd_clickBase");
    this.attachButton.label = Locale.getByKey(LocaleMap.MANAGER_MENU_ACTIVE_ATTACH);
    this.attachButton.view.y = 53;
    this.addChild(this.attachButton.view);
    nineSlicePlane = new NineSlicePlane(Texture.fromImage("blueButton.png"), 30, 30, 30, 30);
    nineSlicePlane.width = 210;
    nineSlicePlane.height = 78;
    this.infoButton = new TextButton(nineSlicePlane);
    this.infoButton.attachSound("snd_clickBase");
    this.infoButton.view.y = 125;
    this.addChild(this.infoButton.view);
  }
  onInfo() {
    CardInfoMenu.show(this.target.structure.id);
  }
  onAttach() {
    this.attachCallback(this.target.structure);
  }
  async show(target) {
    if (!this.isInit) {
      await this.init();
    }
    this.target = target;
    let point = GlobalScene.frontMenuContainer.toLocal(this.target.toGlobal(new Point()));
    this.position.set(point.x, point.y);
    this.target.visible = false;
    await this.clearCurrentCard();
    let race = Collections.races.getById(this.target.structure.race);
    let cardFrontItem;
    if (target.isAvailable) {
      cardFrontItem = race.cardFront[this.target.structure.cardType.key];
    } else {
      cardFrontItem = this.target.structure.cardType.closedBack;
    }
    this.card = new CardBase(cardFrontItem);
    this.card.pivot.set(this.card.width / 2, this.card.height / 2);
    if (
      this.target.structure.cardType.equals(CardType.MELEE) ||
      this.target.structure.cardType.equals(CardType.RANGE)
    ) {
      let card3 = Collections.cards.getById(this.target.structure.unit, this.target.structure.level);
      this.card.createAnimation(card3.skin, card3.moveState[0].skn, 0.8).catch((error) => {
        Logger.warn(error);
      });
    } else {
      this.card.createIcon(this.target.structure.icon).catch((error2) => {
        Logger.warn(error2);
      });
    }
    this.card.createTypeIcon(this.target.structure.cardType.managerIcon).catch((error3) => {
      Logger.warn(error3);
    });
    this.addChildAt(this.card, 0);
    let card = ProcessManager.user.cards.getById(this.target.structure.id);
    let activeDeck = ProcessManager.user.decks.getActiveDeck();
    let card2 = card && activeDeck.isActive(this.target.structure);
    if (card2) {
      await this.card.createName(Fonts.CARD_NAME, CardBase.NAME_BACK[target.structure.cardType.key]).catch((error4) => {
        Logger.warn(error4);
      });
      this.card.setName(this.target.structure.name).catch((error5) => {
        Logger.warn(error5);
      });
      await this.card.createPrice().catch((error6) => {
        Logger.warn(error6);
      });
      this.card.setPrice(this.target.structure.buildPrice).catch((error7) => {
        Logger.warn(error7);
      });
    }
    if (card && card.exp >= target.structure.exp && target.isAvailable) {
      this.infoButton.label = Locale.getByKey(LocaleMap.CARD_UPGRADE);
    } else {
      this.infoButton.label = Locale.getByKey(LocaleMap.MANAGER_MENU_ACTIVE_INFO);
    }
    if (target.isAvailable && card && !card2) {
      this.attachButton.view.visible = true;
      this.attachButton.addListener(UIComEvent.TAP, this.onAttach, this);
    } else {
      this.attachButton.view.visible = false;
    }
    this.infoButton.addListener(UIComEvent.TAP, this.onInfo, this);
    this.container.addChild(this);
    SoundManager.playSound(["snd_cardSelect"], SoundMode.SOUND);
    this.scale.set(1.1);
    TweenLite.to(this.scale, ManagerMenuOperationsCell.SHOW_TIME, {
      ease: Back.easeOut.config(1.7),
      x: 1.35,
      y: 1.35,
    });
    if (card && card.exp >= target.structure.exp && target.isAvailable) {
      if (this.target.structure.id == "hb_peasant") {
        await TutorialManager.trigger(TutorialConf.TUTORIAL_3, TutorialConf.T3_3, {
          btn: this.infoButton,
          card: this,
        });
      } else if (this.target.structure.id == "hb_archer") {
        await TutorialManager.trigger(TutorialConf.TUTORIAL_6, TutorialConf.T6_4, {
          btn: this.infoButton,
          card: this,
        });
      } else if (this.target.structure.id == "h_mine") {
        await TutorialManager.trigger(TutorialConf.TUTORIAL_7, TutorialConf.T7_3, {
          btn: this.infoButton,
          card: this,
        });
      } else if (this.target.structure.id == "ht_archer") {
        await TutorialManager.trigger(TutorialConf.TUTORIAL_9, TutorialConf.T9_3, {
          btn: this.infoButton,
          card: this,
        });
      }
    }
  }
  async clearCurrentCard() {
    if (this.card) {
      this.removeChild(this.card);
      this.card.destroy().catch((error) => {
        Logger.warn(error);
      });
      delete this.card;
    }
    TweenLite.killTweensOf(this.scale);
  }
  async hide() {
    this.target.visible = true;
    this.container.removeChild(this);
    await this.clearCurrentCard();
    this.attachButton.removeListener(UIComEvent.TAP, this.onAttach, this);
    this.infoButton.removeListener(UIComEvent.TAP, this.onInfo, this);
  }
  static SHOW_TIME = 0.2;
}
