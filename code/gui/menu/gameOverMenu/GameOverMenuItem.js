import { Fonts } from "../../../collections/fonts/Fonts.js";
import { ChestState } from "../../assets/chest/ChestState.js";
import { ChestBase } from "../../assets/chest/ChestBase.js";
import { Collections } from "../../../collections/Collections.js";
import { Character } from "../../assets/character/Character.js";
import { StaticStore } from "../../../com/valsap/net/sources/StaticStore.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { PlayerStatus } from "../../../game/data/PlayerStatus.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
const Container = PIXI.Container;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
const Back = gsap.Back;
const BitmapText = PIXI.extras.BitmapText;
const Sprite = PIXI.Sprite;
const Spine = PIXI.spine.Spine;
export class GameOverMenuItem extends Container {
  constructor(player, player2, l) {
    super();
    this.player = player;
    this.status = player2.status;
    let back;
    let colorConfItem = GameOverMenuItem.COLOR_CONF[player.color];
    let T =
      this.status == PlayerStatus.LOSE ||
      this.status == PlayerStatus.LOSE_LEAVE ||
      this.status == PlayerStatus.LOSE_TIME;
    back = T ? "gameOver_grayBack.png" : colorConfItem.back;
    this.back = new NineSlicePlane(Texture.fromImage(back), 10, 67, 10, 220);
    this.back.pivot.set(this.back.width / 2, 27.5);
    this.addChild(this.back);
    this.infoContainer = new Container();
    this.infoContainer.y = 300;
    this.addChild(this.infoContainer);
    let sprite = new Sprite(Texture.fromImage("lightAsset.png"));
    sprite.width = 360;
    sprite.height = 700;
    sprite.anchor.set(0.5, 0.4);
    sprite.tint = T ? 4670054 : colorConfItem.tint;
    this.infoContainer.addChild(sprite);
    let bitmapText = new BitmapText(
      player.isOwner ? Locale.getByKey(LocaleMap.YOU) : player.playerName,
      Fonts.GAME_OVER_NAME,
    );
    bitmapText.anchor = 0.5;
    bitmapText.y = -250;
    bitmapText.tint = colorConfItem.tint;
    this.infoContainer.addChild(bitmapText);
    let king = Collections.kings.getById(player.king);
    let spine = new Spine(StaticStore.getResource("king").spineData);
    spine.skeleton.setSkinByName(king.skin);
    this.king = new Character(spine);
    this.king.y = -30;
    this.infoContainer.addChild(this.king);
    if (this.status == PlayerStatus.TIE) {
      this.king.setState(king.idleState);
    } else if (T) {
      this.king.setState(king.defeatState);
    } else {
      this.king.setState(king.danceState);
    }
    let result = player2.result;
    if (result && this.player.isOwner) {
      let coins = result.loot ? result.loot.box : result.extra;
      if (coins) {
        let loot = Collections.loots.getById(coins);
        if (loot.loot && loot.loot.card);
        else {
          this.box = new ChestBase(loot);
          this.box.setState(ChestState.LOCKED);
          this.box.play();
          this.box.scale.set(0.7);
          this.box.position.set(60, 200);
          this.infoContainer.addChild(this.box);
          let bitmapText2 = new BitmapText(loot.name, Fonts.GAME_OVER_LOOT_NAME);
          bitmapText2.anchor = 0.5;
          bitmapText2.y = this.box.y + 10;
          this.infoContainer.addChild(bitmapText2);
        }
      }
      if (result.trophy) {
        let sprite2 = new Sprite(Texture.fromImage("gameOver_trophyBack.png"));
        sprite2.anchor.set(0.5, 0.5);
        sprite2.y = 300;
        this.infoContainer.addChild(sprite2);
        let sprite3 = new Sprite(Texture.fromImage("yellowCrown.png"));
        sprite3.position.set(-130, sprite2.y - 45);
        this.infoContainer.addChild(sprite3);
        let s = T ? result.trophy.toString() : "+" + result.trophy;
        let bitmapText3 = new BitmapText(s, Fonts.GAME_OVER_TROPHY);
        bitmapText3.anchor = 0.5;
        bitmapText3.y = sprite2.y - 10;
        this.infoContainer.addChild(bitmapText3);
      }
    }
  }
  show(e, t) {
    this.alpha = 0;
    TweenLite.to(this, 0.2, {
      delay: t,
      alpha: 1,
    });
    TweenLite.to(this.back, e, {
      ease: Back.easeOut.config(3),
      delay: t,
      height: 830,
    });
    TweenLite.to(this.infoContainer, e, {
      delay: t,
      alpha: 1,
    });
    if (this.king) {
      this.king.show().catch((error) => {
        Logger.warn(error);
      });
    }
  }
  destroy() {
    if (this.box) {
      this.box.destroy().catch((error) => Logger.warn(error));
    }
    if (this.king) {
      this.king.destroy().catch((error2) => {
        Logger.warn(error2);
      });
    }
    TweenLite.killTweensOf(this.back);
    TweenLite.killTweensOf(this.infoContainer);
    this.removeChildren();
    super.destroy();
  }
  static WIDTH = 350;
  static SHIFT = 50;
  static COLOR_CONF = {
    0: {
      back: "gameOver_blueBack.png",
      tint: 7990527,
    },
    1: {
      back: "gameOver_redBack.png",
      tint: 16718876,
    },
    2: {
      back: "gameOver_violetBack.png",
      tint: 16751340,
    },
    3: {
      back: "gameOver_yellowBack.png",
      tint: 16773422,
    },
    "-1": {
      back: "gameOver_grayBack.png",
    },
  };
}
export class GameOverMenuItemState {
  static TIE = 0;
  static LOSE = 1;
}
