import { BaseBehavior } from "../BaseBehavior.js";
export class EmoBehavior extends BaseBehavior {
  async startAction() {
    this.item.showEmo(this.data.getParam("emo"), this.data.getParam("pack"));
    await this.finishAction();
  }
}
