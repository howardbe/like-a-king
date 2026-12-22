import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { Button } from "../../../../com/valsap/ui/Button.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { CardInfoMenu } from "../../cardInfoMenu/CardInfoMenu.js";
import { UIComEvent } from "../../../../../../code/com/valsap/ui/UIComEvent.js";
import { GlobalScene } from "../../../../main/scene/GlobalScene.js";
import * as sprintf from "sprintf";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { ManagerMenuDeckCard } from "./ManagerMenuDeckCard.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const Point = PIXI.Point;
const BitmapText = PIXI.extras.BitmapText;
const Container = PIXI.Container;
const Graphics = PIXI.Graphics;
const TweenLite = gsap.TweenLite;
const Back = gsap.Back;
export class ManagerMenuDeckCell extends Container {
  constructor(unnamed) {
    super();
    this.container = new Container();
    let sprite = new Sprite(Texture.fromImage("managerMenu_deckBtn_asset1.png"));
    this.container.addChild(sprite);
    this.levelField = new BitmapText("", Fonts.MANAGER_MENU_DECK_CELL_LEVEL);
    this.levelField.maxWidth = 210;
    this.levelField.position.set(180, 70);
    this.container.addChild(this.levelField);
    this.nameField = new BitmapText("", Fonts.MANAGER_MENU_DECK_CELL_NAME);
    this.nameField.maxWidth = 210;
    this.container.addChild(this.nameField);
    this.card = new ManagerMenuDeckCard();
    this.card.position.set(85, sprite.height - 10);
    this.container.addChild(this.card);
    this.typeIcon = new Sprite(Texture.fromImage("cardTypeIcon_backBases.png"));
    this.typeIcon.scale.set(1.2, 1.2);
    this.typeIcon.anchor.set(0.5, 0.5);
    let sprite2 = new Sprite(Texture.fromImage(unnamed.managerIcon));
    sprite2.anchor.set(0.5, 0.5);
    this.typeIcon.position.set(20, 105);
    this.typeIcon.addChild(sprite2);
    this.container.addChild(this.typeIcon);
    this.upgradeIcon = new Sprite(Texture.fromImage("cardNewLevelIcon.png"));
    this.upgradeIcon.anchor.set(0.5);
    this.upgradeIcon.scale.set(1.1);
    this.upgradeIcon.position.set(150, 105);
    this.container.addChild(this.upgradeIcon);
    let graphics = new Graphics();
    graphics.beginFill(16711680);
    graphics.drawRect(0, 0, 400, 140);
    graphics.endFill();
    graphics.alpha = 0;
    this.btn = new Button(graphics);
    this.btn.attachSound("snd_clickBase");
    this.btn.view.position.set(175, 70);
    this.container.addChild(this.btn.view);
    this.addChild(this.container);
    this.typeIconActive = new Sprite(Texture.fromImage("activeCard_asset2.png"));
    this.typeIconActive.anchor.set(0.5, 0.5);
    this.typeIcon.addChild(this.typeIconActive);
    this.typeIconActive.visible = false;
  }
  async init(structure) {
    if (this.structure && this.structure.id == structure.id && this.structure.level == structure.level) {
      return;
    }
    this.structure = structure;
    this.levelField.text = sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_LEVEL), this.structure.level);
    this.levelField.tint = this.structure.category.color;
    this.nameField.text = this.structure.name;
    this.nameField.position.set(this.levelField.x, this.levelField.y - this.nameField.textHeight);
    await this.card.init(this.structure);
    let card = ProcessManager.user.cards.getById(this.structure.id);
    this.upgradeIcon.visible = card.exp >= this.structure.exp;
  }
  async showActive() {
    if (this.isActive) {
      return;
    }
    this.isActive = true;
    this.card.showActive();
    this.typeIconActive.visible = true;
    TweenLite.to(this.typeIcon.scale, 0.5, {
      ease: Back.easeOut.config(1.1),
      bezier: {
        values: [
          {
            x: 1.25,
            y: 1.25,
          },
          {
            x: 1.1,
            y: 1.1,
          },
        ],
      },
    });
    this.container.position = GlobalScene.frontMenuContainer.toLocal(new Point(), this.container);
    GlobalScene.frontMenuContainer.addChild(this.container);
  }
  async hideActive() {
    if (!this.isActive) {
      return;
    }
    this.isActive = false;
    this.card.showBase();
    TweenLite.killTweensOf(this.typeIcon.scale);
    this.typeIcon.scale.set(1.1, 1.1);
    this.typeIconActive.visible = false;
    this.container.position = new Point();
    this.addChild(this.container);
  }
  onInfo() {
    CardInfoMenu.show(this.structure.id);
  }
  activate() {
    this.btn.addListener(UIComEvent.TAP, this.onInfo, this);
  }
  deactivate() {
    this.btn.removeListener(UIComEvent.TAP, this.onInfo, this);
  }
  async destroy() {
    this.deactivate();
    await this.hideActive();
    this.container.parent.removeChild(this.container);
    this.removeChild(this);
    this.btn.destroy();
  }
  static SIZES = new Point(350, 150);
}
