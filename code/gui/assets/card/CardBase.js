import { MathUtils } from "../../../com/valsap/utils/MathUtils.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { StaticStore } from "../../../com/valsap/net/sources/StaticStore.js";
import { GameConfig } from "../../../game/GameConfig.js";
import * as sprintf from "sprintf";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const BitmapText = PIXI.extras.BitmapText;
const Texture = PIXI.Texture;
const Spine = PIXI.spine.Spine;
export class CardBase extends Container {
  constructor(structure) {
    super();
    this.back = new Sprite(Texture.fromImage(structure));
    this.centerX = 111;
    this.centerY = 146;
    this.addChild(this.back);
    this.container = new Container();
    this.addChild(this.container);
    this.staticContainer = new Container();
    this.container.addChild(this.staticContainer);
  }
  async createIcon(icon, t = 0, i = 0.8, s = 1) {
    this.icon = new Sprite(Texture.fromImage(icon));
    this.icon.scale.set(i);
    this.icon.position.set(this.centerX - this.icon.width / 2, this.centerY - this.icon.height + 20 + t);
    this.icon.alpha = s;
    this.staticContainer.addChild(this.icon);
  }
  async createAnimation(e, t, i = 1) {
    this.unit = new Spine(StaticStore.getResource(e).spineData);
    this.unit.scale.set(i);
    this.unit.position.set(this.centerX, this.centerY);
    this.unit.skeleton.setSkinByName(GameConfig.COLORS[0]);
    this.unit.state.setAnimation(0, t, true);
    this.container.addChild(this.unit);
  }
  async createCount(cardXcount) {
    this.countField = new BitmapText("", cardXcount);
    this.countField.anchor = 1;
    this.countField.position.set(this.back.width - 15, 185);
    this.staticContainer.addChild(this.countField);
  }
  setCount(length) {
    this.countField.text = length;
  }
  async createIsNewAsset() {
    if (!this.cardIsNew) {
      this.cardIsNew = new Container();
      let sprite = new Sprite(Texture.fromImage("newCardBack.png"));
      sprite.anchor.set(0.5, 0.5);
      this.cardIsNew.addChild(sprite);
      let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.CARD_IS_NEW), Fonts.CARD_IS_NEW);
      bitmapText.anchor = 0.5;
      bitmapText.y = -5;
      this.cardIsNew.addChild(bitmapText);
      this.cardIsNew.position.set(this.centerX, this.back.height + 8);
      this.staticContainer.addChild(this.cardIsNew);
    }
  }
  async removeIsNewAsset() {
    if (this.cardIsNew) {
      this.staticContainer.removeChild(this.cardIsNew);
      delete this.cardIsNew;
    }
  }
  async createPrice() {
    if (this.priceField) {
      throw new Error(this + " create price error!");
    }
    {
      let sprite = new Sprite(Texture.fromImage("cardPriceBack.png"));
      sprite.width = 57;
      sprite.scale.y = sprite.scale.x;
      sprite.position.set(this.centerX + 40, this.centerY - 10);
      this.staticContainer.addChild(sprite);
      this.priceField = new BitmapText("", Fonts.CARD_PRICE);
      this.priceField.anchor = 0.5;
      this.priceField.position.set(sprite.x + sprite.width / 2, sprite.y + sprite.height / 2 - 3);
      this.staticContainer.addChild(this.priceField);
    }
  }
  async createName(cardName, nameBack) {
    if (this.nameField) {
      throw new Error(this + " create name error!");
    }
    {
      let sprite = new Sprite(Texture.fromImage(nameBack));
      sprite.anchor.set(0.5, 0.5);
      sprite.position.set(this.centerX, this.centerY + 55);
      this.staticContainer.addChild(sprite);
      this.nameField = new BitmapText("", cardName);
      this.nameField.anchor = 0.5;
      this.nameField.position.set(this.centerX, this.centerY + 48);
      this.staticContainer.addChild(this.nameField);
    }
  }
  async createTypeIcon(e) {
    if (this.typeIcon) {
      throw new Error("Create the type of card error. It has already created.");
    }
    this.typeIcon = new Sprite(Texture.fromImage("cardTypeIcon_backBases.png"));
    this.typeIcon.anchor.set(0.5, 0.5);
    this.staticContainer.addChild(this.typeIcon);
    this.typeIcon.position.set(this.back.width - this.typeIcon.width / 2 - 3, this.typeIcon.height / 2 + 6);
    let sprite = new Sprite(Texture.fromImage(e));
    sprite.anchor.set(0.5, 0.5);
    this.typeIcon.addChild(sprite);
  }
  async setName(name) {
    if (!this.nameField) {
      throw new Error(this + " set name error!");
    }
    this.nameField.text = name;
    if (this.nameField.textWidth > this.back.width - 20) {
      this.nameField.width = this.back.width - 20;
      this.nameField.scale.y = this.nameField.scale.x;
    }
  }
  async createDesc(e, cardLevel, i = 0) {
    if (!this.closeDesc) {
      this.closeDesc = new BitmapText("", cardLevel);
      this.closeDesc.anchor = 0.5;
      this.closeDesc.maxWidth = this.back.width - 20;
      this.closeDesc.position.set(this.centerX, this.centerY + 80 + i);
      this.staticContainer.addChild(this.closeDesc);
    }
    this.closeDesc.text = e;
  }
  async setPrice(price) {
    if (!this.priceField) {
      throw new Error(this + " set price error!");
    }
    this.priceField.text = MathUtils.nbrToStr(price);
  }
  async showFindMe(unlockLevel, cardFindMe) {
    let bitmapText = new BitmapText(
      unlockLevel
        ? sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_LEVEL_CLOSED), unlockLevel)
        : Locale.getByKey(LocaleMap.CARD_READY),
      cardFindMe || Fonts.CARD_FIND_ME,
    );
    bitmapText.anchor = 0.5;
    bitmapText.position.set(this.back.width / 2, this.back.height - 45);
    if (bitmapText.textWidth > this.back.width - 20) {
      bitmapText.width = this.back.width - 20;
      bitmapText.scale.y = bitmapText.scale.x;
    }
    this.staticContainer.addChild(bitmapText);
  }
  async addExternalComp(e) {
    e.position.set(this.centerX, this.back.height - 35);
    this.container.addChild(e);
  }
  async destroy() {
    if (this.unit) {
      this.unit.autoUpdate = false;
    }
    if (this.animation) {
      this.animation.state.clearListeners();
    }
    this.removeChildren();
  }
  async showAnim(e, animTime = false) {
    if (!this.animation) {
      this.animation = new Spine(StaticStore.getResource("cardEffects").spineData);
      this.animation.position.set(this.centerX, this.centerY);
    }
    this.animation.skeleton.setToSetupPose();
    this.animation.state.clearTrack(0);
    this.animation.autoUpdate = true;
    this.container.addChild(this.animation);
    if (!animTime) {
      this.animation.state.addListener({
        complete: this.animationComplete.bind(this),
      });
    }
    this.animation.interactive = this.animation.interactiveChildren = false;
    this.animation.state.setAnimation(0, e, animTime);
  }
  async animationComplete() {
    this.animation.autoUpdate = false;
    this.animation.state.clearListeners();
  }
  activate() {
    if (this.unit) {
      this.unit.autoUpdate = true;
    }
  }
  deactivate() {
    if (this.unit) {
      this.unit.autoUpdate = false;
    }
  }
}
