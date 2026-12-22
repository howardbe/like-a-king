import { BaseMenu } from "../BaseMenu.js";
import { AppScene } from "../../../main/scene/AppScene.js";
import { Collections } from "../../../collections/Collections.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { AppMenu } from "../AppMenu.js";
import { TilingBackground } from "../../assets/backgrounds/TilingBackground.js";
import { ShowLootContent, ShowLootContentState } from "./ShowLootContent.js";
import { ShowLootBoxScript } from "./box/ShowLootBoxScript.js";
import { TutorialManager } from "../../../tutorial/TutorialManager.js";
import { TutorialConf } from "../../../tutorial/TutorialConf.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { AdsManager } from "../../../main/ads/AdsManager.js";
import { AdEventConfig } from "../../../main/ads/AdEventConfig.js";
const BitmapText = PIXI.extras.BitmapText;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
const Container = PIXI.Container;
const Point = PIXI.Point;
export class ShowLootMenu extends BaseMenu {
  async init() {
    await super.init();
    this.back = new TilingBackground();
    this.container.addChild(this.back);
    this.backLightAsset = new Sprite(Texture.fromImage("lightAsset.png"));
    this.backLightAsset.width = 1500;
    this.backLightAsset.height = 1000;
    this.backLightAsset.anchor.set(0.5, 0.5);
    this.container.addChild(this.backLightAsset);
    this.title = new ShowLootMenuTitle();
    await this.title.hide();
    this.container.addChild(this.title);
    this.tapField = new BitmapText("", Fonts.OPEN_LOOT_MENU_TAP);
    this.tapField.anchor = 0.5;
    this.tapField.position.set(0, AppScene.centerY - this.tapField.textHeight - AppMenu.BORDER.height);
    this.container.addChild(this.tapField);
  }
  async showData(e) {
    let violet;
    this.boxId = e.loot.box;
    if (this.boxId) {
      this.boxStructure = Collections.loots.getById(this.boxId);
    }
    e.loot.resources.length;
    e.loot.cards.length;
    if (this.boxStructure && !this.boxStructure.isExtra() && this.boxStructure.img && this.boxStructure.pack) {
      let openedData = e.openedData;
      let from = openedData && openedData.from ? openedData.from : this.boxStructure.from;
      if (from && from.shop) {
        Collections.offers.getById(e.id);
        await this.title.show(
          Locale.getByKey(LocaleMap.OPEN_LOOT_SHOP),
          this.boxStructure.name,
          "openLootMenu_shopIcon.png",
        );
        violet = TilingBackground.VIOLET;
      } else {
        await this.title.show(
          Locale.getByKey(LocaleMap.OPEN_LOOT_BASE),
          this.boxStructure.name,
          "openLootMenu_baseIcon.png",
        );
        violet = TilingBackground.GREEN;
      }
      this.isShakedable = true;
      this.content = new ShowLootBoxScript();
      await this.content.init(this.container, e, violet, new Point(-400, 0), new Point(300, -80), 0.8);
    } else {
      this.isShakedable = false;
      this.content = new ShowLootContent();
      violet = TilingBackground.VIOLET;
      await this.content.init(this.container, e, violet, new Point(0, -300), new Point(0, -80), 0);
    }
    await this.back.init(violet);
    this.backLightAsset.tint = violet.color;
    this.tapField.alpha = 0;
    await this.showNext();
  }
  async showNext() {
    this.tapField.alpha = 0;
    switch (this.content.state) {
      case ShowLootContentState.SHOW:
        await this.content.next();
        if (this.content.state == ShowLootContentState.SHOW) {
          this.tapField.text = Locale.getByKey(LocaleMap.OPEN_LOOT_MENU_NEXT);
        } else {
          this.tapField.text = Locale.getByKey(LocaleMap.OPEN_LOOT_MENU_COMPLETE);
        }
        TweenLite.killTweensOf(this.tapField);
        TweenLite.to(this.tapField, 1, {
          delay: 1,
          alpha: 1,
        });
        if (this.isShakedable) {
          this.shakeScene();
        }
        break;
      case ShowLootContentState.SHOWED:
        await this.content.showFinal();
        TweenLite.killTweensOf(this.tapField);
        this.tapField.text = Locale.getByKey(LocaleMap.OPEN_LOOT_MENU_COMPLETE);
        TweenLite.to(this.tapField, 1, {
          delay: 1,
          alpha: 1,
        });
        break;
      case ShowLootContentState.COMPLETED:
        await ProcessManager.setPrevMode().catch((error) => {
          Logger.warn(error);
        });
        if (this.boxId == "tutorLoot1") {
          await TutorialManager.trigger(TutorialConf.TUTORIAL_3, TutorialConf.T3_1);
        } else if (this.boxId == "tutorLoot2") {
          await TutorialManager.trigger(TutorialConf.TUTORIAL_7, TutorialConf.T7_1);
        } else if (this.boxId == "tutorDone") {
          await TutorialManager.trigger(TutorialConf.TUTORIAL_11, TutorialConf.T11_1);
        } else {
          AdsManager.showInterstitial(AdEventConfig.LOOT_SHOW, () => {});
        }
    }
  }
  shakeScene() {
    this.container.alpha = 1;
    TweenLite.killTweensOf(this.container);
    TweenLite.to(this.container, 0.3, {
      delay: 0.7,
      bezier: {
        values: [
          {
            x: -30,
            y: 30,
          },
          {
            x: 30,
            y: -30,
          },
          {
            x: -20,
            y: 20,
          },
          {
            x: 20,
            y: -20,
          },
          {
            x: 0,
            y: 0,
          },
        ],
      },
    });
    TweenLite.to(this.container.scale, 0.3, {
      delay: 0.7,
      bezier: {
        values: [
          {
            x: 1.05,
            y: 1.05,
          },
          {
            x: 1,
            y: 1,
          },
        ],
      },
    });
  }
  async clearInfo() {
    if (this.content) {
      await this.content.clear();
      delete this.content;
    }
    TweenLite.killTweensOf(this.tapField);
    this.tapField.alpha = 0;
  }
  async show() {
    await super.show();
    this.container.position.set(0, 0);
    this.back.interactive = true;
    this.back.addListener("pointertap", this.showNext, this);
  }
  async onResize() {
    await super.onResize();
    this.back.onResize().catch();
    this.title.onResize().catch();
    this.backLightAsset.width = AppScene.fsWidth;
    this.backLightAsset.height = AppScene.fsHeight;
  }
  async hide() {
    await super.hide();
    delete this.boxStructure;
    await this.title.hide();
    this.back.interactive = false;
    this.back.clear().catch();
    await this.clearInfo();
    this.back.removeListener("pointertap", this.showNext, this);
  }
}
export class ShowLootMenuTitle extends Container {
  constructor() {
    super();
    this.iconBack = new Sprite(Texture.fromImage("openLootMenu_iconBack.png"));
    this.iconBack.anchor.set(0.5, 0.5);
    this.addChild(this.iconBack);
    this.iconContainer = new Container();
    this.addChild(this.iconContainer);
    this.titleField = new BitmapText("", Fonts.OPEN_LOOT_MENU_TITLE);
    this.addChild(this.titleField);
    this.descField = new BitmapText("", Fonts.OPEN_LOOT_MENU_DESC);
    this.addChild(this.descField);
  }
  async show(e, t, i) {
    await this.clear();
    let sprite = new Sprite(Texture.fromImage(i));
    sprite.anchor.set(0.5);
    this.iconContainer.addChild(sprite);
    this.visible = true;
    this.titleField.text = e;
    this.descField.text = t;
  }
  async hide() {
    await this.clear();
    this.visible = false;
  }
  async clear() {
    this.iconContainer.removeChildren();
    this.descField.text = this.titleField.text = "";
  }
  async onResize() {
    this.iconBack.position.set(150 - AppScene.centerX, 150 - AppScene.centerY);
    this.iconContainer.position.set(this.iconBack.x, this.iconBack.y);
    this.descField.position.set(this.iconBack.x + this.iconBack.width / 2 + 30, this.iconBack.y);
    this.titleField.position.set(this.descField.x, this.descField.y - 50);
  }
}
