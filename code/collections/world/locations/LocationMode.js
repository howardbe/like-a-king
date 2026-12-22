import { LocaleMap } from "../../locale/LocaleMap.js";
export class LocationMode {
  constructor(id, name, description, icon) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.icon = icon;
    LocationMode.MAP[id] = this;
  }
  equals(other) {
    return this.id == other.id;
  }
  static getByKey(mode) {
    return LocationMode.MAP[mode];
  }
  isLocalMode() {
    return [LocationMode.P2P, LocationMode.TUTORIAL, LocationMode.CAMPAIGN].indexOf(this) != -1;
  }
  isTutorial() {
    return this == LocationMode.TUTORIAL;
  }
  static MAP = [];
  static P2P = new LocationMode(
    "1",
    LocaleMap.LOCATION_MODE_P2P,
    LocaleMap.LOCATION_MODE_P2P_DESC,
    "gameMode_classicIcon.png",
  );
  static TUTORIAL = new LocationMode(
    "tutorial",
    LocaleMap.LOCATION_MODE_TRAINING,
    LocaleMap.LOCATION_MODE_TRAINING_DESC,
    "gameMode_trainingIcon.png",
  );
  static CAMPAIGN = new LocationMode("campaign", LocaleMap.LOCATION_MODE_TRAINING);
}
