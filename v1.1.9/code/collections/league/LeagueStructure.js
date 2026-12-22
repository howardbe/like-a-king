import { Locale } from "../locale/Locale.js";
export class LeagueStructure {
  constructor(id, unnamed) {
    this.id = id;
    this.from = unnamed.from;
    this.to = unnamed.to;
    this.win = unnamed.win;
    this.lose = unnamed.lose;
    this.name = Locale.getByKey("LEAGUE_" + this.id);
    this.icon = "league_" + this.id + ".png";
    this.loots = unnamed.loots;
  }
}
