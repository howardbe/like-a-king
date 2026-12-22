import { BaseMenu } from "../BaseMenu.js";
import { AppScene } from "../../../main/scene/AppScene.js";
import { GameOverMenuItem } from "./GameOverMenuItem.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { SoundManager, SoundMode } from "../../../sound/SoundManager.js";
import { GameOverMenuButtons } from "./GameOverMenuButtons.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { GameOverMenuHeader } from "./GameOverMenuHeader.js";
import { VersusAnimation } from "../../assets/VersusAnimation.js";
import { UIComEvent } from "../../../com/valsap/ui/UIComEvent.js";
import { TutorialConf } from "../../../tutorial/TutorialConf.js";
import { TutorialManager } from "../../../tutorial/TutorialManager.js";
import { StaticStore } from "../../../com/valsap/net/sources/StaticStore.js";
import { Config } from "../../../collections/Config.js";
import { SoundsCollection } from "../../../collections/sounds/SoundsCollection.js";
import { PostLoader, PostLoaderPack } from "../../loader/PostLoader.js";
import { AppData } from "../../../collections/appData/AppData.js";
import { AdsManager } from "../../../main/ads/AdsManager.js";
import { AdEventConfig } from "../../../main/ads/AdEventConfig.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class GameOverMenu extends BaseMenu {
  async init() {
    await super.init();
    this.shelter = new Sprite(Texture.fromImage("shelter.png"));
    this.shelter.anchor.set(0.5, 0.5);
    this.container.addChild(this.shelter);
    this.buttons = new GameOverMenuButtons(this.container);
    await this.buttons.init().catch((error) => {
      Logger.warn("Init game over buttons error:", error);
    });
    this.header = new GameOverMenuHeader(this.container);
    this.vsAnims = [];
  }
  async loadAssets() {
    return new Promise((resolve) => {
      PostLoader.instance
        .load(PostLoaderPack.basePack, () => {
          resolve();
        })
        .catch((error) => {
          Logger.warn("Post loader start error:", error);
        });
    });
  }
  async prepareData(data) {
    await this.loadAssets();
    await StaticStore.add(
      Config.partLoad ? SoundsCollection.getPack(1) : SoundsCollection.getPack(),
      Config.sourceVer,
      false,
    );
    if (!this.isInit) {
      await this.init();
    }
    this.data = data;
    this.items = [];
    this.fullWidth = 0;
    let player;
    let gameOverMenuItem;
    let team;
    let players = data.players;
    let game = ProcessManager.game;
    let list = [];
    let count = 0;
    data.winners;
    for (let player2 of players) {
      player = game.getPlayer(player2.uid);
      gameOverMenuItem = new GameOverMenuItem(player, player2, !player2.bot);
      this.fullWidth += GameOverMenuItem.WIDTH;
      if (!list[player.team]) {
        list[player.team] = [];
        count++;
      }
      if (player.isOwner) {
        team = player.team;
        this.playerStatus = player2.status;
        list[player.team].unshift(gameOverMenuItem);
      } else {
        list[player.team].push(gameOverMenuItem);
      }
    }
    for (let e of list[team]) {
      this.items.unshift(e);
    }
    for (let e in list) {
      if (e != team) {
        for (let t of list[e]) {
          this.items.push(t);
        }
      }
    }
    this.fullWidth += (count - 1) * GameOverMenuItem.SHIFT;
    await this.header.init(this.playerStatus);
  }
  async show(e) {
    await super.show(e);
    this.data.reason;
    this.header.show(this.fullWidth + 600);
    let item;
    let team;
    let versusAnimation;
    let count = 0.2;
    let c = 0;
    for (let index = 0; index < this.items.length; index++) {
      item = this.items[index];
      if (team) {
        if (team != item.player.team) {
          c += GameOverMenuItem.SHIFT;
          team = item.player.team;
          versusAnimation = new VersusAnimation(this.container);
          await versusAnimation.init().catch((error) => {
            Logger.warn("Init game over vs error:", error);
          });
          versusAnimation.show(c / 2 + index * GameOverMenuItem.WIDTH - this.fullWidth / 2, 0, 2);
          this.vsAnims.push(versusAnimation);
        }
      } else {
        team = item.player.team;
      }
      item.position.set(c + index * GameOverMenuItem.WIDTH - this.fullWidth / 2 + GameOverMenuItem.WIDTH / 2, -300);
      this.container.addChildAt(item, 1);
      item.show(0.7, count);
      count += 0.2;
    }
    SoundManager.playSound(["snd_endBattleJingle"], SoundMode.SOUND, false);
    SoundManager.playSound(["snd_castleFlag"], SoundMode.SOUND, false);
    this.buttons.show();
    this.buttons.exitButton.addListener(UIComEvent.TAP, this.toMenu, this);
    await TutorialManager.trigger(TutorialConf.TUTORIAL_2, TutorialConf.T2_1, {
      btn: this.buttons.exitButton,
    });
  }
  async toMenu() {
    await new Promise((resolve) => {
      if (ProcessManager.user.level >= AppData.instance.adsConfig.interstitialMinLevel) {
        AdsManager.hasInterstitial((t) => {
          if (t) {
            AdsManager.showInterstitial(AdEventConfig.GAME_OVER, () => {
              resolve();
            });
          } else {
            resolve();
          }
        });
      } else {
        resolve();
      }
    });
    await ProcessManager.instance.gameOver(this.data);
  }
  async hide() {
    await super.hide();
    this.header.reset();
    this.buttons.reset();
    this.buttons.exitButton.removeListener(UIComEvent.TAP, this.toMenu, this);
    for (let item of this.items) {
      this.container.removeChild(item);
      item.destroy();
    }
    this.items = [];
    for (let vsAnim of this.vsAnims) {
      vsAnim.destroy();
    }
    this.vsAnims = [];
    delete this.shareData;
  }
  async onResize() {
    await super.onResize();
    this.shelter.width = AppScene.fsWidth;
    this.shelter.height = AppScene.fsHeight;
  }
}
