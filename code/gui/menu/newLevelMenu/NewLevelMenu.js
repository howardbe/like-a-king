import { BaseMenu } from "../BaseMenu.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { AppScene } from "../../../main/scene/AppScene.js";
import { AppMenu } from "../AppMenu.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { Collections } from "../../../collections/Collections.js";
import { NewLevelMenuCard } from "./NewLevelMenuCard.js";
import { NewLevelMenuParam } from "./NewLevelMenuParam.js";
import { NewLevelMenuParamType } from "./NewLevelMenuParamType.js";
import * as sprintf from "sprintf";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { TilingBackground } from "../../assets/backgrounds/TilingBackground.js";
import { TextUtility } from "../../../collections/assets/TextUtility.js";
import { GameCardBase } from "../../assets/card/GameCardBase.js";
import { CardType } from "../../../collections/world/cards/CardType.js";
import { AdsManager } from "../../../main/ads/AdsManager.js";
import { AdEventConfig } from "../../../main/ads/AdEventConfig.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
export class NewLevelMenu extends BaseMenu {
  async init() {
    await super.init();
    this.back = new TilingBackground();
    await this.back.init(TilingBackground.BLUE);
    this.container.addChild(this.back);
    let sprite = new Sprite(Texture.fromImage("lightAsset.png"));
    sprite.tint = TilingBackground.BLUE.color;
    sprite.width = 2000;
    sprite.height = 1500;
    sprite.anchor.set(0.5, 0.5);
    this.back.addChild(sprite);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("newLevelMenuTitle.png"), 340, 10, 340, 10);
    nineSlicePlane.width = 1500;
    nineSlicePlane.pivot.set(nineSlicePlane.width / 2, nineSlicePlane.height / 2);
    nineSlicePlane.y = -440;
    this.container.addChild(nineSlicePlane);
    this.title = TextUtility.make(Locale.getByKey(LocaleMap.NEW_LEVEL_MENU_TITLE), 70, 16777215, false);
    this.title.anchor = 0.5;
    this.title.y = nineSlicePlane.y - 40;
    this.container.addChild(this.title);
    this.tapField = TextUtility.make(Locale.getByKey(LocaleMap.NEW_LEVEL_MENU_TAP), 45, 16777215, true);
    this.tapField.anchor = 0.5;
    this.tapField.position.set(0, AppScene.centerY - this.tapField.textHeight - AppMenu.BORDER.height);
    this.container.addChild(this.tapField);
    this.description = TextUtility.make(Locale.getByKey(LocaleMap.NEW_LEVEL_MENU_TAP), 35, 16777215, false);
    this.description.anchor = 0.5;
    this.container.addChild(this.description);
    this.beforeField = TextUtility.make(Locale.getByKey(LocaleMap.NEW_LEVEL_BEFORE), 40, 16777215, true);
    this.beforeField.position.set(-150, -350);
    this.container.addChild(this.beforeField);
    this.newCardsField = TextUtility.make("Стали доступны Карты:", 34, 16777215, true);
    this.container.addChild(this.newCardsField);
    this.nowField = TextUtility.make(Locale.getByKey(LocaleMap.NEW_LEVEL_NOW), 40, 16777215, true);
    this.nowField.position.set(220, -350);
    this.container.addChild(this.nowField);
    this.newCards = [];
  }
  async initData() {
    let level = Collections.levels.getById(ProcessManager.user.level - 1);
    let level2 = Collections.levels.getById(ProcessManager.user.level);
    this.description.text = sprintf.sprintf(
      Locale.getByKey(LocaleMap.NEW_LEVEL_MENU_DESCRIPTION),
      ProcessManager.user.level,
    );
    if (this.description.textWidth > 1000) {
      this.description.width = 1000;
      this.description.scale.y = this.description.scale.x;
    }
    this.description.position.set(0, this.title.y + (this.title.textHeight + this.description.textHeight) / 2 - 5);
    this.card = new NewLevelMenuCard(this.container, level2.id);
    await this.card.make().catch((error) => Logger.warn("Error making castle card:", error));
    let active = ProcessManager.user.kings.getActive();
    let card = Collections.cards.getById(active.race.castle, level.id);
    let card2 = Collections.cards.getById(active.race.castle, level2.id);
    this.params = [];
    await this.showParam(NewLevelMenuParamType.HP, card, "newLevelMenu_paramBack1.png");
    await this.showParam(NewLevelMenuParamType.MINE, card, "newLevelMenu_paramBack1.png");
    await this.showParam(NewLevelMenuParamType.HP, card2, "newLevelMenu_paramBack2.png");
    await this.showParam(NewLevelMenuParamType.MINE, card2, "newLevelMenu_paramBack2.png");
    this.newCards = [];
    let card3;
    let gameCardBase;
    let unlcoks = Collections.cards.getUnlcoksByLevel(level2.id);
    if (unlcoks.length) {
      for (let unlcok of unlcoks) {
        card3 = Collections.cards.getById(unlcok);
        gameCardBase = new GameCardBase(card3);
        gameCardBase.pivot.set(gameCardBase.width / 2, gameCardBase.height / 2);
        if (card3.cardType.equals(CardType.MELEE) || card3.cardType.equals(CardType.RANGE)) {
          await gameCardBase.showUnit();
        } else {
          await gameCardBase.showIcon();
        }
        await gameCardBase.showExp();
        await gameCardBase.showName();
        this.container.interactive = true;
        this.container.addChild(gameCardBase);
        gameCardBase.alpha = 0;
        this.newCards.push(gameCardBase);
      }
    }
  }
  async showParam(container, card, i) {
    let newLevelMenuParam = new NewLevelMenuParam();
    await newLevelMenuParam.init(container, card, i, this.params.length);
    let a = Math.floor(this.params.length / NewLevelMenu.PARAMS_GRID_HEIGHT);
    let value = this.params.length - a * NewLevelMenu.PARAMS_GRID_HEIGHT;
    newLevelMenuParam.x = a * NewLevelMenuParam.SIZES.x - 150 + a * NewLevelMenuParam.SHIFTS.x;
    newLevelMenuParam.y = value * NewLevelMenuParam.SIZES.y - 290 + value * NewLevelMenuParam.SHIFTS.y;
    this.params.push(newLevelMenuParam);
    this.container.addChild(newLevelMenuParam);
  }
  static onTap() {
    ProcessManager.setPrevMode().catch((error) => {
      Logger.warn(error);
    });
    AdsManager.showInterstitial(AdEventConfig.NEW_LEVEL, () => {});
  }
  async onResize() {
    await super.onResize();
    await this.back.onResize();
  }
  async show() {
    await super.show();
    await this.initData();
    this.card.show();
    this.tapField.alpha = this.nowField.alpha = this.beforeField.alpha = 0;
    TweenLite.to(this.tapField, 1, {
      delay: 2.3,
      alpha: 1,
      onComplete: this.showComplete.bind(this),
    });
    TweenLite.to(this.nowField, 1, {
      delay: 2.3,
      alpha: 1,
    });
    TweenLite.to(this.beforeField, 1, {
      delay: 2.3,
      alpha: 1,
    });
    this.newCardsField.alpha = 0;
    if (!this.newCards.length) {
      return;
    }
    let count = 0;
    let value = (-this.newCards.length * 200) / 2 + 100;
    this.newCardsField.position.set(value - 100 + 20, 130);
    for (let newCard of this.newCards) {
      newCard.scale.set(0.8);
      newCard.position.set(value, 300);
      TweenLite.to(newCard, 0.2, {
        delay: 2 + count,
        alpha: 1,
      });
      count += 0.1;
      value += 200;
    }
    TweenLite.to(this.newCardsField, 0.1, {
      delay: 2.2,
      alpha: 1,
    });
  }
  showComplete() {
    this.container.interactive = true;
    this.container.addListener("pointertap", NewLevelMenu.onTap, this);
  }
  async hide() {
    await super.hide();
    if (this.card) {
      this.card.destroy();
      if (this.params) {
        for (let param of this.params) {
          param.destroy();
          this.container.removeChild(param);
        }
      }
      this.params = [];
    }
    for (let newCard of this.newCards) {
      newCard.deactivate();
      newCard.destroy().catch((error) => Logger.warn(error));
      this.container.removeChild(newCard);
    }
    this.newCards = [];
    TweenLite.killTweensOf(this.tapField);
    this.container.interactive = false;
    this.container.removeListener("pointertap", NewLevelMenu.onTap, this);
  }
  static PARAMS_GRID_HEIGHT = 2;
}
