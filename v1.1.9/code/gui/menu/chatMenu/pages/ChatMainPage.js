import { ChatBasePage } from "./ChatBasePage.js";
import { ChatMessagesPane } from "../ChatMessagesPane.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { UserEvent } from "../../../../collections/user/UserEvent.js";
import { ChatFriendInvitingMessage } from "./messages/ChatFriendInvitingMessage.js";
import { MainEmptyInfo } from "./emtyes/MainEmptyInfo.js";
import { AppData } from "../../../../collections/appData/AppData.js";
import { ChatNewsMessage } from "./messages/ChatNewsMessage.js";
export class ChatMainPage extends ChatBasePage {
  async init() {
    this.pane = new ChatMessagesPane(this, 0);
    this.emptyInfo = new MainEmptyInfo(this);
    return super.init();
  }
  async addInvite(id) {
    let chatFriendInvitingMessage = new ChatFriendInvitingMessage(1, 1);
    await chatFriendInvitingMessage.init(id);
    await this.pane.addCell(chatFriendInvitingMessage);
    await this.refresh();
  }
  async removeInvite(id) {
    for (let cell of this.pane.cells) {
      if (cell.request === id) {
        await this.pane.removeCells([cell]);
        break;
      }
    }
    await this.refresh();
  }
  async refresh() {
    if (ProcessManager.user.social.invites.length || AppData.instance.getNews().length) {
      this.pane.visible = true;
      await this.emptyInfo.hide();
    } else {
      this.pane.visible = false;
      await this.emptyInfo.show();
    }
  }
  async activate() {
    await this.refresh();
    await this.pane.show();
    let list = [];
    let chatNewsMessage;
    for (let newsItem of AppData.instance.getNews()) {
      chatNewsMessage = new ChatNewsMessage(1, 1);
      await chatNewsMessage.init(newsItem);
      list.push(chatNewsMessage);
      ProcessManager.user.social.cache.markNewsAsRead(newsItem.id);
    }
    for (let invite of ProcessManager.user.social.invites) {
      chatNewsMessage = new ChatFriendInvitingMessage(1, 1);
      await chatNewsMessage.init(invite);
      list.push(chatNewsMessage);
    }
    await this.pane.addCells(list);
    ProcessManager.user.addListener(UserEvent.INVITE_FRIEND, this.addInvite, this);
    ProcessManager.user.addListener(UserEvent.REJECT_INVITING_FRIEND, this.removeInvite, this);
    return super.activate();
  }
  async deactivate() {
    await this.pane.hide();
    ProcessManager.user.removeListener(UserEvent.INVITE_FRIEND, this.addInvite, this);
    ProcessManager.user.removeListener(UserEvent.REJECT_INVITING_FRIEND, this.removeInvite, this);
    return super.deactivate();
  }
  async onResize() {
    await super.onResize();
    await this.pane.onResize();
  }
}
