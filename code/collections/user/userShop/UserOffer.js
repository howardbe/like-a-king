import { Collections } from "../../Collections.js";
export class UserOffer {
  constructor(id, completed, data) {
    this.id = id;
    this.structure = Collections.offers.getById(id);
    this.completed = completed;
    this.data = data;
  }
}
