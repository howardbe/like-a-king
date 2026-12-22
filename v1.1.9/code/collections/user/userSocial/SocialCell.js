import { SocialMessage } from "./SocialMessage.js";
import { SocialCellUser } from "./SocialCellUser.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { UserEvent } from "../UserEvent.js";
import { UserSocial } from "./UserSocial.js";
export class SocialCell {
  constructor(cell) {
    this.unreadCount = 0;
    this.id = cell.id;
    this.type = cell.type;
    this.cursor = cell.cursor;
    this.users = {};
    this.messages = [];
    let user;
    let users = cell.users;
    let socialCellUser;
    for (let userKey in users) {
      user = users[userKey];
      socialCellUser = new SocialCellUser(userKey, user.name, user.cursor);
      this.users[userKey] = socialCellUser;
      if (userKey != ProcessManager.user.uid) {
        this.name = socialCellUser.name;
      }
    }
  }
  async mergeMessages(messages) {
    for (let message of messages) {
      this.messages.push(message);
    }
    this.messages.sort(SocialCell.sortMessages);
    this.removeOldMessages();
  }
  async addMessage(cursor, uid, message, time) {
    if (cursor <= this.cursor) {
      return;
    }
    this.cursor = cursor;
    let socialMessage;
    let user = this.users[uid];
    socialMessage = new SocialMessage(cursor, uid, user ? user.name : uid, message, time);
    this.messages.push(socialMessage);
    this.removeOldMessages();
    ProcessManager.user.emit(UserEvent.CHAT_MESSAGE, this, socialMessage);
    return socialMessage;
  }
  removeOldMessages() {
    if (this.messages.length > UserSocial.MAX_MESSAGES) {
      this.messages.splice(0, this.messages.length - UserSocial.MAX_MESSAGES);
    }
    this.unreadCount = 0;
    for (let message of this.messages) {
      this.unreadCount += message.isRead ? 0 : 1;
    }
    ProcessManager.user.social.checkUpdates();
  }
  markAsRead() {
    for (let message of this.messages) {
      message.isRead = true;
    }
    this.unreadCount = 0;
    ProcessManager.user.social.checkUpdates();
    ProcessManager.user.emit(UserEvent.CHAT_READ, this);
    ProcessManager.user.social.cache.flushCache();
  }
  static sortMessages(unnamed, unnamed2) {
    if (unnamed.id > unnamed2.id) {
      return 1;
    } else if (unnamed.id < unnamed2.id) {
      return -1;
    }
    return 0;
  }
}
