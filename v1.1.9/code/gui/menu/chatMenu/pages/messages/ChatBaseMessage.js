import { PaneCell } from "../../../../../com/valsap/ui/pane/PaneCell.js";
import { Fonts } from "../../../../../collections/fonts/Fonts.js";
import { Locale } from "../../../../../collections/locale/Locale.js";
import { GlobalScene } from "../../../../../main/scene/GlobalScene.js";
import { GlobalTimer } from "../../../../../main/time/GlobalTimer.js";
import { ChatMessagesPane } from "../../ChatMessagesPane.js";
const BitmapText = PIXI.extras.BitmapText;
const Container = PIXI.Container;
export class ChatBaseMessage extends PaneCell {
  constructor(xCount, yCount, unnamed, unnamed2) {
    super(xCount, yCount);
    this.container = new Container();
    this.addChild(this.container);
    this.nameField = new BitmapText("", unnamed ? unnamed : Fonts.CHAT_MENU_MB_NAME);
    this.timeField = new BitmapText("", Fonts.CHAT_MENU_MB_TIME);
    this.messageField = new BitmapText("", unnamed2 ? unnamed2 : Fonts.CHAT_MENU_MB_MESS);
    this.messageField.y = 50;
    this.container.addChild(this.nameField, this.timeField, this.messageField);
  }
  setTime(time) {
    this.time = time;
  }
  changeTime() {
    if (this.time) {
      this.timeField.text = " | " + Locale.getTimeRelativeStr((GlobalTimer.sTime - this.time) / 1000);
      this.timeField.position.set(this.nameField.textWidth + 10, this.nameField.y);
      setTimeout(this.changeTime.bind(this), 5000);
    }
  }
  async activate() {
    this.changeTime();
    return super.activate();
  }
  async deactivate() {
    clearTimeout(this.timer);
    return super.deactivate();
  }
  async onResize() {
    this.messageField.maxWidth = GlobalScene.fsWidth - 540;
    let height = this.container.height;
    this.container.y = -height / 2;
    this.yCount = Math.ceil(height / ChatMessagesPane.PANE_CELL_HEIGHT) + 1;
  }
}
