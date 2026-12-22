import { Collections } from "../../Collections.js";
export class UserCardItem {
  constructor(id, t) {
    this.id = id;
    this.exp = t.exp;
    this.lvl = t.lvl;
    this.isNew = t.isNew;
    this.structure = Collections.cards.getById(id, this.lvl);
  }
  updateStructure() {
    this.structure = Collections.cards.getById(this.id, this.lvl);
  }
  getData() {
    return {
      id: this.id,
      exp: this.exp,
      lvl: this.lvl,
      isNew: this.isNew,
    };
  }
}
