import { BaseMenu } from "../BaseMenu.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { TextButton } from "../../../../../code/com/valsap/ui/TextButton.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { GameMode } from "../../../main/GameMode.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
import { CardInfoMenuParamItem } from "./CardInfoMenuParamItem.js";
import { CardType } from "../../../collections/world/cards/CardType.js";
import { CardInfoMenuParamType } from "./CardInfoMenuParamType.js";
import { CardInfoMenuUnitBlock } from "./unitBlock/CardInfoMenuUnitBlock.js";
import { Collections } from "../../../collections/Collections.js";
import { CardBase } from "../../assets/card/CardBase.js";
import { CardExpComp } from "../../assets/card/CardExpComp.js";
import { Button } from "../../../com/valsap/ui/Button.js";
import { ResourceType } from "../../../collections/reources/ResourceType.js";
import { MathUtils } from "../../../com/valsap/utils/MathUtils.js";
import { PopupMode } from "../../../../../code/gui/popups/PopupMode.js";
import { MessagePopup } from "../../popups/templates/MessagePopup.js";
import { PopupsManager } from "../../popups/PopupsManager.js";
import { ActionMode } from "../../../connect/ActionMode.js";
import { UserDeckItem } from "../../../collections/user/userDecks/UserDeckItem.js";
import { CardAttackType } from "../../../../../code/collections/world/cards/CardAttackType.js";
import * as sprintf from "sprintf";
import { MainConnection } from "../../../connect/MainConnection.js";
import { TutorialManager } from "../../../tutorial/TutorialManager.js";
import { TutorialConf } from "../../../tutorial/TutorialConf.js";
import { SoundManager, SoundMode } from "../../../sound/SoundManager.js";
import { PopupTextAnimated } from "../../assets/PopupTextAnimated.js";
import { Ability } from "../../../game/manage/special/Ability.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { CardInfoMenuParamValue } from "./CardInfoMenuParamValue.js";
import { ShopMenu } from "../shopMenu/ShopMenu.js";
const BitmapText = PIXI.extras.BitmapText;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const Container = PIXI.Container;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const TweenLite = gsap.TweenLite;
const Bounce = gsap.Bounce;
export class CardInfoMenu extends BaseMenu {
  async init() {
    await super.init();
    let container = new Container();
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("cardInfoMenuTitle.png"), 48, 20, 48, 20);
    nineSlicePlane.width = 580;
    nineSlicePlane.pivot.set(nineSlicePlane.width / 2, nineSlicePlane.height / 2);
    nineSlicePlane.position.set(0, -390);
    container.addChild(nineSlicePlane);
    nineSlicePlane = new NineSlicePlane(Texture.fromImage("popupTextBackGray.png"), 19, 19, 19, 19);
    nineSlicePlane.width = 1305;
    nineSlicePlane.height = 190;
    nineSlicePlane.pivot.set(nineSlicePlane.width / 2, nineSlicePlane.height / 2);
    nineSlicePlane.position.set(0, 120);
    container.addChild(nineSlicePlane);
    container.cacheAsBitmap = true;
    container.interactiveChildren = false;
    this.container.addChild(container);
    this.titleField = new BitmapText("", Fonts.ITEM_INFO_TITLE);
    this.titleField.position.set(0, -400);
    this.titleField.anchor = 0.5;
    this.container.addChild(this.titleField);
    this.categoryBacks = new Container();
    this.categoryBacks.y = -428;
    this.container.addChild(this.categoryBacks);
    this.typeField = new BitmapText("", Fonts.ITEM_INFO_SPECIFIC_VALUE);
    this.categoryField = new BitmapText("", Fonts.ITEM_INFO_SPECIFIC_VALUE);
    this.typeField.anchor = this.categoryField.anchor = 0.5;
    this.typeField.y = this.categoryField.y = this.titleField.y + 5;
    this.typeField.x = -470;
    this.categoryField.x = 470;
    this.container.addChild(this.categoryField, this.typeField);
    this.descriptionField = new BitmapText("", Fonts.ITEM_INFO_DESCRIPTION);
    this.descriptionField.maxWidth = 1270;
    this.descriptionField.anchor = 0.5;
    this.container.addChild(this.descriptionField);
    this.abilities = [];
    this.doneButton = new TextButton(new Sprite(Texture.fromImage("redButton.png")));
    this.doneButton.attachSound("snd_clickBase");
    this.doneButton.label = Locale.getByKey(LocaleMap.CARD_INFO_DONE);
    this.container.addChild(this.doneButton.view);
    this.attachButton = new TextButton(new Sprite(Texture.fromImage("greenButton.png")));
    this.attachButton.attachSound("snd_clickBase");
    this.attachButton.label = Locale.getByKey(LocaleMap.MANAGER_MENU_ACTIVE_ATTACH);
    this.attachButton.view.position.set(140, 240);
    this.container.addChild(this.attachButton.view);
    this.upgradeButtonBack = new NineSlicePlane(Texture.fromImage("blueButton.png"), 25, 20, 25, 20);
    this.upgradeButton = new Button(new Container());
    this.upgradeButton.view.addChild(this.upgradeButtonBack);
    this.upgradeButton.attachSound("snd_clickBase");
    this.container.addChild(this.upgradeButton.view);
    this.upgradePrice = new BitmapText("", Fonts.CARD_INFO_MENU_UPGRADE);
    this.upgradeButton.view.addChild(this.upgradePrice);
    this.upgradeExpField = new BitmapText("", Fonts.CARD_INFO_MENU_UEXP);
    this.container.addChild(this.upgradeExpField);
    let resource = Collections.resources.getById(ResourceType.COINS);
    this.upgradePriceIcon = new Sprite(Texture.fromImage(resource.icon));
    this.upgradePriceIcon.anchor.set(0.5);
    this.upgradePriceIcon.width = 60;
    this.upgradePriceIcon.height = 60;
    this.upgradeButton.view.addChild(this.upgradePriceIcon);
    this.unitBlock = new CardInfoMenuUnitBlock();
    this.unitBlock.position.set(150, -340);
    this.container.addChild(this.unitBlock);
  }
  async showInfo(data = true) {
    await this.clearInfo();
    this.userCardItem = ProcessManager.user.cards.getById(this.id);
    this.structure = Collections.cards.getById(this.id, this.userCardItem ? this.userCardItem.lvl : 1);
    let sprite;
    sprite = new Sprite(Texture.fromImage("cardInfoMenuCategoryBack_" + this.structure.category.id + ".png"));
    sprite.x = -470 - sprite.width / 2;
    this.categoryBacks.addChild(sprite);
    sprite = new Sprite(Texture.fromImage("cardInfoMenuCategoryBack_" + this.structure.category.id + ".png"));
    sprite.x = 470 - sprite.width / 2;
    this.categoryBacks.addChild(sprite);
    this.typeField.text = Locale.getByKey(this.structure.cardType.name);
    this.categoryField.text = Locale.getByKey(this.structure.category.nameShort);
    this.titleField.text =
      this.structure.name + " " + sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_LEVEL_SHORT), this.structure.level);
    this.descriptionField.text = this.structure.description;
    await this.showSpecials(this.structure);
    let userCardItem = this.userCardItem && this.structure.unlockLevel <= ProcessManager.user.level;
    this.attachButton.view.visible = this.upgradeButton.view.visible = false;
    this.upgradeExpField.visible = false;
    let list = [this.doneButton];
    if (this.structure.exp && this.userCardItem && this.userCardItem.exp >= this.structure.exp) {
      this.upgradePrice.text = sprintf.sprintf(
        Locale.getByKey(LocaleMap.CARD_INFO_UPGRADE),
        MathUtils.nbrToStr(this.structure.price),
      );
      let value3 = this.upgradePrice.textWidth + this.upgradePriceIcon.width + 10;
      this.upgradePrice.position.set(-value3 / 2, -this.upgradePrice.textHeight / 2 - 5);
      this.upgradePriceIcon.position.set(value3 / 2 - this.upgradePriceIcon.width / 2, -5);
      this.upgradeButtonBack.width = value3 + 60;
      this.upgradeButtonBack.pivot.set(this.upgradeButtonBack.width / 2, this.upgradeButtonBack.height / 2);
      let activeDeck = ProcessManager.user.decks.getActiveDeck();
      if (userCardItem && activeDeck.getCardIdByType(this.structure.cardType.key) != this.structure.id) {
        list.push(this.attachButton);
      }
      list.push(this.upgradeButton);
      this.upgradeExpField.visible = true;
      this.upgradeExpField.text = sprintf.sprintf(Locale.getByKey(LocaleMap.UEXP), "+" + this.structure.uexp);
    } else {
      let activeDeck2 = ProcessManager.user.decks.getActiveDeck();
      if (userCardItem && activeDeck2.getCardIdByType(this.structure.cardType.key) != this.structure.id) {
        list.push(this.attachButton);
      }
    }
    let value = 0;
    for (let index = 0; index < list.length; index++) {
      value += list[index].view.width + (index < list.length - 1 ? 20 : 0);
    }
    let value2 = 0;
    for (let unnamed of list) {
      unnamed.view.visible = true;
      unnamed.view.position.set(value2 - value / 2 + unnamed.view.width / 2, 260);
      value2 += unnamed.view.width + 20;
    }
    if (this.upgradeExpField.visible) {
      this.upgradeExpField.position.set(
        this.upgradeButton.view.x + this.upgradeButton.view.width / 2 + 20,
        this.upgradeButton.view.y - this.upgradeExpField.textHeight / 2,
      );
    }
    if (this.userCardItem && this.userCardItem.isNew) {
      UserDeckItem.removeIsNewState(this.userCardItem);
    }
    switch (this.structure.cardType) {
      case CardType.MINE:
        await this.showParam(CardInfoMenuParamType.HP, "cardInfoMenu_paramBack1.png");
        await this.showParam(CardInfoMenuParamType.PRICE, "cardInfoMenu_paramBack2.png");
        await this.showParam(CardInfoMenuParamType.BUILD_TIME, "cardInfoMenu_paramBack1.png");
        await this.showParam(CardInfoMenuParamType.MINE, "cardInfoMenu_paramBack2.png");
        break;
      case CardType.RANGE:
      case CardType.MELEE:
        await this.showParam(CardInfoMenuParamType.HP, "cardInfoMenu_paramBack1.png");
        await this.showParam(CardInfoMenuParamType.PRICE, "cardInfoMenu_paramBack2.png");
        await this.showParam(CardInfoMenuParamType.BUILD_TIME, "cardInfoMenu_paramBack1.png");
        await this.showParam(CardInfoMenuParamType.RESPAWN_TIME, "cardInfoMenu_paramBack2.png");
        await this.unitBlock.init(Collections.cards.getById(this.structure.unit, this.structure.level));
        await this.showSpecials(this.unitBlock.structure);
        break;
      case CardType.TOWER:
        await this.showParam(CardInfoMenuParamType.HP, "cardInfoMenu_paramBack1.png");
        await this.showParam(CardInfoMenuParamType.PRICE, "cardInfoMenu_paramBack2.png");
        await this.showParam(CardInfoMenuParamType.BUILD_TIME, "cardInfoMenu_paramBack1.png");
        await this.showParam(CardInfoMenuParamType.RANGE, "cardInfoMenu_paramBack2.png");
        await this.showParam(CardInfoMenuParamType.DAMAGE_TO_BUILDINGS, "cardInfoMenu_paramBack1.png");
        await this.showParam(CardInfoMenuParamType.DAMAGE_TO_UNITS, "cardInfoMenu_paramBack2.png");
        await this.showParam(CardInfoMenuParamType.RELOAD, "cardInfoMenu_paramBack1.png");
        if (this.structure.attackType.equals(CardAttackType.RANGE)) {
          await this.showParam(CardInfoMenuParamType.BULLET, "cardInfoMenu_paramBack2.png");
        }
        break;
    }
    let race = Collections.races.getById(this.structure.race);
    this.card = new CardBase(race.cardFront[this.structure.cardType.key]);
    await this.card.createIcon(this.structure.icon);
    this.container.addChild(this.card);
    this.cardExp = new CardExpComp(1, 0.5);
    await this.cardExp.createShortLevel(this.structure);
    await this.card.addExternalComp(this.cardExp);
    await this.cardExp.setExp(this.userCardItem ? this.userCardItem.exp : 0, this.structure.exp);
    await this.cardExp.setLevel(this.userCardItem ? this.userCardItem.lvl : 1);
    if (!data) {
      this.card.scale.set(1.3);
      this.card.position.set(-670, -350);
    } else {
      this.card.scale.set(1.5, 1.5);
      this.card.position.set(-700, -450);
      TweenLite.to(this.card, 0.7, {
        x: -670,
        y: -350,
        ease: Bounce.easeOut,
      });
      TweenLite.to(this.card.scale, 0.7, {
        x: 1.3,
        y: 1.3,
        ease: Bounce.easeOut,
      });
    }
    this.container.addChild(this.card);
  }
  async showSpecials(structure) {
    if (structure.special) {
      let card = Collections.cards.getById(structure.id, this.structure.level + 1);
      let cardInfoMenuParamValue;
      async function callback(unnamed2, unnamed3, unnamed4) {
        await cardInfoMenuParamValue.addField(unnamed2, Fonts.ITEM_INFO_SPECIAL);
        if (unnamed3) {
          await cardInfoMenuParamValue.makeDif(unnamed3 + "", unnamed4);
        }
      }
      for (let specialItem of structure.special) {
        cardInfoMenuParamValue = new CardInfoMenuParamValue();
        this.abilities.push(cardInfoMenuParamValue);
        let specialItem22;
        if (card) {
          for (let specialItem2 of card.special) {
            if (specialItem2.t == specialItem.t) {
              specialItem22 = specialItem2;
              break;
            }
          }
        }
        switch (specialItem.t) {
          case Ability.SPLASH.id:
            await callback(
              sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_SKILL_SPLASH), specialItem.dist),
              specialItem22 && specialItem22.dist != specialItem.dist ? specialItem22.dist : null,
              specialItem22 ? specialItem.dist < specialItem22.dist : false,
            );
            break;
          case Ability.CRITICAL.id:
            await callback(
              sprintf.sprintf(
                Locale.getByKey(LocaleMap.CARD_SKILL_CRIT),
                Math.floor(specialItem.ch * 100) + "%",
                specialItem.val,
              ),
              specialItem22 && specialItem22.ch != specialItem.ch ? Math.floor(specialItem22.ch * 100) + "%" : null,
              specialItem22 ? specialItem.ch < specialItem22.ch : false,
            );
            break;
          case Ability.RETURN.id:
            await callback(
              sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_SKILL_RETURN), Math.floor(specialItem.val * 100) + "%"),
              specialItem22 && specialItem22.val != specialItem.val ? Math.floor(specialItem22.val * 100) + "%" : null,
              specialItem22 ? specialItem.val < specialItem22.val : false,
            );
            break;
          case Ability.MARADEUR.id:
            await callback(
              sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_SKILL_MARADEUR), specialItem.val),
              specialItem22 && specialItem22.val != specialItem.val ? specialItem22.val : null,
              specialItem22 ? specialItem.val < specialItem22.val : false,
            );
            break;
          case Ability.MOVEDEF.id:
            await callback(
              sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_SKILL_MOVE_DEF), Math.floor(specialItem.val * 100) + "%"),
              specialItem22 && specialItem22.val != specialItem.val ? Math.floor(specialItem22.val * 100) + "%" : null,
              specialItem22 ? specialItem.val < specialItem22.val : false,
            );
            break;
          case Ability.ALLYDEF.id:
            await callback(
              sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_SKILL_ALLY_DEF), Math.floor(specialItem.val * 100) + "%"),
              specialItem22 && specialItem22.val != specialItem.val ? Math.floor(specialItem22.val * 100) + "%" : null,
              specialItem22 ? specialItem.val < specialItem22.val : false,
            );
            break;
          case Ability.ENEMYDEF.id:
            await callback(
              sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_SKILL_ENEMY_DEF), Math.floor(specialItem.val * 100) + "%"),
              specialItem22 && specialItem22.val != specialItem.val ? Math.floor(specialItem22.val * 100) + "%" : null,
              specialItem22 ? specialItem.val < specialItem22.val : false,
            );
            break;
          case Ability.BERSERK.id:
            await callback(
              sprintf.sprintf(
                Locale.getByKey(LocaleMap.CARD_SKILL_BERSERK),
                specialItem.val,
                Math.floor(specialItem.hp * 100) + "%",
              ),
              specialItem22 && specialItem22.val != specialItem.val ? specialItem22.val : null,
              specialItem22 ? specialItem.val < specialItem22.val : false,
            );
            break;
          case Ability.MISS.id:
            await callback(
              sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_SKILL_MISS), Math.floor(specialItem.ch * 100) + "%"),
              specialItem22 && specialItem22.ch != specialItem.ch ? Math.floor(specialItem22.ch * 100) + "%" : null,
              specialItem22 ? specialItem.ch < specialItem22.ch : false,
            );
            break;
          case Ability.DEATH_SPLASH.id:
            await callback(
              sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_SKILL_DEATH_SPLASH), specialItem.damage),
              specialItem22 && specialItem22.damage != specialItem.damage ? specialItem22.damage : null,
              specialItem22 ? specialItem.damage < specialItem22.damage : false,
            );
            break;
          case Ability.MINE_DECOR.id:
            await callback(
              sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_SKILL_MINE_DECOR), specialItem.val),
              specialItem22 && specialItem22.val != specialItem.val ? specialItem22.val : null,
              specialItem22 ? specialItem.val < specialItem22.val : false,
            );
            break;
          case Ability.MINE_DESTROYER.id:
            await callback(
              sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_SKILL_MINE_DESTROY), specialItem.val),
              specialItem22 && specialItem22.val != specialItem.val ? specialItem22.val : null,
              specialItem22 ? specialItem.val < specialItem22.val : false,
            );
            break;
          default:
            Logger.warn("SPECIAL EMPTY:", specialItem.t);
            break;
        }
      }
      let unnamed = 50;
      for (let index = 0; index < this.abilities.length; index++) {
        cardInfoMenuParamValue = this.abilities[index];
        cardInfoMenuParamValue.position.set(-cardInfoMenuParamValue.width / 2, unnamed);
        unnamed += cardInfoMenuParamValue.height;
        this.container.addChild(cardInfoMenuParamValue);
      }
      this.descriptionField.y = unnamed + 30;
    } else {
      this.descriptionField.y = 105;
    }
  }
  async showParam(unnamed, unnamed2) {
    let cardInfoMenuParamItem = new CardInfoMenuParamItem();
    await cardInfoMenuParamItem.init(unnamed, this.structure, unnamed2);
    let unnamed3 = Math.floor(this.paramItems.length / CardInfoMenu.PARAMS_GRID_HEIGHT);
    let value = this.paramItems.length - unnamed3 * CardInfoMenu.PARAMS_GRID_HEIGHT;
    cardInfoMenuParamItem.x =
      -380 + unnamed3 * CardInfoMenuParamItem.SIZES.x + unnamed3 * CardInfoMenuParamItem.SHIFTS.x;
    cardInfoMenuParamItem.y = -320 + value * CardInfoMenuParamItem.SIZES.y + value * CardInfoMenuParamItem.SHIFTS.y;
    this.paramItems.push(cardInfoMenuParamItem);
    this.container.addChild(cardInfoMenuParamItem);
  }
  async clearInfo() {
    if (this.card) {
      TweenLite.killTweensOf(this.card);
      TweenLite.killTweensOf(this.card.scale);
      await this.card.destroy();
      this.container.removeChild(this.card);
      delete this.card;
      this.categoryBacks.removeChildren();
    }
    this.unitBlock.clear();
    if (this.paramItems) {
      for (let paramItem of this.paramItems) {
        paramItem.destroy();
        this.container.removeChild(paramItem);
      }
    }
    this.paramItems = [];
    for (let lastIndex = this.abilities.length - 1; lastIndex >= 0; lastIndex--) {
      this.container.removeChild(this.abilities[lastIndex]);
    }
    this.abilities = [];
  }
  async onAttach() {
    ProcessManager.user.decks.getActiveDeck().activateCard(this.structure);
    await this.showInfo().catch((error) => {
      Logger.warn("Show card info error:", error);
    });
  }
  async onUpgrade() {
    if (!ProcessManager.user.resources.isEnough(ResourceType.COINS, this.structure.price)) {
      let resource = Collections.resources.getById(ResourceType.COINS);
      PopupsManager.addPopup(MessagePopup, PopupMode.POPUP, {
        title: Locale.getByKey(LocaleMap.WARNING),
        message: sprintf.sprintf(Locale.getByKey(LocaleMap.NOT_ENOUGH_RESOURCES), resource.names[0]),
        button: Locale.getByKey(LocaleMap.NOT_ENOUGH_RESOURCES_BUTTON),
        onConfirm: () => {
          ShopMenu.setFocus(ResourceType.COINS);
          ProcessManager.setMode(GameMode.MENU_SHOP).catch((error) => {
            Logger.warn(error);
          });
        },
      });
      return;
    }
    SoundManager.playSound(["snd_cardUpgrade"], SoundMode.SOUND);
    new PopupTextAnimated(
      "+" + sprintf.sprintf(Locale.getByKey(LocaleMap.ADD_EXP_POP), this.structure.uexp),
      Fonts.ADD_EXP_POP,
      this.upgradeButton.view,
    );
    let level = ProcessManager.user.level;
    let unnamed = ProcessManager.user.cards.upgradeCard(this.structure);
    MainConnection.instance.send(ActionMode.UPGRADE_CARD, {
      id: this.structure.id,
    });
    if (level != ProcessManager.user.level) {
      return;
    }
    this.structure = Collections.cards.getById(unnamed.id, unnamed.lvl);
    await this.showInfo(false).catch((error2) => {
      Logger.warn("Show card info error:", error2);
    });
    this.card.showAnim("upgrade").catch((error3) => {
      Logger.warn("Select card error:", error3);
    });
  }
  static show(id) {
    ProcessManager.instance.appMenu.cardInfoMenu.id = id;
    ProcessManager.setMode(GameMode.MENU_CARD_INFO).catch((error) => {
      Logger.warn(error);
    });
  }
  static onBack() {
    ProcessManager.setMode(GameMode.MENU_MANAGER).catch((error) => {
      Logger.warn(error);
    });
  }
  async show() {
    await super.show();
    await this.showInfo().catch((error) => {
      Logger.warn("Show card info error:", error);
    });
    this.doneButton.addListener(UIComEvent.TAP, CardInfoMenu.onBack, this);
    this.upgradeButton.addListener(UIComEvent.TAP, this.onUpgrade, this);
    this.attachButton.addListener(UIComEvent.TAP, this.onAttach, this);
    if (this.structure.exp && this.userCardItem && this.userCardItem.exp >= this.structure.exp) {
      if (this.structure.id == "hb_peasant" && this.userCardItem.lvl == 1) {
        await TutorialManager.trigger(TutorialConf.TUTORIAL_3, TutorialConf.T3_4, {
          btn: this.upgradeButton,
        });
      } else if (this.structure.id == "hb_archer" && this.userCardItem.lvl == 1) {
        await TutorialManager.trigger(TutorialConf.TUTORIAL_6, TutorialConf.T6_5, {
          btn: this.upgradeButton,
        });
      } else if (this.structure.id == "h_mine" && this.userCardItem.lvl == 1) {
        await TutorialManager.trigger(TutorialConf.TUTORIAL_7, TutorialConf.T7_4, {
          btn: this.upgradeButton,
        });
      } else if (this.structure.id == "ht_archer" && this.userCardItem.lvl == 1) {
        await TutorialManager.trigger(TutorialConf.TUTORIAL_9, TutorialConf.T9_4, {
          btn: this.upgradeButton,
        });
      }
    }
  }
  async hide() {
    await super.hide();
    this.clearInfo().catch((error) => {
      Logger.warn("Clear card info error:", error);
    });
    this.doneButton.removeListener(UIComEvent.TAP, CardInfoMenu.onBack, this);
    this.upgradeButton.removeListener(UIComEvent.TAP, this.onUpgrade, this);
    this.attachButton.removeListener(UIComEvent.TAP, this.onAttach, this);
  }
  static PARAMS_GRID_HEIGHT = 4;
}
