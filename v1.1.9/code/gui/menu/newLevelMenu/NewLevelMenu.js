import { BaseMenu } from "../BaseMenu.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { AppMenu } from "../AppMenu.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { Collections } from "../../../collections/Collections.js";
import { NewLevelMenuCard } from "./NewLevelMenuCard.js";
import { NewLevelMenuParam } from "./NewLevelMenuParam.js";
import { NewLevelMenuParamType } from "../../../../../code/gui/menu/newLevelMenu/NewLevelMenuParamType.js";
import { ShareButton } from "../../assets/ShareButton.js";
import * as sprintf from "sprintf";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { ShareStructure } from "../../../collections/shares/ShareStructure.js";
const BitmapText = PIXI.extras.BitmapText;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const TilingSprite = PIXI.extras.TilingSprite;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
const Container = PIXI.Container;
export class NewLevelMenu extends BaseMenu {
  async init() {
    await super.init();
    let container = new Container();
    this.backBorders = new NineSlicePlane(Texture.fromImage("tilingBack_blue_backAsset2.png"), 16, 16, 16, 16);
    container.addChild(this.backBorders);
    this.backPattern = new TilingSprite(Texture.fromImage("tilingBack_blue_backAsset3.png"));
    this.backPattern.anchor.set(0.5, 0.5);
    container.addChild(this.backPattern);
    this.backLightAsset = new Sprite(Texture.fromImage("lightAsset"));
    this.backLightAsset.tint = 1830230;
    this.backLightAsset.anchor.set(0.5, 0.5);
    container.addChild(this.backLightAsset);
    this.container.addChild(container);
    container.cacheAsBitmap = true;
    let sprite = new Sprite(Texture.fromImage("titleBackBlue.png"));
    sprite.anchor.set(0.5, 0.5);
    sprite.scale.set(1.1, 1.1);
    sprite.y = -410;
    this.container.addChild(sprite);
    let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.NEW_LEVEL_MENU_TITLE), Fonts.NEW_LEVEL_MENU_TITLE);
    bitmapText.anchor = 0.5;
    bitmapText.y = sprite.y - 5;
    this.container.addChild(bitmapText);
    this.tapField = new BitmapText(Locale.getByKey(LocaleMap.NEW_LEVEL_MENU_TAP), Fonts.NEW_LEVEL_MENU_TAP);
    this.tapField.anchor = 0.5;
    this.tapField.position.set(0, GlobalScene.centerY - this.tapField.textHeight - AppMenu.BORDER.height);
    this.container.addChild(this.tapField);
    this.descriptionField = new BitmapText("", Fonts.NEW_LEVEL_MENU_DESCRIPTION);
    this.descriptionField.anchor = 0.5;
    this.descriptionField.maxWidth = 1000;
    this.descriptionField.position.set(0, 300);
    this.container.addChild(this.descriptionField);
    this.beforeField = new BitmapText(Locale.getByKey(LocaleMap.NEW_LEVEL_BEFORE), Fonts.NEW_LEVEL_MENU_BEFORE);
    this.beforeField.position.set(-150, -210);
    this.container.addChild(this.beforeField);
    this.nowField = new BitmapText(Locale.getByKey(LocaleMap.NEW_LEVEL_NOW), Fonts.NEW_LEVEL_MENU_NOW);
    this.nowField.position.set(220, -210);
    this.container.addChild(this.nowField);
    this.shareButton = new ShareButton(0.8);
    this.shareButton.position.set(400, 150);
  }
  async initData() {
    let level = Collections.levels.getById(ProcessManager.user.level - 1);
    let level2 = Collections.levels.getById(ProcessManager.user.level);
    this.descriptionField.text = sprintf.sprintf(
      Locale.getByKey(LocaleMap.NEW_LEVEL_MENU_DESCRIPTION),
      ProcessManager.user.level,
    );
    this.card = new NewLevelMenuCard(this.container, level2.id);
    let race = Collections.races.getById(ProcessManager.user.decks.getActiveDeck().race);
    let card = Collections.cards.getById(race.castle, level.id);
    let card2 = Collections.cards.getById(race.castle, level2.id);
    this.params = [];
    await this.showParam(NewLevelMenuParamType.HP, card, "newLevelMenu_paramBack1.png");
    await this.showParam(NewLevelMenuParamType.MINE, card, "newLevelMenu_paramBack1.png");
    await this.showParam(NewLevelMenuParamType.HP, card2, "newLevelMenu_paramBack2.png");
    await this.showParam(NewLevelMenuParamType.MINE, card2, "newLevelMenu_paramBack2.png");
  }
  async showParam(unnamed, card, unnamed2) {
    let newLevelMenuParam = new NewLevelMenuParam();
    await newLevelMenuParam.init(unnamed, card, unnamed2, this.params.length);
    let unnamed3 = Math.floor(this.params.length / NewLevelMenu.PARAMS_GRID_HEIGHT);
    let value = this.params.length - unnamed3 * NewLevelMenu.PARAMS_GRID_HEIGHT;
    newLevelMenuParam.x = -150 + unnamed3 * NewLevelMenuParam.SIZES.x + unnamed3 * NewLevelMenuParam.SHIFTS.x;
    newLevelMenuParam.y = -150 + value * NewLevelMenuParam.SIZES.y + value * NewLevelMenuParam.SHIFTS.y;
    this.params.push(newLevelMenuParam);
    this.container.addChild(newLevelMenuParam);
  }
  static onTap() {
    ProcessManager.setPrevMode().catch((error) => {
      Logger.warn(error);
    });
  }
  async onResize() {
    await super.onResize();
    this.backBorders.width = GlobalScene.fsWidth;
    this.backBorders.height = GlobalScene.fsHeight;
    this.backBorders.pivot.set(this.backBorders.width / 2, this.backBorders.height / 2);
    this.backPattern.width = GlobalScene.fsWidth - 29;
    this.backPattern.height = GlobalScene.fsHeight - 29;
  }
  async show() {
    await super.show();
    await this.initData();
    GlobalScene.frontMenuContainer.addChild(this.shareButton);
    let share = Collections.shares.getById(ShareStructure.LEVEL);
    this.shareButton.show(
      {
        uid: ProcessManager.user.uid,
        title: Locale.getByKey(share.title),
        message: sprintf.sprintf(Locale.getByKey(share.message), ProcessManager.user.level),
        img: share.src,
      },
      1.5,
    );
    this.card.show();
    this.tapField.alpha = this.nowField.alpha = this.beforeField.alpha = 0;
    TweenLite.to(this.tapField, 1, {
      delay: 2,
      alpha: 1,
      onComplete: this.showComplete.bind(this),
    });
    TweenLite.to(this.nowField, 1, {
      delay: 2,
      alpha: 1,
    });
    TweenLite.to(this.beforeField, 1, {
      delay: 2,
      alpha: 1,
    });
    this.backLightAsset.width = 500;
    this.backLightAsset.height = 500;
    this.backLightAsset.position.set(0, 0);
    this.backLightAsset.alpha = 0;
    TweenLite.to(this.backLightAsset, 2, {
      delay: 0.8,
      x: -400,
      alpha: 1,
      bezier: {
        values: [
          {
            width: 1800,
            height: 1300,
          },
          {
            width: 1000,
            height: 900,
          },
        ],
      },
    });
  }
  showComplete() {
    this.container.interactive = true;
    this.container.addListener("pointertap", NewLevelMenu.onTap, this);
  }
  async hide() {
    await super.hide();
    this.shareButton.hide();
    GlobalScene.frontMenuContainer.removeChild(this.shareButton);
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
    TweenLite.killTweensOf(this.tapField);
    this.container.interactive = false;
    this.container.removeListener("pointertap", NewLevelMenu.onTap, this);
  }
  static PARAMS_GRID_HEIGHT = 2;
}
