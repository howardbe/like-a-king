import { AIBase } from "./AIBase.js";
import { Collections } from "../../collections/Collections.js";
import { CardType } from "../../collections/world/cards/CardType.js";
import { SceneConfig } from "../scene/SceneConfig.js";
import { ArrayUtils } from "../../com/valsap/utils/ArrayUtils.js";
import { GameActionMode } from "../manage/GameActionMode.js";
import { Logger } from "../../com/valsap/utils/Logger.js";
import { EmojiCollection } from "../../collections/emoji/EmojiCollection.js";
import { ProcessManager } from "../../main/ProcessManager.js";
const Point = PIXI.Point;
export class TutorialBot1 extends AIBase {
  constructor(id, game) {
    let player;
    let card;
    super(id.uid, game);
    this.scenaryStep = 0;
    this.structures = {};
    this.queue = [];
    this.towerZonePattern = [];
    this.buildings = {};
    this.cards = {};
    for (let playerKey in game.players) {
      player = game.players[playerKey];
      if (player.isNeutral()) {
        continue;
      }
      let deckItem;
      this.buildings = {};
      for (let deckItemKey in player.deck) {
        deckItem = player.deck[deckItemKey];
        card = Collections.cards.getById(deckItemKey, deckItem.lvl);
        this.buildings[card.cardType.key] = 0;
        if (player.uid == this.player.uid) {
          this.structures[card.cardType.key] = card;
          this.cards[card.id] = deckItem;
        }
        if (card.cardType.equals(CardType.TOWER) && card.attackRange) {
          let e = Math.floor(card.attackRange / SceneConfig.CELL_SIZE);
          for (let value = -e; value < e; value++) {
            for (let value2 = -e; value2 < e; value2++) {
              this.towerZonePattern.push(new Point(value, value2));
            }
          }
        }
      }
    }
  }
  async init() {
    let player;
    this.scenary = ArrayUtils.getRandom(AIScenary.LIST);
    this.delayer = Infinity;
    this.castle = (await this.game.scene.getUserItemsByType(this.player.uid, CardType.CASTLE))[0];
    this.emoPack = Collections.emoji.getPack(this.player.race);
    this.checkScenary = true;
    for (let playerKey in this.game.players) {
      player = this.game.players[playerKey];
      if (!player.isNeutral() && !player.isFriendly(this.player)) {
        this.targets.push((await this.game.scene.getUserItemsByType(playerKey, CardType.CASTLE))[0]);
      }
    }
  }
  async onTick(deltaMs, clientSession) {
    let now = Date.now();
    if (this.delayer < now || !isFinite(this.delayer)) {
      let queueItem;
      for (let lastIndex = this.queue.length - 1; lastIndex >= 0; lastIndex--) {
        queueItem = this.queue[lastIndex];
        if (!(queueItem.time > now)) {
          if (await queueItem.method(queueItem.data)) {
            this.queue.splice(lastIndex, 1);
            if (queueItem.scenary) {
              this.scenaryStep++;
              if (this.scenaryStep >= this.scenary.list.length) {
                this.scenaryStep = -1;
              } else {
                this.checkScenary = true;
              }
            }
            this.delayer += Math.floor(TutorialBot1.DELAYER_SHIFT + Math.random() * TutorialBot1.DELAYER_SHIFT);
            return;
          }
          if (!queueItem.required && !queueItem.scenary) {
            this.queue.splice(lastIndex, 1);
          }
        }
      }
      this.delayer += Math.floor(TutorialBot1.DELAYER_SHIFT + Math.random() * TutorialBot1.DELAYER_SHIFT);
      if (!this.isBuildAble) {
        return;
      }
      if (this.scenaryStep != -1 && this.checkScenary) {
        let listItem = this.scenary.list[this.scenaryStep];
        if (!this.getPriceByType(listItem)) {
          return;
        }
        if (listItem === CardType.TOWER) {
          await this.getAction(
            1,
            this.buildTower,
            TutorialBot1.BUILD_TOWER_DELAY_DELAYED,
            true,
            this.game.scene.grid.getTile(10, 4),
            true,
          );
        }
        this.checkScenary = false;
        return;
      }
    }
  }
  async getAction(e, showEmo, showEmoDelay, required, data, scenary = false) {
    if (Math.random() > e) {
      return;
    }
    let aiDelayed;
    showEmo = showEmo.bind(this);
    aiDelayed = new AIDelayed(showEmo, showEmoDelay, required, data, scenary);
    if (aiDelayed.time < this.delayer) {
      this.delayer = aiDelayed.time;
    }
    this.queue.push(aiDelayed);
  }
  async onAction(gameActionData, gameActionData2) {
    switch (gameActionData2.mode) {
      case GameActionMode.EMO:
        if (!gameActionData.owner.isFriendly(this.player)) {
          await this.getAction(0.25, this.showEmo, TutorialBot1.SHOW_EMO_DELAY, true, {
            emo: ArrayUtils.getRandom(TutorialBot1.EMO_FUN),
          });
        }
        break;
      case GameActionMode.BUILD:
        if (!gameActionData.owner.isFriendly(this.player)) {
          if (gameActionData.structure.cardType.equals(CardType.MELEE)) {
            this.isBuildAble = true;
          }
        }
        break;
      case GameActionMode.DAMAGE:
        if (
          gameActionData.structure.cardType.equals(CardType.CASTLE) &&
          this.isOwnItem(gameActionData) &&
          gameActionData.hp + gameActionData2.getParam("value") == gameActionData.structure.hp
        ) {
          await this.getAction(1, this.showEmo, TutorialBot1.SHOW_EMO_DELAY, true, {
            emo: EmojiCollection.CRY_ID,
          });
        }
        break;
      case GameActionMode.ADD_WAY:
        await this.getAction(1, this.showEmo, TutorialBot1.SHOW_EMO_DELAY, true, {
          emo: EmojiCollection.RESPECT_ID,
        });
    }
  }
  async buildTower(point) {
    if (!this.player.isCoinsEnough(this.getPriceByType(CardType.TOWER))) {
      return false;
    }
    let structure = this.structures[CardType.TOWER.key];
    if (await this.game.scene.isBuildAvailableOnPoint(this.player.uid, point)) {
      await this.doAction(GameActionMode.BUILD, {
        x: point.x,
        y: point.y,
        id: structure.id,
      });
      return true;
    } else {
      return undefined;
    }
  }
  async showEmo(emo) {
    await this.doAction(GameActionMode.EMO, {
      id: this.castle.id,
      emo: emo.emo,
      pack: this.emoPack.id,
    });
    return true;
  }
  async doAction(mineStart, params) {
    await ProcessManager.game
      .makeAction(this.player.uid, mineStart, params)
      .catch((error) => Logger.warn("Error run user action:", error));
  }
  getPriceByType(type) {
    let count = this.getCountByType(type);
    return this.structures[type.key].buildPrice * (count + 1);
  }
  getCountByType(type) {
    if (type.equals(CardType.RANGE) || type.equals(CardType.MELEE)) {
      return this.buildings[CardType.RANGE.key] + this.buildings[CardType.MELEE.key];
    } else {
      return this.buildings[type.key];
    }
  }
  isOwnItem(gameActionData) {
    return this.player.uid == gameActionData.owner.uid;
  }
  static DELAYER_SHIFT = 1000;
  static EMO_FUN = [EmojiCollection.RESPECT_ID, EmojiCollection.SMILE_ID];
  static BUILD_TOWER_DELAY_DELAYED = [500, 500];
  static SHOW_EMO_DELAY = [1000, 1000];
}
export class AIScenary {
  constructor(...list) {
    this.list = list;
  }
  static LIST = [new AIScenary(CardType.TOWER)];
}
export class AIDelayed {
  constructor(method, delay, required, data, scenary) {
    this.method = method;
    this.delay = delay;
    this.required = required;
    this.data = data;
    this.scenary = scenary;
    this.refreshTime();
  }
  refreshTime() {
    this.time =
      ProcessManager.game.clientSession + Math.floor(this.delay[0] + Math.random() * (this.delay[1] - this.delay[0]));
  }
}
