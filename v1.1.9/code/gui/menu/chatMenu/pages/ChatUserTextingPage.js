import { ChatBasePage } from "./ChatBasePage.js";
import { ChatInput } from "../ChatInput.js";
import { ChatMessagesPane } from "../ChatMessagesPane.js";
import { UserEvent } from "../../../../collections/user/UserEvent.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { ChatTextMessage } from "./messages/ChatTextMessage.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { MainConnection } from "../../../../connect/MainConnection.js";
import { ActionMode } from "../../../../connect/ActionMode.js";
import { ChatUserHeader } from "./headers/ChatUserHeader.js";
export class ChatUserTextingPage extends ChatBasePage {
  async init() {
    this.pane = new ChatMessagesPane(this, 120);
    this.input = new ChatInput(this, this.sendMessage.bind(this));
    this.header = new ChatUserHeader(this);
    return super.init();
  }
  async setPageData(cell) {
    if (!cell) {
      throw new Error("Messages page data not found!");
    }
    this.cell = cell;
    this.header.setData(this.cell);
    await this.showMessages(this.cell.messages, false);
  }
  sendMessage(unnamed) {
    MainConnection.instance.send(ActionMode.CHAT_MESSAGE, {
      cell: this.cell.id,
      text: unnamed,
    });
  }
  async addMessage(id, uid) {
    if (this.cell.id != id.id) {
      return;
    }
    return this.showMessages([uid], true).catch((error) => {
      Logger.warn("Add message error:", error);
    });
  }
  async showMessages(list, unnamed) {
    let list2 = [];
    let chatTextMessage;
    for (let index = 0; index < list.length; index++) {
      chatTextMessage = new ChatTextMessage(1, 2);
      await chatTextMessage.init(list[index]);
      list2.push(chatTextMessage);
    }
    this.cell.markAsRead();
    await this.pane.addCells(list2, unnamed);
  }
  async activate() {
    await this.pane.show();
    await this.input.show();
    await this.header.show();
    ProcessManager.user.addListener(UserEvent.CHAT_MESSAGE, this.addMessage, this);
  }
  async deactivate() {
    await this.pane.hide();
    await this.input.hide();
    await this.header.hide();
    ProcessManager.user.removeListener(UserEvent.CHAT_MESSAGE, this.addMessage, this);
  }
  async onResize() {
    await super.onResize();
    await this.pane.onResize();
    await this.input.onResize();
    await this.header.onResize();
  }
}
