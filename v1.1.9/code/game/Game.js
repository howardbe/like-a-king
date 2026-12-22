import { Scene } from "./scene/Scene.js";
import { SceneEvent } from "../../../code/game/events/SceneEvent.js";
import { ProcessManager } from "../main/ProcessManager.js";
import { PlayerData } from "./PlayerData.js";
import { WaysManager } from "./ways/WaysManager.js";
import { Collections } from "../collections/Collections.js";
import { GameActionMode } from "./manage/GameActionMode.js";
import { GameActionData } from "./manage/GameActionData.js";
import { ControlsManager } from "./controls/ControlsManager.js";
import { GameItemState } from "./scene/items/GameItemState.js";
import { CardType } from "../collections/world/cards/CardType.js";
import { GameEvent } from "../../../code/game/events/GameEvent.js";
import { Fonts } from "../collections/fonts/Fonts.js";
import { Locale } from "../collections/locale/Locale.js";
import { LocaleMap } from "../collections/locale/LocaleMap.js";
import { GameActionsQueue } from "./GameActionsQueue.js";
import { ReplayStructure } from "../collections/replays/ReplayStructure.js";
import { GameMode } from "../main/GameMode.js";
import { Logger } from "../com/valsap/utils/Logger.js";
import { SoundManager, SoundMode } from "../sound/SoundManager.js";
import { GlobalTimer } from "../main/time/GlobalTimer.js";
import { GameConfig } from "./GameConfig.js";
const EventEmitter = PIXI.utils.EventEmitter;
export class Game extends EventEmitter {
  constructor(container) {
    super();
    this.curTime = 0;
    this.sessionTime = 0;
    this.container = container;
    this.scene = new Scene();
    this.controlsManager = new ControlsManager();
    this.waysManager = new WaysManager();
    this.actionsQueue = new GameActionsQueue(this);
    this.getNextTick = this.getNextTick.bind(this);
    this.onTick = this.onTick.bind(this);
  }
  async init(data, isReplay = false) {
    this.currentWinners;
    this.replay = new ReplayStructure(data);
    this.isReplay = isReplay;
    this.structure = Collections.locations.getById(data.location);
    let players = [];
    let playerData;
    for (let player2 of data.players) {
      playerData = new PlayerData(
        player2.uid,
        player2.level,
        player2.playerName,
        player2.deck,
        player2.race,
        player2.team,
        isReplay,
      );
      playerData.appendCoins(player2.coins);
      players[playerData.uid] = playerData;
    }
    this.players = players;
    this.actionsQueue.init();
    this.id = data.gid;
    this.key = data.key;
    this.scene.init(this.structure, this.players);
    this.container.addChild(this.scene.container);
    let player = this.players[ProcessManager.user.uid];
    this.controlsManager.init(this.scene, player);
    await this.waysManager.init(this.scene, this.players);
    await this.prepare(data.scene);
  }
  async prepare(scene) {
    let item;
    for (let sceneItem of scene) {
      item = await this.addItem(
        sceneItem.owner,
        sceneItem.structure,
        sceneItem.lvl,
        sceneItem.x,
        sceneItem.y,
        sceneItem.id,
      );
      if (item.structure.cardType.equals(CardType.CASTLE) && item.owner.isOwner) {
        await item.setState(GameItemState.CASTLE_START);
      } else {
        await item.setState(GameItemState.BASE);
      }
    }
  }
  async startGame(data) {
    this.startTime = data.time;
    SoundManager.playSound(["snd_startBattleJingle"], SoundMode.SOUND, false);
    this.scene.camera.showStart(this.activate.bind(this));
    await this.getNextTick();
    this.container.interactive = this.container.interactiveChildren = false;
  }
  async getNextTick() {
    this.timer = requestAnimationFrame(this.onTick);
  }
  async onTick() {
    let sTime = GlobalTimer.sTime;
    let value = sTime - this.curTime;
    let value2 = value / GameConfig.GAMEPLAY_FPS;
    await this.actionsQueue.run();
    let stack = this.scene.getStack();
    let stackItem;
    for (let stackItemKey in stack) {
      stackItem = stack[stackItemKey];
      if (!stackItem.destroyed) {
        await stackItem.onTick(value, value2).catch((error) => {
          Logger.warn("Game tick action error: ", error, "| item state:", stackItem.state.key);
        });
      }
    }
    await this.controlsManager.run();
    let value3 = sTime - this.startTime;
    let sessionTime = Math.floor(value3 / 1000);
    if (sessionTime != this.sessionTime) {
      this.sessionTime = sessionTime;
      let unnamed = Math.floor((this.structure.time - value3) / 1000);
      if (this.sessionTime == 5) {
        SoundManager.playSound(["music_game1"], SoundMode.MUSIC, true);
      }
      switch (unnamed) {
        case 60:
          SoundManager.playSound(["snd_lastMinute"], SoundMode.SOUND);
          this.emit(GameEvent.MESSAGE, Locale.getByKey(LocaleMap.GAME_TIMER_MIN), Fonts.GAME_MESSAGE_TIMER_MIN, 2);
          break;
        case 30:
          this.emit(
            GameEvent.MESSAGE,
            Locale.getByKey(LocaleMap.GAME_TIMER_30SEC),
            Fonts.GAME_MESSAGE_TIMER_HALF_MIN,
            2,
          );
          break;
        case 5:
        case 4:
        case 3:
        case 2:
        case 1:
          this.emit(GameEvent.MESSAGE, unnamed.toString(), Fonts.GAME_MESSAGE_TIMER_RED, 1);
          break;
      }
      this.emit(GameEvent.TIMER, (this.structure.time - value3) / this.structure.time, this.structure.time - value3);
    }
    await this.scene.onTick(value2);
    this.curTime = sTime;
    await this.getNextTick();
  }
  async pushAction(gameActionData) {
    if (gameActionData.getParam("cancel")) {
      this.onAction(gameActionData).catch((error) => {
        Logger.warn("On nex action error:", error);
      });
    } else {
      await this.actionsQueue.add(gameActionData);
    }
  }
  async onAction(gameActionData) {
    let userItem;
    switch (gameActionData.mode) {
      case GameActionMode.CREATE:
        userItem = await this.addItem(
          gameActionData.uid,
          gameActionData.getParam("id"),
          gameActionData.getParam("lvl"),
          gameActionData.getParam("x"),
          gameActionData.getParam("y"),
          -1,
        );
        userItem.price = gameActionData.getParam("price");
        break;
      case GameActionMode.BORN:
      case GameActionMode.BULLET:
        userItem = await this.addItem(
          gameActionData.uid,
          gameActionData.getParam("id"),
          gameActionData.getParam("lvl"),
          gameActionData.getParam("x"),
          gameActionData.getParam("y"),
          gameActionData.getParam("unique"),
        );
        break;
      case GameActionMode.BUILD:
        let tile = this.scene.grid.getTile(gameActionData.getParam("x"), gameActionData.getParam("y"));
        let value = gameActionData.uid == ProcessManager.user.uid;
        if (value && ProcessManager.instance.gameMode.equals(GameMode.GAME)) {
          userItem = this.scene.getUserItemByPosition(gameActionData.uid, tile);
          if (userItem) {
            await this.removeItem(userItem, true);
          } else {
            Logger.warn("Build action error by UID : " + gameActionData.uid);
          }
        }
        if (!gameActionData.getParam("cancel")) {
          userItem = await this.addItem(
            gameActionData.uid,
            gameActionData.getParam("id"),
            gameActionData.getParam("lvl"),
            gameActionData.getParam("x"),
            gameActionData.getParam("y"),
            gameActionData.getParam("unique"),
          );
        } else if (value && userItem) {
          this.emit(GameEvent.MESSAGE, Locale.getByKey(LocaleMap.INGAME_FAKE_BUILD), Fonts.GAME_MESSAGE_FAKE_BUILD, 1);
          userItem.owner.appendCoins(userItem.price);
          return;
        }
        break;
      default:
        if (!gameActionData.getParam("cancel")) {
          userItem = this.scene.getItemById(gameActionData.getParam("id"));
        } else {
          Logger.log("Action was canceled: " + gameActionData.mode.key);
          return;
        }
        break;
    }
    if (!userItem) {
      throw new Error(
        "On action error. Item is not found: " + gameActionData.getParam("id") + " mode: " + gameActionData.mode.key,
      );
    }
    await userItem.onAction(gameActionData);
    this.emit(SceneEvent.ACTION, userItem);
  }
  async addItem(uid, id, lvl, unnamed, unnamed2, lvl2) {
    let player = this.getPlayer(uid);
    let item = await this.scene.createItem(Collections.cards.getById(id, lvl), unnamed, unnamed2, player, lvl2);
    if (!item.isDynamic()) {
      this.emit(SceneEvent.REFRESH_SCENE, item.guide);
    }
    return item;
  }
  async removeItem(item, item2 = false) {
    let guide = item.guide;
    let isDynamic = item.isDynamic();
    this.scene.destroyItem(item, item2);
    if (!isDynamic) {
      this.emit(SceneEvent.REFRESH_SCENE, guide);
    }
  }
  async showGameOver(unnamed, callback) {
    const value = 200;
    let unnamed2 = 0;
    let player;
    let userItems;
    let gameActionData;
    let userItem;
    let stack = this.scene.getStack();
    for (let stackItemKey in stack) {
      userItem = stack[stackItemKey];
      if (userItem.hp && userItem.structure.cardType.equals(CardType.UNIT)) {
        if (!unnamed || userItem.owner.team == unnamed) {
          gameActionData = new GameActionData(userItem.getOwnerUID(), GameActionMode.WAIT, {});
          await userItem.onAction(gameActionData);
        } else {
          gameActionData = new GameActionData(userItem.getOwnerUID(), GameActionMode.DEATH, {});
          await userItem.onAction(gameActionData);
        }
      }
    }
    for (let playerKey in this.players) {
      player = this.getPlayer(playerKey);
      if (player.isUser()) {
        await this.waysManager.removeAllUserWays(playerKey);
      }
      if (!unnamed || player.team == unnamed || !player.isUser()) {
        continue;
      }
      userItems = this.scene.getUserItems(playerKey);
      let lastKey = this.actionsQueue.lastKey;
      for (let userItemKey in userItems) {
        userItem = userItems[userItemKey];
        if (
          !userItem.state.equals(GameItemState.UNDEFINED) &&
          !userItem.state.equals(GameItemState.DEATH) &&
          !userItem.structure.cardType.equals(CardType.DECOR)
        ) {
          lastKey++;
          gameActionData = new GameActionData(userItem.getOwnerUID(), GameActionMode.DEATH, {
            id: userItem.id,
            mode: GameActionMode.DEATH.key,
            s_q: lastKey,
            s_t: Date.now() - this.startTime + unnamed2,
          });
          setTimeout(this.pushAction.bind(this), unnamed2, gameActionData);
          unnamed2 += value;
        }
      }
    }
    this.scene.camera.getOver(unnamed2);
    callback();
  }
  activate() {
    if (this.isReplay) {
      false;
    } else {
      this.controlsManager.activate();
    }
    if (this.isReplay) {
      false;
    } else {
      this.waysManager.activate();
    }
    this.scene.activate();
  }
  deactivate() {
    this.scene.deactivate();
    if (this.isReplay) {
      false;
    } else {
      this.controlsManager.deactivate();
    }
    if (this.isReplay) {
      false;
    } else {
      this.waysManager.deactivate();
    }
  }
  saveGame() {
    this.replay.setStory(this.actionsQueue.getStory());
    Collections.replays.addToCache(this.replay);
    return this.replay;
  }
  async getByTypeCount(uid, cardType) {
    let length;
    if (cardType.equals(CardType.RANGE) || cardType.equals(CardType.MELEE)) {
      length = (await this.scene.getUserItemsByType(uid, CardType.MELEE)).length;
      length += (await this.scene.getUserItemsByType(uid, CardType.RANGE)).length;
    } else {
      length = (await this.scene.getUserItemsByType(uid, cardType)).length;
    }
    return length;
  }
  async destroy() {
    this.deactivate();
    this.id = "";
    this.actionsQueue.destroy();
    this.waysManager.clear();
    this.controlsManager.destroy();
    this.container.removeChild(this.scene.container);
    this.scene.destroy();
    delete this.structure;
    delete this.players;
    delete this.replay;
    cancelAnimationFrame(this.timer);
  }
  getPlayer(uid) {
    return this.players[uid];
  }
  get currentActionId() {
    return this.actionsQueue.lastKey;
  }
}
