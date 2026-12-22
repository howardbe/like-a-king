export class LocationMode {
  constructor(id, players) {
    this.id = id;
    this.players = players;
    LocationMode.MAP[id] = this;
  }
  equals(other) {
    return this.id == other.id;
  }
  static getByKey(mode) {
    return LocationMode.MAP[mode];
  }
  static MAP = [];
  static P2P = new LocationMode("1", 2);
  static P2P_FRIENDLY = new LocationMode("2", 2);
  static ARENA = new LocationMode("3", 4);
  static TRAINING = new LocationMode("training", 2);
  static TUTORIAL1 = new LocationMode("t1", 2);
  static TUTORIAL2 = new LocationMode("t2", 2);
  static TUTORIAL3 = new LocationMode("t3", 2);
  static TUTORIAL4 = new LocationMode("t4", 2);
}
