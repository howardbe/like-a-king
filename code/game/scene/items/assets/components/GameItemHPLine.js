import { ProgressBar } from "../../../../../com/valsap/ui/ProgressBar.js";
import { GameItemAsset } from "../GameItemAsset.js";
import { CardType } from "../../../../../collections/world/cards/CardType.js";
import { Fonts } from "../../../../../collections/fonts/Fonts.js";
import { MathUtils } from "../../../../../com/valsap/utils/MathUtils.js";
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const BitmapText = PIXI.extras.BitmapText;
const Sprite = PIXI.Sprite;
export class GameItemHPLine extends GameItemAsset {
  async init() {
    let castleSkin;
    let nineSlicePlane;
    let nineSlicePlane2;
    switch (this.item.structure.cardType) {
      case CardType.CASTLE:
        castleSkin = GameItemHPLine.CASTLE_SKINS[this.item.getColor()];
        this.hpField = new BitmapText("", Fonts.GAME_MENU_HP);
        break;
      case CardType.UNIT:
        castleSkin = GameItemHPLine.UNIT_SKINS[this.item.getColor()];
        break;
      default:
        castleSkin = GameItemHPLine.OTHER_SKINS[this.item.getColor()];
    }
    if (castleSkin["9scale"]) {
      nineSlicePlane = new NineSlicePlane(Texture.fromImage(castleSkin.front), 7, 7, 7, 7);
      nineSlicePlane2 = new NineSlicePlane(Texture.fromImage(castleSkin.back), 7, 7, 7, 7);
      nineSlicePlane2.cacheAsBitmap = true;
      this.hpLine = new ProgressBar(nineSlicePlane, nineSlicePlane2, 0, 14);
    } else {
      nineSlicePlane = new Sprite(Texture.fromImage(castleSkin.front));
      nineSlicePlane2 = new Sprite(Texture.fromImage(castleSkin.back));
      nineSlicePlane.width = nineSlicePlane2.width = this.item.structure.radius * 2;
      this.hpLine = new ProgressBar(nineSlicePlane, nineSlicePlane2, 0, 1);
    }
    this.hpLine.y = -this.item.structure.height * 2;
    this.hpLine.value = 100;
    this.item.addChild(this.hpLine);
    if (this.hpField) {
      this.hpField.y = -this.hpField.textHeight / 2 - 13;
      this.hpLine.addChild(this.hpField);
    }
    if (!this.item.structure.cardType.equals(CardType.CASTLE)) {
      this.hpLine.alpha = 0;
      this.hpLine.visible = false;
    }
  }
  async refresh() {
    this.hpLine.value = (this.item.hp / this.item.structure.hp) * this.item.progress;
    if (this.hpField) {
      this.hpField.text = MathUtils.nbrToStr(Math.floor(this.item.hp * (this.item.progress / 100)));
      this.hpField.x = this.item.structure.radius - this.hpField.textWidth - 5;
    }
    if (!this.item.structure.cardType.equals(CardType.CASTLE)) {
      this.hpLine.visible = true;
      TweenLite.killTweensOf(this.hpLine);
      TweenLite.to(this.hpLine, GameItemHPLine.TIME_TO_ANIM_HP, {
        alpha: 1,
      });
      TweenLite.to(this.hpLine, GameItemHPLine.TIME_TO_ANIM_HP, {
        alpha: 0,
        delay:
          this.item.hp != this.item.structure.hp || this.item.progress < 100
            ? GameItemHPLine.DELAY_TO_SHOW_HP
            : GameItemHPLine.TIME_TO_ANIM_HP,
        onComplete: this.hide.bind(this),
      });
    }
  }
  async hide() {
    if (this.hpLine) {
      this.hpLine.visible = false;
      TweenLite.killTweensOf(this.hpLine);
    }
  }
  async destroy() {
    await this.hide();
    if (this.hpLine) {
      this.hpLine.visible = false;
      TweenLite.killTweensOf(this.hpLine);
      this.hpLine.destroy();
    }
    super.destroy();
  }
  static CASTLE_SKINS = {
    "-1": {
      back: "gameUICastleHPLineBack.png",
      front: "gameUICastleHPLineFront_color1.png",
      "9scale": true,
    },
    0: {
      back: "gameUICastleHPLineBack.png",
      front: "gameUICastleHPLineFront_color1.png",
      "9scale": true,
    },
    1: {
      back: "gameUICastleHPLineBack.png",
      front: "gameUICastleHPLineFront_color2.png",
      "9scale": true,
    },
    2: {
      back: "gameUICastleHPLineBack.png",
      front: "gameUICastleHPLineFront_color2.png",
      "9scale": true,
    },
    3: {
      back: "gameUICastleHPLineBack.png",
      front: "gameUICastleHPLineFront_color2.png",
      "9scale": true,
    },
  };
  static UNIT_SKINS = {
    "-1": {
      back: "gameUIUnitHPLineBack_color1.png",
      front: "gameUIUnitHPLineFront_color1.png",
      "9scale": false,
    },
    0: {
      back: "gameUIUnitHPLineBack_color1.png",
      front: "gameUIUnitHPLineFront_color1.png",
      "9scale": false,
    },
    1: {
      back: "gameUIUnitHPLineBack_color2.png",
      front: "gameUIUnitHPLineFront_color2.png",
      "9scale": false,
    },
    2: {
      back: "gameUIUnitHPLineBack_color2.png",
      front: "gameUIUnitHPLineFront_color2.png",
      "9scale": false,
    },
    3: {
      back: "gameUIUnitHPLineBack_color2.png",
      front: "gameUIUnitHPLineFront_color2.png",
      "9scale": false,
    },
  };
  static OTHER_SKINS = {
    "-1": {
      back: "gameUIHPLineBack_color1.png",
      front: "gameUIHPLineFront_color1.png",
      "9scale": false,
    },
    0: {
      back: "gameUIHPLineBack_color1.png",
      front: "gameUIHPLineFront_color1.png",
      "9scale": false,
    },
    1: {
      back: "gameUIHPLineBack_color2.png",
      front: "gameUIHPLineFront_color2.png",
      "9scale": false,
    },
    2: {
      back: "gameUIHPLineBack_color2.png",
      front: "gameUIHPLineFront_color2.png",
      "9scale": false,
    },
    3: {
      back: "gameUIHPLineBack_color2.png",
      front: "gameUIHPLineFront_color2.png",
      "9scale": false,
    },
  };
  static TIME_TO_ANIM_HP = 0.1;
  static DELAY_TO_SHOW_HP = 50;
}
