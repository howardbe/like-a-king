import { ProcessManager } from "../main/ProcessManager.js";
import { PlayerEvent } from "../../../code/game/events/PlayerEvent.js";
import { GameConfig } from "./GameConfig.js";
import { Logger } from "../com/valsap/utils/Logger.js";
const EventEmitter = PIXI.utils.EventEmitter;
export class PlayerData extends EventEmitter {
  constructor(uid, level, playerName, unnamed, race, team, isReplay = false) {
    super();
    this.coins = 0;
    this.uid = uid;
    this.level = level;
    this.playerName = playerName ? playerName : "";
    this.deck = unnamed ? unnamed : {};
    this.race = race;
    this.isOwner = ProcessManager.user.uid == uid && !isReplay;
    this.team = team;
    this.parseColor();
  }
  parseColor() {
    if (this.isOwner) {
      this.color = 0;
    } else if (this.uid == GameConfig.NEUTRAL_UID) {
      this.color = -1;
    } else if (this.team == "1") {
      this.color = ProcessManager.game.isReplay ? 0 : 1;
    } else if (this.team == "2") {
      this.color = 1;
    } else if (this.team == "3") {
      this.color = 1;
    } else if (this.team == "4") {
      this.color = 1;
    }
  }
  isFriendly(owner) {
    return owner.team == this.team;
  }
  isOpponent(player) {
    return player.team != this.team && this.uid != GameConfig.NEUTRAL_UID;
  }
  appendCoins(unnamed) {
    this.setCoins(this.coins + unnamed);
  }
  spendCoins(unnamed) {
    if (this.coins < unnamed) {
      Logger.warn(this + " spend coins error by user : " + this.uid);
    }
    this.setCoins(this.coins - unnamed);
  }
  isCoinsEnough(unnamed) {
    return this.coins >= unnamed;
  }
  setCoins(coins) {
    this.coins = coins;
    this.emit(PlayerEvent.REFRESH_COINS, this.coins);
  }
  getCoins() {
    return this.coins;
  }
  isUser() {
    return this.uid != GameConfig.NEUTRAL_UID;
  }
}
