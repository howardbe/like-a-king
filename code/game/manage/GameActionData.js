export class GameActionData extends Object {
  constructor(uid, mode, params = {}) {
    super();
    this.uid = uid;
    this.mode = mode;
    this.params = params;
    this.time = this.getParam("s_t");
  }
  getParam(e) {
    return this.params[e];
  }
}
