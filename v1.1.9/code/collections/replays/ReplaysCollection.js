export class ReplaysCollection {
  constructor() {
    this.collection = [];
  }
  addToCache(replay) {
    let replay2 = replay;
    this.collection[replay2.gid] = replay2;
  }
  getById(id) {
    return this.collection[id];
  }
}
