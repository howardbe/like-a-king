import { ChatNavigationRadioCell, ChatNavigationCellType } from "./ChatNavigationRadioCell.js";
import { ChatNavigationPane } from "../ChatNavigationPane.js";
import { Fonts } from "../../../../../collections/fonts/Fonts.js";
import { ProcessManager } from "../../../../../main/ProcessManager.js";
import { UserEvent } from "../../../../../collections/user/UserEvent.js";
import { UserStatus } from "../../../../../collections/user/UserStatus.js";
import { Logger } from "../../../../../com/valsap/utils/Logger.js";
import { SocialCellType } from "../../../../../collections/user/userSocial/UserSocial.js";
import { UserOnlineIndicator } from "../../assets/UserOnlineIndicator.js";
const BitmapText = PIXI.extras.BitmapText;
export class ChatNavigationUserCell extends ChatNavigationRadioCell {
  constructor(cell) {
    super(ChatNavigationCellType.SUB_CELL);
    if (cell.type != SocialCellType.FRIEND) {
      Logger.warn("Init social user cell error: Trying init not user cell");
      return;
    }
    this.cell = cell;
    for (let userKey in cell.users) {
      if (ProcessManager.user.uid != userKey) {
        this.friend = cell.users[userKey];
        break;
      }
    }
    if (!this.friend) {
      Logger.warn("Init social user cell error: User is not found");
      return;
    }
    this.onlineIndicator = new UserOnlineIndicator();
    this.onlineIndicator.setUser(this.friend.uid);
    this.onlineIndicator.position.set(-ChatNavigationPane.CELL_WIDTH / 2 + 80, 0);
    this.addChild(this.onlineIndicator);
    this.nameField = new BitmapText(this.friend.name, Fonts.CHAT_MENU_NAVI_FRIEND_NAME);
    this.nameField.position.set(this.onlineIndicator.x + 30, -this.nameField.textHeight / 2);
    this.addChild(this.nameField);
    this.counterField = new BitmapText("", Fonts.CHAT_MENU_NAVI_MESS_COUNT);
    this.counterField.anchor = 1;
    this.counterField.position.set(ChatNavigationPane.CELL_WIDTH / 2 - 10, this.counterField.textHeight / 2);
    this.addChild(this.counterField);
  }
  updateStatus() {
    let unnamed = this.onlineIndicator.update();
    this.nameField.tint = unnamed == UserStatus.OFFLINE ? 7519743 : null;
  }
  updateCounter(unnamed) {
    if (!unnamed || this.cell.id == unnamed.id) {
      this.counterField.text = this.cell.unreadCount ? this.cell.unreadCount + "" : "";
    }
  }
  async activate() {
    this.updateStatus();
    this.updateCounter();
    ProcessManager.user.addListener(UserEvent.USER_STATES, this.updateStatus, this);
    ProcessManager.user.addListener(UserEvent.CHAT_READ, this.updateCounter, this);
    ProcessManager.user.addListener(UserEvent.CHAT_MESSAGE, this.updateCounter, this);
    return super.activate();
  }
  async deactivate() {
    ProcessManager.user.removeListener(UserEvent.USER_STATES, this.updateStatus, this);
    ProcessManager.user.removeListener(UserEvent.CHAT_READ, this.updateCounter, this);
    ProcessManager.user.removeListener(UserEvent.CHAT_MESSAGE, this.updateCounter, this);
    return super.deactivate();
  }
}
