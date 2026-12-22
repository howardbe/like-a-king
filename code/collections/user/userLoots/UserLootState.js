export class UserLootState {
  constructor(key) {
    this.key = key;
    UserLootState.map[key] = this;
  }
  isEquals(other) {
    return this.key == other.key;
  }
  static getByKey(state) {
    return UserLootState.map[state];
  }
  static map = [];
  static LOCKED = new UserLootState("0");
  static UNLOCKING = new UserLootState("1");
  static READY = new UserLootState("3");
  static BLOCK = new UserLootState("4");
}
