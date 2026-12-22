import { ChatBasePage } from "./ChatBasePage.js";
import { ClanEmptyInfo } from "./emtyes/ClanEmptyInfo.js";
export class ChatClanTextingPage extends ChatBasePage {
  async init() {
    this.emptyInfo = new ClanEmptyInfo(this);
    return super.init();
  }
  async activate() {
    await super.activate();
    await this.emptyInfo.show();
  }
  async deactivate() {
    await super.deactivate();
    await this.emptyInfo.hide();
  }
  async onResize() {
    await super.onResize();
  }
}
