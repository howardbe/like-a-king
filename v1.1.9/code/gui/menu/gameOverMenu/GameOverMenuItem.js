import { Fonts } from "../../../collections/fonts/Fonts.js";
import { GameConfig } from "../../../game/GameConfig.js";
import { ChestBase } from "../../assets/chest/ChestBase.js";
import { Collections } from "../../../collections/Collections.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { ChestState } from "../../assets/chest/ChestState.js";
import { Button } from "../../../com/valsap/ui/Button.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
import { PopupsManager } from "../../popups/PopupsManager.js";
import { MessagePopup } from "../../popups/templates/MessagePopup.js";
import { PopupMode } from "../../../../../code/gui/popups/PopupMode.js";
import * as sprintf from "sprintf";
import { MainConnection } from "../../../connect/MainConnection.js";
import { ActionMode } from "../../../connect/ActionMode.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { LocationMode } from "../../../collections/world/locations/LocationMode.js";
const Container = PIXI.Container;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
const Back = gsap.Back;
const BitmapText = PIXI.extras.BitmapText;
const Sprite = PIXI.Sprite;
export class GameOverMenuItem extends Container {
  constructor(playerData, gameResult, unnamed, invitable) {
    super();
    this.invitable = invitable;
    this.playerData = playerData;
    this.back = new NineSlicePlane(
      Texture.fromImage(playerData.isOwner ? "gameOver_blueBack.png" : "gameOver_redBack.png"),
      10,
      110,
      10,
      308,
    );
    this.back.pivot.set(this.back.width / 2, 27.5);
    this.addChild(this.back);
    this.infoContainer = new Container();
    this.infoContainer.y = 300;
    this.addChild(this.infoContainer);
    let sprite = new Sprite(Texture.fromImage("lightAsset"));
    sprite.width = 1000;
    sprite.height = 800;
    sprite.anchor.set(0.5, 0.5);
    sprite.y = -80;
    sprite.tint = GameConfig.COLORS_UI[playerData.color];
    this.infoContainer.addChild(sprite);
    if (unnamed) {
      let sprite4;
      for (let index = 0; index < 6; index++) {
        sprite4 = new Sprite(Texture.fromImage("gameOver_winRay.png"));
        sprite4.anchor.set(0.5, 1);
        sprite4.rotation = ((index * 30 - 75) * Math.PI) / 180;
        sprite4.tint = GameConfig.COLORS_UI[playerData.color];
        this.infoContainer.addChild(sprite4);
      }
    } else {
      let sprite5 = new Sprite(Texture.fromImage("gameOver_loseCrownBack.png"));
      sprite5.anchor.set(0.5, 0.5);
      sprite5.y = -50;
      this.infoContainer.addChild(sprite5);
    }
    let sprite2 = new Sprite(Texture.fromImage(playerData.isOwner ? "titleBackBlue.png" : "titleBackRed.png"));
    sprite2.anchor.set(0.5, 0.5);
    sprite2.y = 60;
    this.infoContainer.addChild(sprite2);
    let sprite3;
    if (unnamed) {
      sprite3 = new Sprite(Texture.fromImage("gameOver_winCrown.png"));
      this.infoContainer.addChild(sprite3);
      let bitmapText4 = new BitmapText(Locale.getByKey(LocaleMap.GAME_OVER_WINNER), Fonts.GAME_OVER_TITLE_WIN);
      bitmapText4.anchor = 0.5;
      this.infoContainer.addChild(bitmapText4);
    } else {
      sprite3 = new Sprite(Texture.fromImage("gameOver_loseCrown.png"));
      this.infoContainer.addChild(sprite3);
    }
    sprite3.anchor.set(0.5, 0.5);
    sprite3.position.y = -100;
    let bitmapText = new BitmapText(playerData.playerName, Fonts.GAME_OVER_NAME);
    bitmapText.anchor = 0.5;
    bitmapText.y = 60;
    this.infoContainer.addChild(bitmapText);
    if (
      GameOverMenuItem.INVITE_MODES.indexOf(ProcessManager.game.structure.mode) != -1 &&
      ProcessManager.user.social.isInviteAble(playerData.uid)
    ) {
      this.inviteBtn = new Button(new Sprite(Texture.fromImage("inviteFriendIconBtn.png")));
      this.inviteBtn.view.position.set(230, bitmapText.y + 5);
      this.inviteBtn.attachSound("snd_clickBase");
      this.infoContainer.addChild(this.inviteBtn.view);
      this.inviteBtn.addListener(UIComEvent.TAP, this.onInvite, this);
    }
    if (!gameResult) {
      return;
    }
    if (gameResult.hasOwnProperty("trophy")) {
      let sprite6 = new Sprite(Texture.fromImage("gameOver_trophyBack.png"));
      sprite6.anchor.set(0.5, 0.5);
      sprite6.y = 520;
      this.infoContainer.addChild(sprite6);
      let sprite7 = new Sprite(Texture.fromImage("userMenu_trophyButton_icon.png"));
      sprite7.anchor.set(0.3, 0.5);
      sprite7.position.set(-sprite6.width / 2, sprite6.y - 10);
      sprite7.scale.set(1.2, 1.2);
      this.infoContainer.addChild(sprite7);
      let unnamed2 = unnamed ? "+" + gameResult.trophy : gameResult.trophy.toString();
      let bitmapText5 = new BitmapText(unnamed2, Fonts.GAME_OVER_TROPHY);
      bitmapText5.anchor = 0.5;
      bitmapText5.y = sprite6.y - 20;
      this.infoContainer.addChild(bitmapText5);
    }
    if (!playerData.isOwner || !gameResult.loot) {
      return;
    }
    sprite = new Sprite(Texture.fromImage("lightAsset"));
    sprite.width = 800;
    sprite.height = 400;
    sprite.anchor.set(0.5, 0.5);
    sprite.y = 350;
    sprite.tint = GameConfig.COLORS_UI[playerData.color];
    this.infoContainer.addChildAt(sprite, 0);
    let bitmapText2 = new BitmapText(Locale.getByKey(LocaleMap.GAME_OVER_PRIZE), Fonts.GAME_OVER_PRIZE_DESC);
    bitmapText2.anchor = 0.5;
    bitmapText2.y = 190;
    this.infoContainer.addChild(bitmapText2);
    let loot = Collections.loots.getById(gameResult.loot.box);
    this.box = new ChestBase(loot);
    this.box.y = 420;
    this.box.setState(ChestState.LOCKED);
    this.infoContainer.addChild(this.box);
    let bitmapText3 = new BitmapText(loot.name, Fonts.GAME_OVER_LOOT_NAME);
    bitmapText3.anchor = 0.5;
    bitmapText3.y = 410;
    this.infoContainer.addChild(bitmapText3);
  }
  onInvite() {
    if (!this.invitable) {
      PopupsManager.addPopup(MessagePopup, PopupMode.QUEUE_PUSH, {
        title: Locale.getByKey(LocaleMap.WARNING),
        message: sprintf.sprintf(Locale.getByKey(LocaleMap.INVITE_ALLY_DONE), this.playerData.playerName),
        button: Locale.getByKey(LocaleMap.OK),
      });
    } else {
      MainConnection.instance.send(ActionMode.INVITE_FRIEND, {
        uid: this.playerData.uid,
      });
    }
    this.inviteBtn.removeListener(UIComEvent.TAP, this.onInvite, this);
    this.infoContainer.removeChild(this.inviteBtn.view);
  }
  show(unnamed, unnamed2) {
    this.alpha = 0;
    TweenLite.to(this, 0.2, {
      delay: unnamed2,
      alpha: 1,
    });
    TweenLite.to(this.back, unnamed, {
      ease: Back.easeOut.config(3),
      delay: unnamed2,
      height: 1060,
    });
    TweenLite.to(this.infoContainer, unnamed, {
      delay: unnamed2,
      alpha: 1,
    });
  }
  destroy() {
    if (this.inviteBtn) {
      this.inviteBtn.removeListener(UIComEvent.TAP, this.onInvite, this);
    }
    TweenLite.killTweensOf(this.back);
    TweenLite.killTweensOf(this.infoContainer);
    this.removeChildren();
    super.destroy();
  }
  static INVITE_MODES = [LocationMode.P2P, LocationMode.P2P_FRIENDLY, LocationMode.ARENA];
}
