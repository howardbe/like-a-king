import { StaticStore } from "../../com/valsap/net/sources/StaticStore.js";
import { Locale } from "../locale/Locale.js";
import { SocProvider } from "../../soc/SocProvider.js";
import { GlobalTimer } from "../../main/time/GlobalTimer.js";
export class AppData {
  constructor() {
    if (AppData.instance) {
      throw new Error("AppData is singleton");
    }
  }
  async init() {
    let data = StaticStore.getResource("app_data").data;
    this.news = [];
    let news = data.news;
    if (data.news && data.news.length) {
      let newsAppItem;
      for (let newsItem of news) {
        newsAppItem = new NewsAppItem(newsItem);
        if (!newsItem.pl || newsItem.pl.indexOf(SocProvider.instance.platform.key) != -1) {
          this.news.push(newsAppItem);
        }
      }
    }
  }
  getNews() {
    if (!this.news.length) {
      return this.news;
    }
    for (let lastIndex = this.news.length - 1; lastIndex >= 0; lastIndex--) {
      if (!this.news[lastIndex].isActual()) {
        this.news.splice(lastIndex, 1);
      }
    }
    return this.news;
  }
  static instance = new AppData();
}
export class NewsAppItem {
  constructor(newsItem) {
    this.id = newsItem.id;
    this.message = newsItem.message[Locale.instance.userLang];
    this.until = newsItem.until ? newsItem.until : Infinity;
  }
  isActual() {
    return GlobalTimer.sTime < this.until;
  }
}
