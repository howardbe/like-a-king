import { RacePlaceTextures } from "../../../../../code/collections/world/races/RacePlaceTextures.js";
import { RacesCollection } from "./RacesCollection.js";
import { GameConfig } from "../../../game/GameConfig.js";
export class RaceStructure {
  constructor(id, unnamed) {
    this.id = id;
    this.isClosed = unnamed.closed;
    let racesAsset = RacesCollection.RACES_ASSETS[id];
    if (this.id != GameConfig.NEUTRAL_UID) {
      this.mIcon = racesAsset.mIcon;
      this.cIcon = racesAsset.cIcon;
      this.tIcon = racesAsset.tIcon;
      this.name = racesAsset.name;
      this.description = racesAsset.description;
      this.cardFront = racesAsset.cardFront;
    } else {
      return;
    }
    this.deckCard = racesAsset.deckCard;
    if (this.isClosed) {
      return;
    }
    this.hover = racesAsset.hover;
    this.king = racesAsset.king;
    this.cards = unnamed.cards;
    this.place = new RacePlaceTextures(racesAsset.place);
    this.castle = unnamed.castle;
  }
  isNeutral() {
    return this.id == GameConfig.NEUTRAL_RACE;
  }
}
