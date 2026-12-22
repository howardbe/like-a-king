import { BaseMenu } from "../BaseMenu.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { Collections } from "../../../collections/Collections.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { AppMenu } from "../AppMenu.js";
import * as sprintf from "sprintf";
import { TilingBackground } from "../../assets/TilingBackground.js";
import { ShowLootContentState } from "./ShowLootContent.js";
import { ShowLootBoxScript } from "./box/ShowLootBoxScript.js";
import { ShowLootCardsScript } from "./cards/ShowLootCardsScript.js";
import { TutorialManager } from "../../../tutorial/TutorialManager.js";
import { TutorialConf } from "../../../tutorial/TutorialConf.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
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
    this.backLightAsset = new Sprite(Texture.fromImage("lightAsset"));
    this.backLightAsset.width = 1500;
    this.backLightAsset.height = 1000;
    this.backLightAsset.anchor.set(0.5, 0.5);
    this.container.addChild(this.backLightAsset);
    this.title = new ShowLootMenuTitle();
    await this.title.hide();
    this.container.addChild(this.title);
    this.tapField = new BitmapText("", Fonts.OPEN_LOOT_MENU_TAP);
    this.tapField.anchor = 0.5;
    this.tapField.position.set(0, GlobalScene.centerY - this.tapField.textHeight - AppMenu.BORDER.height);
    this.container.addChild(this.tapField);
  }
  async showData(unnamed) {
    let green;
    this.boxId = unnamed.loot.box;
    if (this.boxId) {
      let loot = Collections.loots.getById(this.boxId);
      if (!loot.from) {
        await this.title.show(Locale.getByKey(LocaleMap.OPEN_LOOT_BASE), loot.name, "openLootMenu_baseIcon.png");
        green = TilingBackground.GREEN;
      } else if (loot.from.quest) {
        let quest = Collections.quests.getById(loot.from.quest);
        await this.title.show(quest.desc, Locale.getByKey(LocaleMap.OPEN_LOOT_QUEST_DONE), quest.qType.icon);
        green = TilingBackground.BLUE;
      } else if (loot.from.cup) {
        let cup = Collections.cups.getById(loot.from.cup.id);
        let from;
        if (loot.from.cup.from == loot.from.cup.to) {
          from = loot.from.cup.from;
        } else {
          from = loot.from.cup.from + "-" + loot.from.cup.to;
        }
        await this.title.show(
          sprintf.sprintf(Locale.getByKey(LocaleMap.OPEN_LOOT_CUP), Locale.getByKey(cup.name)),
          sprintf.sprintf(Locale.getByKey(LocaleMap.OPEN_LOOT_CUP_POS), from),
          "openLootMenu_cupIcon.png",
        );
        green = TilingBackground.BLUE;
      } else if (loot.from.shop) {
        await this.title.show(Locale.getByKey(LocaleMap.OPEN_LOOT_SHOP), loot.name, "openLootMenu_shopIcon.png");
        green = TilingBackground.VIOLET;
      }
      this.isShakedable = true;
      this.content = new ShowLootBoxScript();
      await this.content.init(this.container, unnamed, green, new Point(-400, 0), new Point(300, -80), 0.8);
    } else {
      this.isShakedable = false;
      this.content = new ShowLootCardsScript();
      green = TilingBackground.VIOLET;
      await this.content.init(this.container, unnamed, green, new Point(0, -300), new Point(0, -80), 0);
    }
    await this.back.init(green);
    this.backLightAsset.tint = green.color;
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
        this.tapField.text = Locale.getByKey(LocaleMap.OPEN_LOOT_MENU_COMPLETE);
        TweenLite.killTweensOf(this.tapField);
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
        }
        break;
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
    this.container.interactive = true;
    this.container.addListener("pointertap", this.showNext, this);
  }
  async onResize() {
    await super.onResize();
    if (this.content) {
      this.content.onResize().catch();
    }
    this.back.onResize().catch();
    this.title.onResize().catch();
    this.backLightAsset.width = GlobalScene.fsWidth;
    this.backLightAsset.height = GlobalScene.fsHeight;
  }
  async hide() {
    await super.hide();
    await this.title.hide();
    this.container.interactive = false;
    this.back.clear().catch();
    await this.clearInfo();
    this.container.removeListener("pointertap", this.showNext, this);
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
  async show(unnamed, unnamed2, unnamed3) {
    await this.clear();
    let sprite = new Sprite(Texture.fromImage(unnamed3));
    sprite.anchor.set(0.5);
    this.iconContainer.addChild(sprite);
    this.visible = true;
    this.titleField.text = unnamed;
    this.descField.text = unnamed2;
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
    this.iconBack.position.set(-GlobalScene.centerX + 150, -GlobalScene.centerY + 150);
    this.iconContainer.position.set(this.iconBack.x, this.iconBack.y);
    this.descField.position.set(this.iconBack.x + this.iconBack.width / 2 + 30, this.iconBack.y);
    this.titleField.position.set(this.descField.x, this.descField.y - 50);
  }
}
