import { UserKingItem } from "./UserKingItem.js";
export class UserKings {
  init(e) {
    this.active = e.active;
    this.list = {};
    let list = e.list;
    for (let listItemKey in list) {
      this.list[listItemKey] = new UserKingItem(listItemKey);
    }
  }
  getById(id) {
    return this.list[id];
  }
  getActive() {
    return this.list[this.active];
  }
  getData() {
    let result = {
      active: this.active,
      list: {},
    };
    for (let listItemKey in this.list) {
      result.list[listItemKey] = this.list[listItemKey].getData();
    }
    return result;
  }
}
