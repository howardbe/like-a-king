import { RacePlaceTextures } from "./RacePlaceTextures.js";
import { GameConfig } from "../../../game/GameConfig.js";
export class RaceStructure {
  constructor(id, t) {
    this.id = id;
    this.isClosed = t.closed;
    this.name = t.name;
    this.castle = t.castle;
    if (this.id != GameConfig.NEUTRAL_UID) {
      if (!this.isClosed) {
        this.hover = t.hover;
        this.builder = t.builder;
        this.place = new RacePlaceTextures(t.place);
      }
    }
  }
  isNeutral() {
    return this.id == GameConfig.NEUTRAL_RACE;
  }
}
