export class GameItemState {
  constructor(key) {
    this.key = key;
  }
  equals(other) {
    return this.key == other.key;
  }
  isAlive() {
    return this.key != GameItemState.UNDEFINED.key && this.key != GameItemState.DEATH.key;
  }
  static UNDEFINED = new GameItemState("undefined");
  static CASTLE_START = new GameItemState("castle_start");
  static MINE_WORK = new GameItemState("mine_work");
  static BASE = new GameItemState("base");
  static ACTION = new GameItemState("action");
  static BUILD = new GameItemState("build");
  static DESTROY = new GameItemState("destroy");
  static DEATH = new GameItemState("death");
  static MOVE = new GameItemState("move");
  static ATTACK = new GameItemState("attack");
  static HIT = new GameItemState("hit");
  static MISS = new GameItemState("miss");
  static LEAVE = new GameItemState("leave");
  static CREATE = new GameItemState("create");
  static WAIT = new GameItemState("wait");
}
