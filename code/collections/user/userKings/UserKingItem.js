import { Collections } from "../../Collections.js";
export class UserKingItem {
  constructor(id) {
    this.id = id;
    this.structure = Collections.kings.getById(this.id);
    this.race = Collections.races.getById(this.structure.race);
  }
  getData() {
    return {};
  }
}
