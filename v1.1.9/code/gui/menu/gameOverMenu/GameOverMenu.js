import { BaseMenu } from "../BaseMenu.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { GameOverMenuItem } from "./GameOverMenuItem.js";
import { GameConfig } from "../../../game/GameConfig.js";
import { AppMenu } from "../AppMenu.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { TextButton } from "../../../../../code/com/valsap/ui/TextButton.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
import { GameOverSplashScreen } from "./GameOverSplashScreen.js";
import { ShareButton } from "../../assets/ShareButton.js";
import * as sprintf from "sprintf";
import { LocationMode } from "../../../collections/world/locations/LocationMode.js";
import { SoundManager, SoundMode } from "../../../sound/SoundManager.js";
import { ShareStructure } from "../../../collections/shares/ShareStructure.js";
import { Collections } from "../../../collections/Collections.js";
import { TutorialManager } from "../../../tutorial/TutorialManager.js";
import { TutorialConf } from "../../../tutorial/TutorialConf.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
export class GameOverMenu extends BaseMenu {
  async init() {
    await super.init();
    this.shelter = new Sprite(Texture.fromImage("shelter.png"));
    this.shelter.anchor.set(0.5, 0.5);
    this.container.addChild(this.shelter);
    this.items = [];
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("greenButton.png"), 27, 27, 27, 27);
    nineSlicePlane.width = 260;
    nineSlicePlane.height = 100;
    this.exitButton = new TextButton(nineSlicePlane);
    this.exitButton.attachSound("snd_clickBase");
    this.exitButton.label = Locale.getByKey(LocaleMap.GAME_OVER_EXIT);
    this.exitButton.view.position.set(0, GlobalScene.centerY - AppMenu.BORDER.height - this.exitButton.view.height);
    this.container.addChild(this.exitButton.view);
    nineSlicePlane = new NineSlicePlane(Texture.fromImage("blueButton.png"), 27, 27, 27, 27);
    nineSlicePlane.width = 260;
    nineSlicePlane.height = 100;
    this.replayButton = new TextButton(nineSlicePlane);
    this.replayButton.attachSound("snd_clickBase");
    this.replayButton.label = Locale.getByKey(LocaleMap.GAME_OVER_REPLAY);
    this.replayButton.view.position.set(0, this.exitButton.view.y - 115);
    this.container.addChild(this.replayButton.view);
    this.shareButton = new ShareButton(0.8);
    this.shareButton.position.set(0, this.replayButton.view.y - 150);
    this.container.addChild(this.shareButton);
    this.splash = new GameOverSplashScreen(this.container);
  }
  async initData(data) {
    if (!this.isInit) {
      await this.init();
    }
    this.data = data;
    let game = ProcessManager.game;
    let player;
    let gameOverMenuItem;
    player = game.getPlayer(ProcessManager.user.uid);
    let winners = data.winners;
    let share = Collections.shares.getById(ShareStructure.WIN);
    if (winners == player.team) {
      this.shareData = {
        uid: ProcessManager.user.uid,
        title: Locale.getByKey(share.title),
        img: share.src,
      };
    }
    let players = data.players;
    for (let player2 of players) {
      player = game.getPlayer(player2.uid);
      if (player.uid == GameConfig.NEUTRAL_UID) {
        continue;
      }
      gameOverMenuItem = new GameOverMenuItem(player, player2.gameResult, player.team == winners, !player2.bot);
      if (player.isOwner) {
        this.playerData = player2;
        this.playerData.win = winners == this.playerData.team;
        this.items.unshift(gameOverMenuItem);
      } else {
        if (this.shareData) {
          this.shareData.message = sprintf.sprintf(Locale.getByKey(share.message), player.playerName);
        }
        this.items.push(gameOverMenuItem);
      }
    }
  }
  async toMenu() {
    await ProcessManager.instance.gameOver(this.data);
  }
  async showReplay() {
    let unnamed = ProcessManager.game.saveGame();
    await ProcessManager.instance.gameOver(this.data);
    ProcessManager.instance.showReplay(unnamed);
  }
  async show(unnamed) {
    await super.show(unnamed);
    this.replayButton.view.visible = this.exitButton.view.visible = false;
    this.splash.show(
      this.data.byTime ? Locale.getByKey(LocaleMap.GAME_OVER_TIME_OVER) : Locale.getByKey(LocaleMap.GAME_OVER_TITLE),
      this.onSplashComplete.bind(this),
    );
  }
  async onSplashComplete() {
    const value = 800;
    let count = 0;
    let item;
    for (let index = 0; index < this.items.length; index++) {
      item = this.items[index];
      item.position.set(index * value - (this.items.length * value) / 2 + value / 2, -GlobalScene.centerY);
      this.container.addChild(item);
      item.show(0.7, count);
      count += 0.2;
    }
    SoundManager.playSound(["snd_castleFlag"], SoundMode.SOUND, false);
    setTimeout(this.onShowComplete.bind(this), 1000);
  }
  async onShowComplete() {
    if (
      !ProcessManager.game.scene.structure.mode.equals(LocationMode.TUTORIAL1) &&
      !ProcessManager.game.scene.structure.mode.equals(LocationMode.TUTORIAL2) &&
      !ProcessManager.game.scene.structure.mode.equals(LocationMode.TUTORIAL3)
    ) {
      if (this.shareData != null) {
        this.container.addChild(this.shareButton);
        this.shareButton.show(this.shareData, 0.4);
      }
      this.replayButton.view.visible = true;
      this.replayButton.addListener(UIComEvent.TAP, this.showReplay, this);
    }
    this.exitButton.view.visible = true;
    this.exitButton.addListener(UIComEvent.TAP, this.toMenu, this);
    await TutorialManager.trigger(TutorialConf.TUTORIAL_2, TutorialConf.T2_1, {
      btn: this.exitButton,
    });
  }
  async hide() {
    await super.hide();
    this.clear();
    this.shareButton.hide();
    this.replayButton.removeListener(UIComEvent.TAP, this.showReplay, this);
    this.exitButton.removeListener(UIComEvent.TAP, this.toMenu, this);
  }
  clear() {
    for (let item of this.items) {
      this.container.removeChild(item);
      item.destroy();
    }
    this.items = [];
    delete this.shareData;
  }
  async onResize() {
    await super.onResize();
    this.shelter.width = GlobalScene.fsWidth;
    this.shelter.height = GlobalScene.fsHeight;
  }
}
