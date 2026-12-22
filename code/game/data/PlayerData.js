import { ProcessManager } from "../../main/ProcessManager.js";
import { PlayerEvent } from "../events/PlayerEvent.js";
import { GameConfig } from "../GameConfig.js";
import { Logger } from "../../com/valsap/utils/Logger.js";
import { CardType } from "../../collections/world/cards/CardType.js";
import { Collections } from "../../collections/Collections.js";
import { PlayerStatus } from "./PlayerStatus.js";
const EventEmitter = PIXI.utils.EventEmitter;
export class PlayerData extends EventEmitter {
  constructor(uid, level, rank, playerName, r, king, team, ai2, power = 1) {
    super();
    this.coins = 0;
    this.power = 1;
    this.uid = uid;
    this.ai = ai2;
    this.level = level;
    this.rank = rank;
    this.playerName = playerName || "";
    this.isOwner = ProcessManager.user.uid == uid;
    this.team = team;
    this.king = king;
    this.power = power;
    if (uid == GameConfig.NEUTRAL_UID) {
      this.race = GameConfig.NEUTRAL_RACE;
    } else {
      let king2 = Collections.kings.getById(king);
      this.race = king2.race;
    }
    this.deck = {};
    if (r) {
      let card;
      for (let t in r) {
        card = Collections.cards.getById(t);
        this.deck[t] = r[t];
      }
    }
  }
  parseColor(color) {
    if (this.isOwner) {
      this.color = 0;
    } else if (this.uid == GameConfig.NEUTRAL_UID) {
      this.color = -1;
    } else {
      this.color = color;
    }
  }
  setStatus(status) {
    if (status == PlayerStatus.LOSE_TIME || status == PlayerStatus.LOSE || status == PlayerStatus.LOSE_LEAVE) {
      this.isDefeated = true;
    }
    if (!this.status) {
      this.status = status;
    }
  }
  getStatus() {
    return this.status;
  }
  isFriendly(player) {
    return player.team == this.team;
  }
  isOpponent(player) {
    return player.team != this.team && this.uid != GameConfig.NEUTRAL_UID;
  }
  isNeutral() {
    return this.uid == GameConfig.NEUTRAL_UID;
  }
  appendCoins(e) {
    this.setCoins(this.coins + e);
  }
  spendCoins(e) {
    if (this.coins < e) {
      Logger.warn(this + " spend coins error by user : " + this.uid);
    }
    this.setCoins(this.coins - e);
  }
  isCoinsEnough(price) {
    return this.coins >= price;
  }
  setCoins(coins) {
    if (coins > GameConfig.MAX_PLAYER_COINS) {
      coins = GameConfig.MAX_PLAYER_COINS;
    } else if (coins < 0) {
      coins = 0;
    }
    this.coins = coins;
    this.emit(PlayerEvent.REFRESH_COINS, this.coins);
  }
  getCoins() {
    return this.coins;
  }
  isUser() {
    return this.uid != GameConfig.NEUTRAL_UID;
  }
  static DECK_TEMPLATE = [CardType.MINE, CardType.TOWER, CardType.MELEE, CardType.RANGE];
}
export class PlayerDeckCard {
  constructor(lvl) {
    this.lvl = lvl;
  }
}
