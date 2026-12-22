import { GlobalScene } from "../../../../../main/scene/GlobalScene.js";
import { ChatBaseMessage } from "./ChatBaseMessage.js";
import { ChatMessagesPane } from "../../ChatMessagesPane.js";
import { Fonts } from "../../../../../collections/fonts/Fonts.js";
import { Locale } from "../../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../../collections/locale/LocaleMap.js";
import * as sprintf from "sprintf";
import { ProcessManager } from "../../../../../main/ProcessManager.js";
export class ChatNewsMessage extends ChatBaseMessage {
  constructor(xCount, yCount) {
    super(xCount, yCount, Fonts.CHAT_MENU_NEWS_NAME, Fonts.CHAT_MENU_NEWS_MESS);
  }
  async init(newsItem) {
    this.newsItem = newsItem;
    this.nameField.text = Locale.getByKey(LocaleMap.CHAT_NEWS_NAME);
    this.messageField.text = sprintf.sprintf(this.newsItem.message, ProcessManager.user.userName);
    await this.onResize();
  }
  async onResize() {
    this.messageField.maxWidth = GlobalScene.fsWidth - 540;
    let height = this.container.height;
    this.container.y = -height / 2;
    this.yCount = Math.ceil(height / ChatMessagesPane.PANE_CELL_HEIGHT) + 1;
  }
}
