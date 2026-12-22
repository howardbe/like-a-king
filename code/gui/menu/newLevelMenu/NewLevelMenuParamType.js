export class NewLevelMenuParamType {
  constructor(value) {
    this.value = value;
  }
  static HP = new NewLevelMenuParamType("hp");
  static MINE = new NewLevelMenuParamType("mine");
}
