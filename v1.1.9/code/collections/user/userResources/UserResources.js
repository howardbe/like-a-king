import { UserResourceItem } from "../../../../../code/collections/user/userResources/UserResourceItem.js";
import { UserResourcesEvent } from "../../../../../code/collections/user/userResources/UserResourcesEvent.js";
import { Collections } from "../../Collections.js";
const EventEmitter = PIXI.utils.EventEmitter;
export class UserResources extends EventEmitter {
  constructor() {
    super();
    this.list = [];
  }
  init(unnamed) {
    let unnamed2;
    for (let allItemKey in Collections.resources.getAll()) {
      unnamed2 = this.getByType(allItemKey);
      this.setResource(unnamed2, unnamed[allItemKey] ? unnamed[allItemKey].count : 0);
    }
  }
  spend(id, unnamed) {
    let unnamed2 = this.getByType(id);
    if (unnamed2.count < unnamed) {
      throw new Error("Spend resource error: " + id + " is not enough");
    }
    this.setResource(unnamed2, unnamed2.count - unnamed);
  }
  append(id, unnamed) {
    let unnamed2 = this.getByType(id);
    this.setResource(unnamed2, unnamed2.count + unnamed);
  }
  setResource(resource, unnamed) {
    resource.count = unnamed;
    this.emit(UserResourcesEvent.REFRESH, resource);
  }
  isEnough(id, priceItem) {
    return this.getByType(id).count >= priceItem;
  }
  getByType(id) {
    let listItem = this.list[id];
    if (!listItem) {
      listItem = new UserResourceItem(id, 0);
      this.list[id] = listItem;
    }
    return listItem;
  }
}
