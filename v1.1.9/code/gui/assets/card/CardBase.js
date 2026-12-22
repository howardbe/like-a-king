import { MathUtils } from "../../../com/valsap/utils/MathUtils.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { SoundManager, SoundMode } from "../../../sound/SoundManager.js";
import { StaticStore } from "../../../com/valsap/net/sources/StaticStore.js";
import { GameConfig } from "../../../game/GameConfig.js";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const BitmapText = PIXI.extras.BitmapText;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
const Spine = PIXI.spine.Spine;
export class CardBase extends Container {
  constructor(cardFrontItem) {
    super();
    this.back = new Sprite(Texture.fromImage(cardFrontItem));
    this.centerX = this.back.width / 2;
    this.centerY = this.back.height / 2;
    this.addChild(this.back);
    this.container = new Container();
    this.addChild(this.container);
    this.staticContainer = new Container();
    this.container.addChild(this.staticContainer);
  }
  async createIcon(icon, unnamed = 0, unnamed2 = 0.8, unnamed3 = 1) {
    this.icon = new Sprite(Texture.fromImage(icon));
    this.icon.scale.set(unnamed2);
    this.icon.position.set(this.centerX - this.icon.width / 2, this.centerY - this.icon.height + 20 + unnamed);
    this.icon.alpha = unnamed3;
    this.staticContainer.addChild(this.icon);
  }
  async createAnimation(skin, skn, unnamed = 1) {
    this.unit = new Spine(StaticStore.getResource(skin).spineData);
    this.unit.scale.set(unnamed);
    this.unit.position.set(this.centerX, this.centerY);
    this.unit.skeleton.setSkinByName(GameConfig.COLORS["0"]);
    this.unit.state.setAnimation(0, skn, true);
    this.container.addChild(this.unit);
  }
  async createIsActive() {
    if (this.activeBack) {
      return;
    }
    this.activeBack = new Sprite(Texture.fromImage("activeCardBack.png"));
    this.activeBack.anchor.set(0.5, 0.5);
    this.activeBack.position.set(this.centerX, this.centerY + 20);
    this.back.addChild(this.activeBack);
    this.activeAsset1 = new Sprite(Texture.fromImage("activeCard_asset1.png"));
    this.activeAsset1.anchor.set(0.5, 0.5);
    this.activeAsset1.position.set(this.centerX, this.back.height - 5);
    this.container.addChild(this.activeAsset1);
    this.activeAsset2 = new Sprite(Texture.fromImage("activeCard_asset2.png"));
    this.activeAsset2.anchor.set(0.5, 0.5);
    this.activeAsset2.position.set(this.typeIcon.x, this.typeIcon.y);
    this.staticContainer.addChild(this.activeAsset2);
  }
  async setIsActive(isActive, unnamed) {
    if (!this.activeBack && !isActive) {
      return;
    } else if (!this.activeBack && isActive) {
      await this.createIsActive();
    }
    this.activeBack.visible = this.activeAsset1.visible = this.activeAsset2.visible = isActive;
    await this.animateIsActive(unnamed);
  }
  async animateIsActive(unnamed) {
    if (unnamed) {
      SoundManager.playSound(["snd_cardAttach"], SoundMode.SOUND, false);
      TweenLite.to(this.activeAsset1.scale, 0.5, {
        bezier: {
          values: [
            {
              x: 1.5,
              y: 1.5,
            },
            {
              x: 1,
              y: 1,
            },
          ],
        },
      });
    } else {
      TweenLite.killTweensOf(this.activeAsset1);
      this.activeAsset1.scale.set(1, 1);
    }
  }
  async createCount(upCardCount) {
    this.countField = new BitmapText("", upCardCount);
    this.countField.anchor = 1;
    this.countField.position.set(this.back.width - 15, 185);
    this.staticContainer.addChild(this.countField);
  }
  setCount(count) {
    this.countField.text = count;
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
    if (!this.priceField) {
      let sprite = new Sprite(Texture.fromImage("cardPriceBack.png"));
      sprite.width = 57;
      sprite.scale.y = sprite.scale.x;
      sprite.position.set(this.centerX + 40, this.centerY - 10);
      this.staticContainer.addChild(sprite);
      this.priceField = new BitmapText("", Fonts.CARD_PRICE);
      this.priceField.anchor = 0.5;
      this.priceField.position.set(sprite.x + sprite.width / 2, sprite.y + sprite.height / 2 - 3);
      this.staticContainer.addChild(this.priceField);
    } else {
      throw new Error(this + " create price error!");
    }
  }
  async createName(cardName, nameBackItem) {
    if (!this.nameField) {
      let sprite = new Sprite(Texture.fromImage(nameBackItem));
      sprite.anchor.set(0.5, 0.5);
      sprite.position.set(this.centerX, this.centerY + 55);
      this.staticContainer.addChild(sprite);
      this.nameField = new BitmapText("", cardName);
      this.nameField.anchor = 0.5;
      this.nameField.position.set(sprite.x, sprite.y - 3);
      this.staticContainer.addChild(this.nameField);
    } else {
      throw new Error(this + " create name error!");
    }
  }
  async createTypeIcon(managerIcon) {
    if (this.typeIcon) {
      throw new Error("Create the type of card error. It has already created.");
    }
    this.typeIcon = new Sprite(Texture.fromImage("cardTypeIcon_backBases.png"));
    this.typeIcon.anchor.set(0.5, 0.5);
    this.staticContainer.addChild(this.typeIcon);
    this.typeIcon.position.set(this.back.width - this.typeIcon.width / 2 - 3, this.typeIcon.height / 2 + 6);
    let sprite = new Sprite(Texture.fromImage(managerIcon));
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
  async createDesc(unnamed, cardClosed) {
    if (!this.closeDesc) {
      this.closeDesc = new BitmapText("", cardClosed);
      this.closeDesc.anchor = 0.5;
      this.closeDesc.maxWidth = this.back.width - 20;
      this.closeDesc.position.set(this.centerX, this.centerY + 80);
      this.staticContainer.addChild(this.closeDesc);
    }
    this.closeDesc.text = unnamed;
  }
  async setPrice(buildPrice) {
    if (!this.priceField) {
      throw new Error(this + " set price error!");
    }
    this.priceField.text = MathUtils.nbrToStr(buildPrice);
  }
  async showFindMe() {
    let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.CARD_READY), Fonts.CARD_FIND_ME);
    bitmapText.anchor = 0.5;
    bitmapText.position.set(this.back.width / 2, this.back.height - 45);
    if (bitmapText.textWidth > this.back.width - 20) {
      bitmapText.width = this.back.width - 20;
      bitmapText.scale.y = bitmapText.scale.x;
    }
    this.staticContainer.addChild(bitmapText);
  }
  async addExternalComp(cardExpComp) {
    cardExpComp.position.set(this.centerX, this.back.height - 35);
    this.container.addChild(cardExpComp);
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
  async showAnim(unnamed) {
    if (!this.animation) {
      this.animation = new Spine(StaticStore.getResource("cardEffects").spineData);
      this.animation.position.set(this.centerX, this.centerY);
    }
    this.animation.autoUpdate = true;
    this.container.addChild(this.animation);
    this.animation.state.addListener({
      complete: this.animationComplete.bind(this),
    });
    this.animation.state.setAnimation(0, unnamed, false);
  }
  async animationComplete() {
    this.animation.autoUpdate = false;
    this.animation.state.clearListeners();
  }
  static NAME_BACK = {
    resource: "cardNameBack_resources.png",
    castle: "cardNameBack_castles.png",
    mine: "cardNameBack_mines.png",
    tower: "cardNameBack_towers.png",
    melee: "cardNameBack_barracks.png",
    range: "cardNameBack_barracks.png",
  };
}
