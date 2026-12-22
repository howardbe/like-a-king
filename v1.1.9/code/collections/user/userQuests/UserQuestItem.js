import { Collections } from "../../Collections.js";
export class UserQuestItem {
  constructor(id, time, value) {
    this.id = id;
    this.time = time;
    this.value = value;
    this.structure = Collections.quests.getById(id);
  }
  isDone() {
    return this.value == UserQuestItem.DONE;
  }
  static DONE = -1;
}
