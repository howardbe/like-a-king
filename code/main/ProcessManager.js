import { AppMode } from "./AppMode.js";
import { Game } from "../game/Game.js";
import { AppMenu } from "../gui/menu/AppMenu.js";
import { AppScene } from "./scene/AppScene.js";
import { PopupsManager } from "../gui/popups/PopupsManager.js";
import { UserData } from "../collections/user/UserData.js";
import { GlobalTimer } from "./time/GlobalTimer.js";
import { GlobalEvent } from "./GlobalEvent.js";
import { GamePreparing } from "../game/preparing/GamePreparing.js";
import { SoundManager, SoundMode } from "../sound/SoundManager.js";
import { TutorialManager } from "../tutorial/TutorialManager.js";
import { Logger } from "../com/valsap/utils/Logger.js";
import { LaunchMonitor } from "../com/valsap/utils/LaunchMonitor.js";
import { TutorialConf } from "../tutorial/TutorialConf.js";
import { MapManager } from "../worldMap/MapManager.js";
import { Collections } from "../collections/Collections.js";
import { UserLootOpened } from "../collections/user/userLoots/UserLoots.js";
import { PlayerStatus } from "../game/data/PlayerStatus.js";
import { CampaignsCollection } from "../collections/campaigns/CampaignsCollection.js";
import { AdsManager } from "./ads/AdsManager.js";
import { Analytics } from "./Analytics.js";
import { SocProvider } from "../com/valsap/soc/SocProvider.js";
const EventEmitter = PIXI.utils.EventEmitter;
export class ProcessManager extends EventEmitter {
  constructor() {
    super();
    this.prevMode = AppMode.UNDEFINED;
    this._mode = AppMode.UNDEFINED;
    if (ProcessManager._instance) {
      throw new Error("Error: ProcessManager failed: Use a get method @instance instead creating a new member.");
    }
  }
  static get instance() {
    this._instance ||= new ProcessManager();
    return this._instance;
  }
  async init() {
    if (!this.isInit) {
      this.isInit = true;
      this._appMenu = new AppMenu();
      this._map = new MapManager();
      this.game = new Game(AppScene.instance.userContainer);
      this._gamePreparing = new GamePreparing();
      this._user = new UserData();
      PopupsManager.init(AppScene.popupsContainer, AppScene.popupsContainerBack);
      GlobalTimer.instance.start();
      LaunchMonitor.instance.addListener(LaunchMonitor.ACTIVATE, this.activate, this);
      LaunchMonitor.instance.addListener(LaunchMonitor.DEACTIVATE, this.deactivate, this);
    }
  }
  static setMode(mode) {
    return this._instance.setMode(mode);
  }
  static setPrevMode() {
    return this._instance.setMode();
  }
  async setMode(mode) {
    mode ||= this.prevMode;
    if (!this._mode.equals(mode)) {
      this.prevMode = this._mode;
      this._mode = mode;
      await this._appMenu.setGameMode(mode).catch((error) => {
        Logger.warn("Update menu error:", error);
      });
      this.emit(GlobalEvent.CHANGE_MODE, mode);
      await this._map.changeMode(this._mode);
    }
  }
  async prepareScenary(level, mode) {
    await this._gamePreparing
      .prepareScenary(level, mode)
      .catch((error) => Logger.warn("Error prepare Scenary game:", error));
  }
  showGameOver(data) {
    TutorialManager.instance.hide();
    this.game.deactivate();
    this.game
      .showGameOver(data, () => {
        let player = this.game.getPlayer(ProcessManager.user.uid);
        if (
          this.game.mode.isTutorial() &&
          (player.getStatus() == PlayerStatus.WIN || player.getStatus() == PlayerStatus.WIN_TIME)
        ) {
          switch (this.game.scenary.id) {
            case CampaignsCollection.TUTORIAL_1:
              TutorialManager.instance.destroyScript(TutorialConf.TUTORIAL_1);
              break;
            case CampaignsCollection.TUTORIAL_2:
              TutorialManager.instance.destroyScript(TutorialConf.TUTORIAL_4);
              TutorialManager.instance.destroyScript(TutorialConf.TUTORIAL_6);
              break;
            case CampaignsCollection.TUTORIAL_3:
              TutorialManager.instance.destroyScript(TutorialConf.TUTORIAL_8);
              TutorialManager.instance.destroyScript(TutorialConf.TUTORIAL_9);
              break;
            case CampaignsCollection.TUTORIAL_4:
              TutorialManager.instance.destroyScript(TutorialConf.TUTORIAL_10);
          }
        }
        this.appMenu.gameOverMenu.prepareData(data).then(() => {
          ProcessManager.setMode(AppMode.GAME_OVER).catch((error) => {
            Logger.warn(error);
          });
        });
      })
      .catch((error2) => {
        Logger.warn("Game over error:", error2);
      });
  }
  async gameOver(data, t = true) {
    if (t) {
      SoundManager.instance.removeByMode(SoundMode.MUSIC);
      SoundManager.playSound(["music_mainMenu1"], SoundMode.MUSIC, true);
      await ProcessManager.setMode(AppMode.MENU_BATTLE);
    }
    await this.registerGameResult(data).catch((error) => {
      Logger.warn("Register game result error:", error);
    });
    await this.game.destroy();
  }
  async registerGameResult(data) {
    if (!data || !data.players) {
      return;
    }
    let player;
    for (player of data.players) {
      if (player.uid == this._user.uid) {
        break;
      }
    }
    if (player) {
      let result = player.result;
      if (!result) {
        return;
      }
      switch (player.status) {
        case PlayerStatus.WIN:
        case PlayerStatus.WIN_TIME:
          this._user.states.onWin();
          Analytics.happyTime(0.2);
          break;
        case PlayerStatus.LOSE_TIME:
        case PlayerStatus.LOSE_LEAVE:
        case PlayerStatus.LOSE:
          this._user.states.onLose();
      }
      this._user.states.incTotal();
      if (result.season) {
        await this._user.season.update(result.season);
      }
      if (result.loot) {
        let data2 = ProcessManager.user.loots.addLoot(result.loot, true);
        await this._appMenu.homeMenu.loots.addBox(data2, true);
      }
      if (result.extra) {
        ProcessManager.user.loots.addToOpen(new UserLootOpened(result.extra));
      }
      if (result.trophy) {
        ProcessManager.user.appendTrophy(result.trophy);
        SocProvider.operator.setLeaderboard("score", this._user.trophy);
      }
      if (this.game.isTutorial(CampaignsCollection.TUTORIAL_2)) {
        await TutorialManager.trigger(TutorialConf.TUTORIAL_6, TutorialConf.T6_1);
      } else if (this.game.isTutorial(CampaignsCollection.TUTORIAL_3)) {
        await TutorialManager.trigger(TutorialConf.TUTORIAL_9, TutorialConf.T9_1);
      }
    }
  }
  async showLoot(e) {
    let loot = e.loot;
    if (loot.race) {
      Collections.races.getById(loot.race);
    }
    let card;
    let analyticsCategory = e.analyticsCategory ? e.analyticsCategory : "reward";
    let n = e.analyticsId ? e.analyticsId : undefined;
    for (let resource of loot.resources) {
      ProcessManager.user.resources.append(resource.id, resource.count, analyticsCategory, n);
    }
    for (let card2 of loot.cards) {
      card = Collections.cards.getById(card2.id);
      ProcessManager.user.cards.addExpToCard(card.id, card2.count);
    }
    if (loot.card) {
      card = Collections.cards.getById(loot.card.id);
      ProcessManager.user.cards.addExpToCard(card.id, loot.card.count);
    }
    await ProcessManager.setMode(AppMode.MENU_OPEN_LOOT);
    this._appMenu.openLootMenu.showData(e).catch((error) => {
      Logger.warn("Show loot error:", error);
    });
  }
  activate() {
    if (!AdsManager.instance.locked && !this.isActive) {
      this.isActive = true;
      if (this.isInit) {
        AppScene.instance.addListener(GlobalEvent.RESIZE, this.onResize, this);
        document.addEventListener("backbutton", this.onBack.bind(this), false);
        AppScene.instance.scene.start();
        SoundManager.instance.muteAll(false).catch((error) => {
          Logger.warn("Sound mute error:", error);
        });
      }
    }
  }
  deactivate() {
    if (this.isActive) {
      this.isActive = false;
      if (this.isInit) {
        AppScene.instance.removeListener(GlobalEvent.RESIZE, this.onResize, this);
        document.removeEventListener("backbutton", this.onBack.bind(this), false);
        AppScene.instance.scene.stop();
        SoundManager.instance.muteAll(true).catch((error) => {
          Logger.warn("Sound mute error:", error);
        });
      }
    }
  }
  onBack() {
    this.emit(GlobalEvent.BACK_BUTTON);
    if (ProcessManager.CLOSE_ABLE_MODES.indexOf(this.mode) != -1 && navigator && navigator.app) {
      navigator.app.exitApp();
    }
  }
  onResize() {
    this._appMenu.onResize().catch((error) => {
      Logger.warn("Resize menu error:", error);
    });
    this._map.onResize();
    PopupsManager.instance.onResize();
  }
  static onReload() {
    if (ProcessManager.instance.isInit && AppScene.isFS) {
      AppScene.instance.onFS();
    }
    location.reload();
  }
  static get user() {
    return ProcessManager.instance._user;
  }
  static get game() {
    return ProcessManager.instance.game;
  }
  get gamePreparing() {
    return this._gamePreparing;
  }
  get mode() {
    return this._mode;
  }
  get appMenu() {
    return this._appMenu;
  }
  get map() {
    return this._map;
  }
  static CLOSE_ABLE_MODES = [AppMode.MENU_BATTLE];
}
