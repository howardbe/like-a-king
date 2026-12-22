export class GameActionData extends Object {
  constructor(uid, mode, params = {}) {
    super();
    this.uid = uid;
    this.mode = mode;
    this.params = params;
  }
  getParam(unnamed) {
    return this.params[unnamed];
  }
}
