import { Scene } from "./scene/Scene.js";
import { SceneEvent } from "./events/SceneEvent.js";
import { ProcessManager } from "../main/ProcessManager.js";
import { PlayerData } from "./data/PlayerData.js";
import { WaysManager } from "./ways/WaysManager.js";
import { Collections } from "../collections/Collections.js";
import { GameActionMode } from "./manage/GameActionMode.js";
import { GameActionData } from "./manage/GameActionData.js";
import { ControlsManager } from "./controls/ControlsManager.js";
import { GameItemState } from "./scene/items/GameItemState.js";
import { CardType } from "../collections/world/cards/CardType.js";
import { GameEvent } from "./events/GameEvent.js";
import { Fonts } from "../collections/fonts/Fonts.js";
import { Locale } from "../collections/locale/Locale.js";
import { LocaleMap } from "../collections/locale/LocaleMap.js";
import { GameActionsQueue } from "./GameActionsQueue.js";
import { AppMode } from "../main/AppMode.js";
import { Logger } from "../com/valsap/utils/Logger.js";
import { SoundManager, SoundMode } from "../sound/SoundManager.js";
import { GlobalTimer } from "../main/time/GlobalTimer.js";
import { GameConfig } from "./GameConfig.js";
import { PlayerStatus } from "./data/PlayerStatus.js";
import { AbilityParser } from "./manage/special/AbilityParser.js";
import { GameItemAssetType } from "./scene/items/assets/GameItemAssetType.js";
import { ArrayUtils } from "../com/valsap/utils/ArrayUtils.js";
import { SceneConfig } from "./scene/SceneConfig.js";
import { GridController } from "../com/valsap/platform2D/controllers/GridController.js";
import { AIMap } from "../collections/campaigns/AIMap.js";
import { AbilityOperator } from "./manage/special/AbilityOperator.js";
import { LocationMode } from "../collections/world/locations/LocationMode.js";
import { GamesOperator } from "../main/GamesOperator.js";
import { Analytics } from "../main/Analytics.js";
const EventEmitter = PIXI.utils.EventEmitter;
export class Game extends EventEmitter {
  constructor(container) {
    super();
    this.clientSession = 0;
    this.serverSession = 0;
    this.scenaryActionId = 0;
    this._scenaryUniqueId = 0;
    this.delayerAI = 0;
    this.container = container;
    this.scene = new Scene();
    this.controlsManager = new ControlsManager();
    this.waysManager = new WaysManager();
    this.actionsQueue = new GameActionsQueue(this);
    this.abilityParser = new AbilityParser(this);
    this.abilityOperator = new AbilityOperator(this);
    this.getNextTick = this.getNextTick.bind(this);
    this.onTick = this.onTick.bind(this);
    SoundManager.instance.registerGroupLimits(GameItemState.BUILD.key, 4);
    SoundManager.instance.registerGroupLimits(GameItemState.DESTROY.key, 4);
    SoundManager.instance.registerGroupLimits(GameItemState.DEATH.key, 3);
    SoundManager.instance.registerGroupLimits(GameItemState.MOVE.key, 2);
    SoundManager.instance.registerGroupLimits(GameItemState.ATTACK.key, 3);
    SoundManager.instance.registerGroupLimits(GameItemState.HIT.key, 2);
    SoundManager.instance.registerGroupLimits(GameItemState.MISS.key, 3);
    SoundManager.instance.registerGroupLimits(GameItemState.LEAVE.key, 4);
  }
  async init(e) {
    let playerData;
    this.isOver = false;
    this.isOverShowComplete = false;
    this.mode = LocationMode.getByKey(e.mode);
    this.structure = Collections.locations.getById(e.location);
    this.scenary = e.scenary;
    this.players = [];
    let color = 0;
    let list = [];
    for (let player2 of e.players) {
      playerData = new PlayerData(
        player2.uid,
        player2.level,
        player2.rank,
        player2.playerName,
        player2.deck,
        player2.king,
        player2.team,
        player2.ai,
        player2.power,
      );
      if (!playerData.isNeutral()) {
        list.splice(playerData.isOwner ? 0 : list.length, 0, playerData);
      }
      playerData.appendCoins(player2.resources ? player2.resources : player2.coins);
      this.players[playerData.uid] = playerData;
    }
    for (playerData of list) {
      playerData.parseColor(color);
      color++;
    }
    this.actionsQueue.init();
    this.id = e.gid;
    this.key = e.key;
    this.scene.init(this.structure, this.players);
    this.container.addChild(this.scene.container);
    let player = this.players[ProcessManager.user.uid];
    this.controlsManager.init(this.scene, player);
    await this.waysManager.init(this.scene, this.players);
    this.ai = [];
    this.localMode = this.mode.isLocalMode();
    if (this.localMode) {
      let i;
      e.scene = [];
      await this.prepareScenary(e.scene);
      for (let playerKey in this.players) {
        playerData = this.players[playerKey];
        if (playerData.ai) {
          i = new (AIMap.getBotInstance(playerData.ai))(playerData, this);
          await i.init();
          this.ai.push(i);
        }
      }
    } else {
      await this.preparePVP(e.scene);
    }
  }
  async prepareScenary(scene) {
    function callback(t, i, s, a, n, r) {
      scene.push({
        owner: t,
        structure: i,
        lvl: s,
        x: a,
        y: n,
        id: r,
      });
    }
    let item;
    let player;
    let race;
    let playerPointItem;
    let playerPoints = this.structure.playerPoints;
    let map = {};
    for (let playerKey in this.players) {
      player = this.players[playerKey];
      if (!player.isNeutral()) {
        map[player.team] ||= 0;
        race = Collections.races.getById(player.race);
        playerPointItem = playerPoints[player.team][map[player.team]];
        item = await this.addItem(
          player.uid,
          race.castle,
          player.level,
          playerPointItem.x,
          playerPointItem.y,
          this.scenaryUniqueId,
        );
        await item.setState(GameItemState.BASE);
        callback(item.owner.uid, item.structure.id, item.structure.level, item.guide.x, item.guide.y, item.id);
        map[player.team]++;
      }
    }
    if (this.structure.scene) {
      for (let sceneItem of this.structure.scene) {
        item = await this.addItem(
          GameConfig.NEUTRAL_UID,
          sceneItem.id,
          1,
          sceneItem.x,
          sceneItem.y,
          this.scenaryUniqueId,
        );
        await item.setState(GameItemState.BASE);
        callback(item.owner.uid, item.structure.id, item.structure.level, item.guide.x, item.guide.y, item.id);
      }
    } else {
      let item2;
      let tile;
      let key;
      let owner;
      let list;
      let random;
      let list2 = [];
      let l = 0;
      let c = 0;
      for (let index = 0; index < this.structure.dimension.x; index++) {
        l = Math.floor(index / SceneConfig.DECOR_SEGMENT_WIDTH);
        for (let index2 = 0; index2 < this.structure.dimension.y; index2++) {
          c = Math.floor(index2 / SceneConfig.DECOR_SEGMENT_HEIGHT);
          tile = this.scene.grid.getTile(index, index2);
          owner = await this.scene.getOwnerByTile(tile);
          if (owner == GameConfig.NEUTRAL_UID) {
            key = GridController.getKeyByPositions(l, c);
            list2[key] ||= [];
            list2[key].push(tile);
          }
        }
      }
      for (key in list2) {
        for (let index3 = 0; index3 < this.structure.decorationsDensity; index3++) {
          list = list2[key];
          if (list.length) {
            tile = ArrayUtils.getRandom(list);
            random = ArrayUtils.getRandom(this.structure.decorations);
            item2 = await this.addItem(GameConfig.NEUTRAL_UID, random, 1, tile.x, tile.y, this.scenaryUniqueId);
            await item2.setState(GameItemState.BASE);
            callback(
              item2.owner.uid,
              item2.structure.id,
              item2.structure.level,
              item2.guide.x,
              item2.guide.y,
              item2.id,
            );
            list.splice(list.indexOf(tile), 1);
          }
        }
      }
    }
  }
  get scenaryUniqueId() {
    this._scenaryUniqueId++;
    return this._scenaryUniqueId + "";
  }
  async preparePVP(scene) {
    let t;
    for (let sceneItem of scene) {
      t = await this.addItem(
        sceneItem.owner,
        sceneItem.structure,
        sceneItem.lvl,
        sceneItem.x,
        sceneItem.y,
        sceneItem.id,
      );
      await t.setState(GameItemState.BASE);
    }
  }
  async startGame(startTime) {
    this.startTime = startTime;
    this.clientSession = -this.structure.delay;
    this.scene.camera.showStart(this.activate.bind(this));
    await this.getNextTick();
    this.container.interactive = this.container.interactiveChildren = false;
    if (this.startTime > GlobalTimer.sTime) {
      setTimeout(this.activateItems.bind(this), this.startTime - GlobalTimer.sTime);
    } else {
      await this.activateItems();
    }
    Analytics.startGame();
  }
  async scenaryComplete(team) {
    let player;
    if (team) {
      for (let playerKey in this.players) {
        player = this.getPlayer(playerKey);
        if (!player.isDefeated && !player.isNeutral()) {
          player.setStatus(PlayerStatus.WIN);
        }
      }
    } else {
      let i;
      let item;
      let list2 = [];
      for (let playerKey2 in this.players) {
        player = this.getPlayer(playerKey2);
        if (!player.isNeutral()) {
          item = await this.scene.getItemById(player.castle);
          if (item) {
            i = item.hp / item.structure.hp;
            if (list2[player.team] || player.isDefeated) {
              list2[player.team] = (list2[player.team] + i) / 2;
            } else {
              list2[player.team] = i;
            }
          } else {
            Logger.warn("TIME OVER ERROR! CASTLE IS NOT FOUND");
          }
        }
      }
      let flag = true;
      i = 0;
      for (let t in list2) {
        if (team && list2[team] != list2[t]) {
          flag = false;
        }
        if (list2[t] > i) {
          team = t;
          i = list2[t];
        }
      }
      if (flag) {
        team = undefined;
      }
      for (let playerKey3 in this.players) {
        player = this.getPlayer(playerKey3);
        if (!player.isDefeated && !player.isNeutral()) {
          if (flag) {
            player.setStatus(PlayerStatus.TIE);
          } else {
            player.setStatus(team == player.team ? PlayerStatus.WIN_TIME : PlayerStatus.LOSE_TIME);
          }
        }
      }
    }
    let map;
    let s;
    let list = [];
    for (let playerKey4 in this.players) {
      if (playerKey4 != GameConfig.NEUTRAL_UID) {
        player = this.players[playerKey4];
        map = {
          uid: playerKey4,
          team: player.team,
          status: player.getStatus(),
        };
        if (playerKey4 == ProcessManager.user.uid) {
          s = map;
        }
        list.push(map);
      }
    }
    player = this.getPlayer(ProcessManager.user.uid);
    let data = {
      result: player.getStatus(),
      players: list,
      level: this.scenary.id,
      scenary: this.scenary.campaign,
      mode: this.mode.id,
    };
    await GamesOperator.registerScenary(
      player.getStatus() == PlayerStatus.WIN || player.getStatus() == PlayerStatus.WIN_TIME,
      this.mode,
      this.scenary,
      s,
    );
    ProcessManager.instance.showGameOver(data);
    Analytics.endGame();
  }
  async scenaryCompleteCheck() {
    if (this.isOver) {
      return;
    }
    let player;
    let team;
    let i = "";
    for (let playerKey in this.players) {
      player = this.getPlayer(playerKey);
      if (!player.isNeutral() && !player.isDefeated) {
        i = i == "" ? player.team : i;
        if (player.team != i) {
          return;
        }
        team = player.team;
      }
    }
    this.isOver = true;
    await this.scenaryComplete(team).catch((error) => {
      Logger.warn("On game over error:", error);
    });
    return team;
  }
  async activateItems() {
    SoundManager.playSound(["snd_startBattleJingle"], SoundMode.SOUND, false);
    let stackItem;
    let stack = this.scene.getStack();
    for (let stackItemKey in stack) {
      stackItem = stack[stackItemKey];
      if (this.localMode && stackItem.structure.mineCoins) {
        await this.makeAction(stackItem.owner.uid, GameActionMode.MINE_START, {
          id: stackItemKey,
        });
      }
      if (stackItem.owner.isOwner && stackItem.structure.cardType.equals(CardType.CASTLE)) {
        stackItem.setState(GameItemState.CASTLE_START).catch((error) => Logger.warn("Error show castle start", error));
      }
    }
  }
  async getNextTick() {
    this.timer = requestAnimationFrame(this.onTick);
  }
  async onTick() {
    if (this.localMode && !this.isOver && this.clientSession >= this.structure.time) {
      this.isOver = true;
      await this.scenaryComplete().catch((error) => {
        Logger.warn("On game over error:", error);
      });
    }
    if (this.isOverShowComplete) {
      return;
    }
    if (!this.localMode && !this.actionsQueue.isReady()) {
      await this.getNextTick();
      return;
    }
    let sTime = GlobalTimer.sTime;
    this.serverSession = sTime - this.startTime;
    let clientSession = this.serverSession - this.clientSession;
    let clientSession2 = this.clientSession;
    if (clientSession > GameConfig.MAX_FRAME_DELTA) {
      clientSession = GameConfig.MAX_FRAME_DELTA;
      this.clientSession += clientSession;
    } else {
      this.clientSession = this.serverSession;
    }
    if (Math.floor(this.clientSession / 1000) > Math.floor(clientSession2 / 1000)) {
      switch (Math.floor((this.structure.time - this.clientSession) / 1000)) {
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
        case Math.floor(this.structure.time / 1000) - 3:
          SoundManager.playSound(["music_game1"], SoundMode.MUSIC, true);
      }
      this.emit(
        GameEvent.TIMER,
        (this.structure.time - this.clientSession) / this.structure.time,
        this.structure.time - this.clientSession,
      );
    }
    let value = clientSession / GameConfig.GAMEPLAY_FPS;
    if (!this.localMode) {
      await this.actionsQueue.run(this.clientSession);
    }
    let stackItem;
    let stack = this.scene.getStack();
    for (let stackItemKey in stack) {
      stackItem = stack[stackItemKey];
      if (!stackItem.destroyed) {
        await stackItem.onTick(clientSession, value, this.clientSession).catch((error2) => {
          Logger.warn("Game tick action error: ", error2, "| item state:", stackItem.state.key);
        });
      }
    }
    await this.controlsManager.run().catch((error3) => {
      Logger.warn("Error controls manager run:", error3);
    });
    await this.scene.onTick(value).catch((error4) => {
      Logger.warn("Error tick scene:", error4);
    });
    if (this.clientSession > 0 && ((this.delayerAI += clientSession), this.delayerAI > GameConfig.AI_FPS)) {
      this.delayerAI = 0;
      for (let aiItem of this.ai) {
        if (this.isOver) {
          break;
        }
        if (!aiItem.player.isDefeated) {
          await aiItem
            .onTick(this.delayerAI, this.clientSession)
            .catch((error5) => Logger.warn("AI tick error:", error5));
        }
      }
    }
    await this.getNextTick();
  }
  async makeAction(uid, mineStart, params) {
    params.mode = mineStart.key;
    params.gid = ProcessManager.game.id;
    if (this.localMode) {
      if (mineStart.equals(GameActionMode.BORN) || mineStart.equals(GameActionMode.BUILD)) {
        params.unique = this.scenaryUniqueId;
      }
      if (mineStart.equals(GameActionMode.BUILD)) {
        let deckItem = this.getPlayer(uid).deck[params.id];
        params.lvl = deckItem.lvl;
      }
      params.uid = uid;
      params.s_t = this.clientSession;
      params.s_q = this.scenaryActionId;
      this.scenaryActionId++;
      let gameActionData = new GameActionData(uid, mineStart, params);
      await this.pushAction(gameActionData);
      await this.onAction(gameActionData).catch((error) => Logger.warn("Error on action:", error, mineStart.key));
    }
  }
  async pushAction(gameActionData) {
    if (gameActionData.getParam("cancel")) {
      await this.onAction(gameActionData).catch((error) => {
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
        );
        userItem.price = gameActionData.getParam("price");
        break;
      case GameActionMode.BORN:
        userItem = await this.addItem(
          gameActionData.uid,
          gameActionData.getParam("id"),
          gameActionData.getParam("lvl"),
          gameActionData.getParam("x"),
          gameActionData.getParam("y"),
          gameActionData.getParam("unique"),
        );
        break;
      case GameActionMode.BULLET:
        userItem = await this.addItem(
          gameActionData.uid,
          gameActionData.getParam("id"),
          1,
          gameActionData.getParam("x"),
          gameActionData.getParam("y"),
        );
        break;
      case GameActionMode.BUILD:
        let tile = this.scene.grid.getTile(gameActionData.getParam("x"), gameActionData.getParam("y"));
        let value = gameActionData.uid == ProcessManager.user.uid;
        if (value && ProcessManager.instance.mode.equals(AppMode.GAME)) {
          userItem = this.scene.getUserItemByPosition(gameActionData.uid, tile);
          if (userItem) {
            await this.removeItem(userItem, true);
          } else {
            Logger.warn("Build action error by UID : " + gameActionData.uid);
          }
        }
        if (gameActionData.getParam("cancel")) {
          if (value && userItem) {
            this.emit(
              GameEvent.MESSAGE,
              Locale.getByKey(LocaleMap.INGAME_FAKE_BUILD),
              Fonts.GAME_MESSAGE_FAKE_BUILD,
              1,
            );
            userItem.owner.appendCoins(userItem.price);
            return;
          }
        } else {
          userItem = await this.addItem(
            gameActionData.uid,
            gameActionData.getParam("id"),
            gameActionData.getParam("lvl"),
            gameActionData.getParam("x"),
            gameActionData.getParam("y"),
            gameActionData.getParam("unique"),
          );
        }
        break;
      case GameActionMode.DESTROY_TREE:
      case GameActionMode.DESTROY_STONE:
        userItem = this.scene.getItemById(gameActionData.getParam("id"));
        if (userItem && gameActionData.getParam("cancel")) {
          if (userItem.state.equals(GameItemState.WAIT)) {
            await userItem.removeBehavior(GameActionMode.WAIT);
            await userItem.setState(GameItemState.BASE);
            await userItem.removeAsset(GameItemAssetType.BUILDER);
          }
          userItem.owner.appendCoins(userItem.structure.destroyPrice);
          this.emit(GameEvent.MESSAGE, Locale.getByKey(LocaleMap.INGAME_COINS_NOT_ENOUGHT), Fonts.GAME_MESSAGE_GOLD, 1);
          return;
        }
        break;
      default:
        if (gameActionData.getParam("cancel")) {
          Logger.log("Action was canceled: " + gameActionData.mode.key);
          return;
        }
        userItem = this.scene.getItemById(gameActionData.getParam("id"));
    }
    if (!userItem) {
      throw new Error(
        "On action error. Item is not found: " + gameActionData.getParam("id") + " mode: " + gameActionData.mode.key,
      );
    }
    await userItem
      .onAction(gameActionData)
      .catch((error) => Logger.warn("Error do item action:", error, gameActionData.mode.key));
    await this.abilityParser
      .run(userItem, gameActionData.getParam("ability"))
      .catch((error2) => Logger.warn("Error run abilities:", error2, gameActionData.mode.key));
    this.emit(SceneEvent.ACTION, userItem);
    for (let aiItem of this.ai) {
      if (!aiItem.player.isDefeated) {
        await aiItem.onAction(userItem, gameActionData).catch((error3) => {
          Logger.warn("AI tick error:", error3);
        });
      }
    }
  }
  async addItem(uid, id, container, a, n, container2) {
    let player = this.getPlayer(uid);
    let item = await this.scene.createItem(Collections.cards.getById(id, container), a, n, player, container2);
    if (!item.isDynamic()) {
      if (this.localMode) {
        await this.waysManager.removeAlliesWaysWithPosition(item);
      }
      this.emit(SceneEvent.REFRESH_SCENE, item.guide);
    }
    return item;
  }
  async removeItem(item, item2 = false) {
    let guide = item.guide;
    if (item.isBuild() && this.localMode) {
      await this.waysManager.optimizeWaysWithPosition(item.owner.uid, guide);
      if (item.structure.cardType.equals(CardType.CASTLE)) {
        item.owner.setStatus(PlayerStatus.LOSE);
        await this.scenaryCompleteCheck();
      }
    }
    await this.scene.destroyItem(item, item2).catch((error) => Logger.warn("Error remove item DESTROY method:", error));
    if (item.isBuild()) {
      this.emit(SceneEvent.REFRESH_SCENE, guide);
    }
  }
  async showGameOver(data, callback) {
    let player;
    let players = data.players;
    for (let player2 of players) {
      player = this.getPlayer(player2.uid);
      player.setStatus(player2.status);
    }
    let value;
    let userItems;
    let gameActionData;
    let userItem;
    let count = 200;
    let value2 = 0;
    let stack = this.scene.getStack();
    for (let stackItemKey in stack) {
      userItem = stack[stackItemKey];
      if (userItem.structure.cardType.equals(CardType.UNIT) && userItem.state.isAlive()) {
        gameActionData = new GameActionData(userItem.getOwnerUID(), GameActionMode.DEATH, {});
        await userItem.onAction(gameActionData);
      }
    }
    for (let playerKey in this.players) {
      player = this.getPlayer(playerKey);
      if (!player.isUser()) {
        continue;
      }
      await this.waysManager.removeAllUserWays(playerKey);
      if (player.getStatus() != PlayerStatus.LOSE && player.getStatus() != PlayerStatus.LOSE_LEAVE) {
        continue;
      }
      userItems = this.scene.getUserItems(playerKey);
      let lastKey = this.actionsQueue.lastKey;
      GlobalTimer.sTime;
      for (let userItemKey in userItems) {
        userItem = userItems[userItemKey];
        if (userItem.state.isAlive() && !userItem.structure.cardType.equals(CardType.DECOR)) {
          lastKey++;
          value = this.serverSession + count;
          if (value + userItem.structure.timeToDeath > value2) {
            value2 = value + userItem.structure.timeToDeath;
          }
          gameActionData = new GameActionData(userItem.getOwnerUID(), GameActionMode.DEATH, {
            id: userItem.id,
            mode: GameActionMode.DEATH.key,
            s_q: lastKey,
            s_t: value,
          });
          await this.pushAction(gameActionData).catch((error) => {
            Logger.warn("Error game over death action:", error);
          });
          count += 200;
        }
      }
    }
    setTimeout(
      () => {
        this.isOverShowComplete = true;
        this.scene.camera.getOver(count);
        callback();
      },
      value2 - this.serverSession + 200,
    );
  }
  activate() {
    if (!this.isActive) {
      this.isActive = true;
      this.controlsManager.activate();
      this.waysManager.activate();
      this.scene.activate();
    }
  }
  deactivate() {
    if (this.isActive) {
      this.isActive = false;
      this.scene.deactivate();
      this.controlsManager.deactivate();
      this.waysManager.deactivate();
    }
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
    for (let aiItem of this.ai) {
      await aiItem.destroy();
    }
    delete this.ai;
    this._scenaryUniqueId = 0;
    this.scenaryActionId = 0;
    this.actionsQueue.destroy();
    this.waysManager.clear();
    this.controlsManager.destroy();
    this.container.removeChild(this.scene.container);
    this.scene.destroy();
    delete this.structure;
    delete this.players;
    cancelAnimationFrame(this.timer);
  }
  getPlayer(playerKey) {
    return this.players[playerKey];
  }
  get currentActionId() {
    return this.actionsQueue.lastKey;
  }
  getStartTime() {
    return this.startTime;
  }
  isTutorial(tutorial) {
    return this.scenary && this.scenary.id == tutorial && this.scenary.campaign == "tutorial";
  }
}
