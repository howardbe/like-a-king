import { SavesManager } from "../../main/SavesManager.js";
export class UserStates {
  init(e) {
    this.winsRow = e ? e.winsRow : 0;
    this.losesRow = e ? e.losesRow : 0;
    this.wins = e ? e.wins : 0;
    this.loses = e ? e.loses : 0;
    this.total = e ? e.total : 0;
  }
  onWin() {
    this.wins++;
    this.winsRow++;
    this.losesRow = 0;
    SavesManager.save();
  }
  onLose() {
    this.loses++;
    this.losesRow++;
    this.winsRow = 0;
    SavesManager.save();
  }
  incTotal() {
    this.total++;
    SavesManager.save();
  }
  getPercent() {
    if (this.total) {
      return Math.floor((this.wins / this.total) * 100);
    } else {
      return 100;
    }
  }
  getData() {
    return {
      winsRow: this.winsRow,
      losesRow: this.losesRow,
      wins: this.wins,
      loses: this.loses,
      total: this.total,
    };
  }
}
