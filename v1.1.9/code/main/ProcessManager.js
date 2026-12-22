import { GameMode } from "./GameMode.js";
import { Game } from "../game/Game.js";
import { AppMenu } from "../gui/menu/AppMenu.js";
import { GlobalScene } from "./scene/GlobalScene.js";
import { PopupsManager } from "../gui/popups/PopupsManager.js";
import { UserData } from "../collections/user/UserData.js";
import { GlobalTimer } from "./time/GlobalTimer.js";
import { GlobalEvent } from "./GlobalEvent.js";
import { GamePreparing } from "../game/preparing/GamePreparing.js";
import { PopupMode } from "../../../code/gui/popups/PopupMode.js";
import { LocationMode } from "../collections/world/locations/LocationMode.js";
import { ReplaysManager } from "../replays/ReplaysManager.js";
import { SoundManager, SoundMode } from "../sound/SoundManager.js";
import { MessagePopup } from "../gui/popups/templates/MessagePopup.js";
import { LocaleMap } from "../collections/locale/LocaleMap.js";
import { Locale } from "../collections/locale/Locale.js";
import { TutorialManager } from "../tutorial/TutorialManager.js";
import { PostLoader, PostLoaderPack } from "../gui/loader/PostLoader.js";
import { Logger } from "../com/valsap/utils/Logger.js";
import { MainConnection } from "../connect/MainConnection.js";
import { ActionMode } from "../connect/ActionMode.js";
import { NotifyManager } from "./notify/NotifyManager.js";
import { LaunchMonitor } from "../com/valsap/utils/LaunchMonitor.js";
import { ExternalAnalytics } from "../com/valsap/analytics/ExternalAnalytics.js";
import { SocUserGender } from "../soc/SocUserData.js";
import { TutorialConf } from "../tutorial/TutorialConf.js";
import { MapManager } from "../worldMap/MapManager.js";
const EventEmitter = PIXI.utils.EventEmitter;
export class ProcessManager extends EventEmitter {
  constructor() {
    super();
    this.prevMode = GameMode.UNDEFINED;
    this._mode = GameMode.UNDEFINED;
    if (ProcessManager._instance) {
      throw new Error("Error: ProcessManager failed: Use a get method @instance instead creating a new member.");
    }
  }
  static get instance() {
    if (!this._instance) {
      this._instance = new ProcessManager();
    }
    return this._instance;
  }
  async init() {
    if (this.isInit) {
      return;
    }
    this.isInit = true;
    this._appMenu = new AppMenu();
    this._map = new MapManager();
    this.game = new Game(GlobalScene.instance.userContainer);
    this._gamePreparing = new GamePreparing();
    this._replaysManager = new ReplaysManager();
    this._user = new UserData();
    PopupsManager.init(GlobalScene.popupsContainer, GlobalScene.popupsContainerBack);
    GlobalTimer.instance.start();
    if (PIXI.utils.isMobile.any) {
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
    if (!mode) {
      mode = this.prevMode;
    }
    if (this._mode.equals(mode)) {
      return;
    }
    this.prevMode = this._mode;
    this._mode = mode;
    await this._map.changeMode(this._mode);
    NotifyManager.instance.setGameMode(mode).catch((error) => {
      Logger.warn("Notify manager change game mode error:", error);
    });
    await this._appMenu.setGameMode(mode).catch((error2) => {
      Logger.warn("Update menu error:", error2);
    });
    this.emit(GlobalEvent.CHANGE_GAME_MODE, mode);
    if (!this._user.isTutorialDone() && TutorialConf.CLOSED_GAME_MODES.indexOf(mode) != -1) {
      function unnamed() {
        ProcessManager.setPrevMode().catch((error3) => {
          Logger.warn("Set prev tut ver:", error3);
        });
      }
      PopupsManager.addPopup(MessagePopup, PopupMode.QUEUE_PUSH, {
        onConfirm: unnamed,
        onCancel: unnamed,
        message: Locale.getByKey(LocaleMap.TUT_MODE_CLOSED_MESSAGE),
        title: Locale.getByKey(LocaleMap.WARNING),
      });
    }
  }
  static inviteToBattle(p2pFriendly, uid, unnamed) {
    MainConnection.instance.send(ActionMode.INVITE_TO_BATTLE, {
      loc: unnamed,
      to: uid,
      mode: p2pFriendly.id,
    });
  }
  cancelInviting(data) {
    if (this._mode.equals(GameMode.WAITING)) {
      let opponent = this.gamePreparing.opponent;
      if (!opponent) {
        throw new Error("Cancel inviting error dt opponent is null");
      }
      MainConnection.instance.send(ActionMode.REJECT_INVITE_TO_BATTLE, {
        to: opponent,
      });
      this.cancelWaiting();
    } else {
      if (!data) {
        throw new Error("Cancel inviting error dt data is null");
      }
      MainConnection.instance.send(ActionMode.REJECT_INVITE_TO_BATTLE, {
        requested: data.uid,
      });
    }
  }
  cancelWaiting() {
    MainConnection.instance.send(ActionMode.CANCEL_WAITING, {});
  }
  prepareGame(unnamed, unnamed2, opponent) {
    if (this._user.isTutorialAvailable(TutorialConf.TUTORIAL_1.id)) {
      this.gamePrepared(LocationMode.TUTORIAL1, LocationMode.TUTORIAL1.id);
      return;
    } else if (this._user.isTutorialAvailable(TutorialConf.TUTORIAL_4.id)) {
      unnamed = LocationMode.TUTORIAL2;
      unnamed2 = LocationMode.TUTORIAL2.id;
    } else if (this._user.isTutorialAvailable(TutorialConf.TUTORIAL_8.id)) {
      unnamed = LocationMode.TUTORIAL3;
      unnamed2 = LocationMode.TUTORIAL3.id;
    } else if (this._user.isTutorialAvailable(TutorialConf.TUTORIAL_10.id)) {
      unnamed = LocationMode.TUTORIAL4;
      unnamed2 = LocationMode.TUTORIAL4.id;
    }
    PostLoader.instance
      .load(PostLoaderPack.GAME_PACK, () => {
        this.gamePrepared(unnamed, unnamed2, opponent);
      })
      .catch((error) => {
        Logger.warn("Post loader start error:", error);
      });
  }
  gamePrepared(unnamed, unnamed2, opponent) {
    this._gamePreparing.prepare(unnamed, unnamed2, opponent);
    ProcessManager.setMode(GameMode.WAITING).catch((error) => {
      Logger.warn(error);
    });
  }
  createGame(data, unnamed = GameMode.GAME) {
    return this.game.init(data, !unnamed.equals(GameMode.GAME)).catch((error) => {
      Logger.warn("Create game error:", error);
    });
  }
  async startGame(data, mode = GameMode.GAME) {
    SoundManager.instance.removeByMode(SoundMode.MUSIC);
    await this.game.startGame(data);
    this._gamePreparing.destroy();
    await ProcessManager.setMode(mode);
    switch (this.game.structure.mode) {
      case LocationMode.TUTORIAL1:
        await TutorialManager.trigger(TutorialConf.TUTORIAL_1, TutorialConf.T1_1);
        break;
      case LocationMode.TUTORIAL2:
        await TutorialManager.trigger(TutorialConf.TUTORIAL_4, TutorialConf.T4_1);
        break;
      case LocationMode.TUTORIAL3:
      case LocationMode.TUTORIAL4:
        break;
    }
  }
  showGameOver(data) {
    TutorialManager.instance.hide();
    if (this.game.id != data.gid) {
      this.registerGameResult(data).catch((error) => {
        Logger.warn("[BACK] Register game result error:", error);
      });
    } else {
      SoundManager.instance.removeByMode(SoundMode.MUSIC);
      let winners = data.winners;
      this.game.deactivate();
      this.game
        .showGameOver(winners, () => {
          SoundManager.playSound(["snd_endBattleJingle"], SoundMode.SOUND, false);
          data.game = this.game;
          let player = this.game.getPlayer(ProcessManager.user.uid);
          let activeDeck = this._user.decks.getActiveDeck();
          let value = player.team == winners;
          if (!winners) {
          } else if (!this.game.scene.structure.mode.equals(LocationMode.TRAINING)) {
            if (value) {
              activeDeck.wins++;
              if (this.game.scene.structure.mode.equals(LocationMode.TUTORIAL1)) {
                TutorialManager.instance.destroyScript(TutorialConf.TUTORIAL_1);
              } else if (this.game.scene.structure.mode.equals(LocationMode.TUTORIAL2)) {
                TutorialManager.instance.destroyScript(TutorialConf.TUTORIAL_4);
                TutorialManager.instance.destroyScript(TutorialConf.TUTORIAL_6);
              } else if (this.game.scene.structure.mode.equals(LocationMode.TUTORIAL3)) {
                TutorialManager.instance.destroyScript(TutorialConf.TUTORIAL_8);
                TutorialManager.instance.destroyScript(TutorialConf.TUTORIAL_9);
              } else if (this.game.scene.structure.mode.equals(LocationMode.TUTORIAL4)) {
                TutorialManager.instance.destroyScript(TutorialConf.TUTORIAL_10);
              }
            } else {
              activeDeck.loses++;
            }
          }
          switch (this.game.structure.mode) {
            case LocationMode.TUTORIAL1:
              ExternalAnalytics.send(
                "trainer 1",
                {
                  result: value ? "win" : "lose",
                },
                SocUserGender.MALE,
              );
              break;
            case LocationMode.TUTORIAL2:
              ExternalAnalytics.send(
                "trainer 2",
                {
                  result: value ? "win" : "lose",
                },
                SocUserGender.MALE,
              );
              break;
            case LocationMode.TUTORIAL3:
              ExternalAnalytics.send(
                "trainer 3",
                {
                  result: value ? "win" : "lose",
                },
                SocUserGender.MALE,
              );
              break;
            case LocationMode.TUTORIAL4:
              ExternalAnalytics.send(
                "trainer 4",
                {
                  result: value ? "win" : "lose",
                },
                SocUserGender.MALE,
              );
              break;
          }
          this.appMenu.gameOverMenu.initData(data).then(() => {
            ProcessManager.setMode(GameMode.GAME_OVER).catch((error2) => {
              Logger.warn(error2);
            });
          });
        })
        .catch((error3) => {
          Logger.warn("Game over error:", error3);
        });
    }
  }
  async gameOver(data) {
    SoundManager.playSound(["music_mainMenu1"], SoundMode.MUSIC, true);
    if (this.game.scene.structure.mode.equals(LocationMode.P2P)) {
      let player;
      for (let playerKey in this.game.players) {
        player = this.game.getPlayer(playerKey);
        if (!player.isOwner) {
          this._user.addToStory(playerKey);
        }
      }
    }
    await ProcessManager.setMode(GameMode.MENU_BATTLE);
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
      let gameResult = player.gameResult;
      if (!gameResult) {
        return;
      }
      if (gameResult.trophy) {
        ProcessManager.user.appendTrophy(gameResult.trophy);
      }
      if (gameResult.loot) {
        let data2 = ProcessManager.user.loots.addLoot(gameResult.loot);
        await this._appMenu.homeMenu.loots.addBox(data2, true);
      } else if (this.game.structure.mode.equals(LocationMode.TUTORIAL2)) {
        await TutorialManager.trigger(TutorialConf.TUTORIAL_6, TutorialConf.T6_1);
      } else if (this.game.structure.mode.equals(LocationMode.TUTORIAL3)) {
        await TutorialManager.trigger(TutorialConf.TUTORIAL_9, TutorialConf.T9_1);
      }
    }
  }
  async cancelGame() {
    await this.game.destroy();
    this._gamePreparing.destroy();
    SoundManager.instance.removeByMode(SoundMode.MUSIC);
    SoundManager.playSound(["music_mainMenu1"], SoundMode.MUSIC, true);
    await ProcessManager.setMode(GameMode.MENU_BATTLE);
    await MainConnection.instance.connectMain();
    PopupsManager.addPopup(MessagePopup, PopupMode.POPUP, {
      title: Locale.getByKey(LocaleMap.WARNING),
      message: Locale.getByKey(LocaleMap.GAME_CANCELED),
    });
  }
  showReplay(unnamed) {
    this._replaysManager.start(unnamed).catch((error) => {
      Logger.warn("Show replay error:", error);
    });
  }
  async exitReplay() {
    this._replaysManager.destroy();
    await this.game.destroy();
    await ProcessManager.setMode(GameMode.MENU_BATTLE);
  }
  async showLoot(unnamed) {
    let loot = unnamed.loot;
    for (let resource of loot.resources) {
      ProcessManager.user.resources.append(resource.id, resource.count);
    }
    for (let card of loot.cards) {
      ProcessManager.user.cards.addExpToCard(card.id, card.count);
    }
    if (loot.card) {
      ProcessManager.user.cards.addExpToCard(loot.card.id, loot.card.count);
    }
    await ProcessManager.setMode(GameMode.MENU_OPEN_LOOT);
    this._appMenu.openLootMenu.showData(unnamed).catch((error) => {
      Logger.warn("Show loot error:", error);
    });
  }
  activate() {
    if (this.isActive) {
      return;
    }
    this.isActive = true;
    if (!this.isInit) {
      return;
    }
    GlobalScene.instance.addListener(GlobalEvent.RESIZE, this.onResize, this);
    if (PIXI.utils.isMobile.any) {
      if (MainConnection.instance.isExpired()) {
        setTimeout(ProcessManager.onReload, 300);
      } else {
        SoundManager.instance.muteAll(false).catch((error) => {
          Logger.warn("Sound mute error:", error);
        });
        GlobalScene.instance.app.start();
      }
    }
  }
  deactivate() {
    if (!this.isActive) {
      return;
    }
    this.isActive = false;
    if (!this.isInit) {
      return;
    }
    GlobalScene.instance.removeListener(GlobalEvent.RESIZE, this.onResize, this);
    if (PIXI.utils.isMobile.any) {
      if (ProcessManager.instance.gameMode.equals(GameMode.WAITING)) {
        this.cancelWaiting();
      }
      SoundManager.instance.muteAll(true).catch((error) => {
        Logger.warn("Sound mute error:", error);
      });
      GlobalScene.instance.app.stop();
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
    if (ProcessManager.instance.isInit && GlobalScene.isFS) {
      GlobalScene.instance.onFS();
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
  get gameMode() {
    return this._mode;
  }
  get appMenu() {
    return this._appMenu;
  }
  get map() {
    return this._map;
  }
  get replaysManager() {
    return this._replaysManager;
  }
}
