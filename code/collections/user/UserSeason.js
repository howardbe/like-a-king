import { Collections } from "../Collections.js";
import { GlobalTimer } from "../../main/time/GlobalTimer.js";
import { ProcessManager } from "../../main/ProcessManager.js";
import { UserEvent } from "./UserEvent.js";
import { ResourceType } from "../reources/ResourceType.js";
import { Logger } from "../../com/valsap/utils/Logger.js";
import { UserLootOpened } from "./userLoots/UserLoots.js";
import { SavesManager } from "../../main/SavesManager.js";
export class UserSeason {
  constructor() {
    this.id = 0;
  }
  async init(e) {
    this._structure = Collections.seasons.getSeason();
    if (e.id) {
      this.id = e.id;
      this.until = e.until;
      this._points = e.points;
      this._crowns = e.crowns;
      this._collected = e.collected;
      await this.actualize().catch((error) => {
        Logger.warn(error);
      });
    } else {
      this.startNewSeason();
    }
  }
  async update(story) {
    if (this._crowns != story.crowns) {
      this._crowns = story.crowns;
      ProcessManager.user.emit(UserEvent.SEASON_CROWNS, this._crowns);
    }
    if (this._points != story.points) {
      this._points = story.points;
      ProcessManager.user.emit(UserEvent.SEASON_POINTS, this._points);
    }
    SavesManager.save();
  }
  collect(e, cell) {
    if (this._collected.indexOf(e) != -1) {
      throw new Error("Error collect season loot!");
    }
    this._collected.push(e);
    let loot = this.structure.loots[e];
    SavesManager.save();
    ProcessManager.user.loots.addToOpen(UserLootOpened.makeSeason(loot, e, this.id));
  }
  isCollectable(e) {
    if (this._collected.indexOf(e) != -1) {
      return false;
    }
    let cell = this._structure.getCell(e);
    return cell && this._points >= cell.to;
  }
  async actualize() {
    if (GlobalTimer.sTime >= this.until) {
      await this.seasonComplete().catch((error) => {
        Logger.warn("Reg user season error:", error);
      });
    } else {
      this.checkTime();
    }
  }
  startNewSeason() {
    this.id++;
    this._points = 0;
    this._crowns = 0;
    this._collected = [];
    this.until = GlobalTimer.sTime + this.structure.time;
    SavesManager.save();
    ProcessManager.user.emit(UserEvent.SEASON_NEW);
    this.checkTime();
  }
  async seasonComplete() {
    if (this._structure) {
      let bankCoins = this.getBankCoins();
      if (bankCoins > 0) {
        ProcessManager.user.resources.append(ResourceType.COINS, bankCoins, "reward", "season_bank");
      }
      SavesManager.save();
      ProcessManager.user.emit(UserEvent.SEASON_COMPLETE);
    }
    this.startNewSeason();
  }
  registerWin(crowns) {
    if (this.points < this.structure.totalPoints) {
      this._points++;
    } else if (this._crowns + crowns <= this.structure.bank.totalCrowns) {
      this._crowns += crowns;
    } else {
      this._crowns = this.structure.bank.totalCrowns;
    }
    SavesManager.save();
  }
  checkTime() {
    clearTimeout(this.timer);
    let e = this.until - GlobalTimer.sTime;
    const value = 86400000;
    e = value < e ? value : e;
    this.timer = setTimeout(this.actualize.bind(this), e);
  }
  get points() {
    return this._points;
  }
  get collected() {
    return this._collected;
  }
  get crowns() {
    return this._crowns;
  }
  get structure() {
    return this._structure;
  }
  getCurrentCell() {
    let undefinedValue;
    for (let cell of this.structure.cells) {
      undefinedValue = cell;
      if (!this.hasCollected(cell.baseLootIndex)) {
        break;
      }
      if (!this.hasCollected(cell.passLootIndex)) {
        break;
      }
      undefinedValue = undefined;
    }
    return undefinedValue;
  }
  hasCollected(e) {
    return this._collected.indexOf(e) != -1;
  }
  getBankCoins() {
    return Math.floor(this.crowns / this.structure.bank.partCrown) * this.structure.bank.partCoins;
  }
  getData() {
    return {
      id: this.id,
      until: this.until,
      points: this.points,
      crowns: this.crowns,
      collected: this.collected,
    };
  }
}
