import { ChatBaseMessage } from "./ChatBaseMessage.js";
import { ProcessManager } from "../../../../../main/ProcessManager.js";
export class ChatTextMessage extends ChatBaseMessage {
  async init(data) {
    this.data = data;
    this.setTime(data.time);
    let value = data.uid == ProcessManager.user.uid;
    this.nameField.text = data.name;
    this.messageField.text = data.message;
    this.messageField.tint = value ? 11199574 : undefined;
    await this.onResize();
  }
}
