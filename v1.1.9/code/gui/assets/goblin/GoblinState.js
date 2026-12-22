export class GoblinState {
  constructor(key, states) {
    this.key = key;
    this.states = states;
  }
  static BASE = new GoblinState(1, [
    "idle1",
    "idle1",
    "idle1",
    "idle1",
    "idle1",
    "idle2",
    "idle2",
    "idle2",
    "idle2",
    "idle3",
    "idle4",
  ]);
}
