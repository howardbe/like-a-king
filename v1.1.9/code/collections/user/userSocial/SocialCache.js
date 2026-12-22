import { LocalStorage } from "../../../com/valsap/utils/LocalStorage.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { UserEvent } from "../UserEvent.js";
export class SocialCache {
  async init(cells) {
    this.cells = cells;
    let unnamed = LocalStorage.get(SocialCache.CACHE_KEY);
    this.cache = {};
    if (unnamed) {
      for (let unnamed3 in unnamed) {
        this.cache[unnamed3] = new SocialCacheCell(unnamed3, unnamed[unnamed3].cursor, unnamed[unnamed3].messages);
      }
    }
    let unnamed2 = LocalStorage.get(SocialCache.NEWS_KEY);
    this.redNews = unnamed2 ? unnamed2 : [];
    for (let cellKey in cells) {
      await this.merge(cells[cellKey]).catch((error) => {
        Logger.warn("Merge cell error:", error);
      });
    }
    let list = [];
    for (let cacheItemKey in this.cache) {
      if (!cells[cacheItemKey]) {
        list.push(cacheItemKey);
      }
    }
    for (let unnamed4 of list) {
      delete this.cache[unnamed4];
    }
    this.flushCache();
  }
  async merge(cell) {
    let cacheItem = this.cache[cell.id];
    if (cacheItem) {
      await cell.mergeMessages(cacheItem.messages);
      cacheItem.messages = cell.messages;
      cacheItem.update();
      cell.cursor = cacheItem.cursor;
    } else {
      this.cache[cell.id] = new SocialCacheCell(cell.id, cell.cursor, cell.messages);
    }
  }
  flushCache() {
    for (let cacheItemKey in this.cache) {
      this.cache[cacheItemKey].update();
    }
    LocalStorage.add(SocialCache.CACHE_KEY, this.cache);
  }
  async addCell(cell) {
    this.cache[cell.id] = new SocialCacheCell(cell.id, cell.cursor, cell.messages);
    this.flushCache();
  }
  async clearCache(id) {
    delete this.cache[id];
    this.flushCache();
  }
  markNewsAsRead(id) {
    if (this.redNews[id]) {
      return;
    }
    this.redNews[id] = true;
    LocalStorage.add(SocialCache.NEWS_KEY, this.redNews);
    ProcessManager.user.social.checkUpdates();
    ProcessManager.user.emit(UserEvent.CHAT_READ);
  }
  isReadNews(id) {
    return this.redNews[id];
  }
  static CACHE_KEY = "social";
  static NEWS_KEY = "news";
}
export class SocialCacheCell {
  constructor(id, cursor, messages) {
    this.id = id;
    this.cursor = cursor;
    this.messages = messages;
  }
  update() {
    if (this.messages.length) {
      this.cursor = this.messages[this.messages.length - 1].id;
    }
  }
}
