import { ProcessManager } from "../../../main/ProcessManager.js";
import { UserEvent } from "../UserEvent.js";
import { SocialCell } from "./SocialCell.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { SocialCache } from "./SocialCache.js";
import { AppData } from "../../appData/AppData.js";
export class UserSocial {
  async init(unnamed) {
    this.invites = unnamed.invites;
    this.friendsMax = unnamed.friendsMax;
    if (!this.cells) {
      this.cells = [];
      this.friends = [];
      this.friendsCount = 0;
      this.cache = new SocialCache();
      for (let cell of unnamed.cells) {
        await this.addCell(cell, false);
      }
      await this.cache.init(this.cells);
    } else {
      let cell2;
      let list = [];
      let flag;
      for (let cellKey in this.cells) {
        flag = true;
        for (let cell3 of unnamed.cells) {
          if (cell3.id == cellKey) {
            flag = false;
            break;
          }
        }
        if (flag) {
          list.push(cellKey);
        }
      }
      for (let unnamed2 of list) {
        await this.removeCell(unnamed2);
      }
      for (let cell4 of unnamed.cells) {
        cell2 = this.cells[cell4.id];
        if (cell2) {
          continue;
        }
        await this.addCell(cell4, false);
      }
    }
    this.checkUpdates();
  }
  checkUpdates() {
    if (this.invites.length) {
      this.isUpdated = true;
      return;
    }
    let cell;
    for (let cellKey in this.cells) {
      cell = this.cells[cellKey];
      if (cell.unreadCount) {
        this.isUpdated = true;
        return;
      }
    }
    for (let newsItem of AppData.instance.getNews()) {
      if (!this.cache.isReadNews(newsItem.id)) {
        this.isUpdated = true;
        return;
      }
    }
    this.isUpdated = false;
  }
  addInvite(id, type, name, time) {
    let socialInviteData = new SocialInviteData(id, type, name, time);
    this.invites.push(socialInviteData);
    this.checkUpdates();
    ProcessManager.user.emit(UserEvent.INVITE_FRIEND, socialInviteData);
    return socialInviteData;
  }
  removeInvite(id) {
    let invite;
    for (let index = 0; index < this.invites.length; index++) {
      invite = this.invites[index];
      if (invite.id === id) {
        this.invites.splice(index, 1);
        this.checkUpdates();
        ProcessManager.user.emit(UserEvent.REJECT_INVITING_FRIEND, invite);
      }
    }
  }
  async addCell(cell, unnamed = true) {
    let socialCell = new SocialCell(cell);
    this.cells[cell.id] = socialCell;
    if (socialCell.type == SocialCellType.FRIEND) {
      for (let userKey in socialCell.users) {
        if (userKey != ProcessManager.user.uid) {
          this.removeInvite(userKey);
          this.friends[userKey] = socialCell.users[userKey];
          this.friendsCount++;
        }
      }
    }
    if (unnamed) {
      await this.cache.addCell(socialCell);
      ProcessManager.user.emit(UserEvent.ADD_FRIEND, socialCell);
    }
    return socialCell;
  }
  async removeCell(id) {
    let cell = this.cells[id];
    if (!cell) {
      Logger.warn("Remove social cell error");
      return;
    }
    if (cell.type == SocialCellType.FRIEND) {
      for (let userKey in cell.users) {
        if (userKey != ProcessManager.user.uid) {
          delete this.friends[userKey];
          this.friendsCount--;
          break;
        }
      }
    }
    delete this.cells[id];
    await this.cache.clearCache(cell.id);
    ProcessManager.user.emit(UserEvent.REMOVE_FRIEND, cell);
    return cell;
  }
  isInviteAble(uid) {
    return (
      uid != ProcessManager.user.uid &&
      ProcessManager.user.level >= UserSocial.MIN_LEVEL &&
      this.friendsCount < this.friendsMax &&
      !this.friends[uid]
    );
  }
  static MIN_LEVEL = 3;
  static MAX_MESSAGES = 50;
}
export class SocialInviteData {
  constructor(id, type, name, time) {
    this.id = id;
    this.name = name;
    this.time = time;
    this.type = type;
  }
}
export class SocialCellType {
  static FRIEND = 1;
  static CLAN = 2;
}
