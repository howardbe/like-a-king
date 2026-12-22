import { TextButton } from "../../../../../../../code/com/valsap/ui/TextButton.js";
import { GlobalScene } from "../../../../../main/scene/GlobalScene.js";
import { UIComEvent } from "../../../../../../../code/com/valsap/ui/UIComEvent.js";
import { ActionMode } from "../../../../../connect/ActionMode.js";
import { MainConnection } from "../../../../../connect/MainConnection.js";
import { ProcessManager } from "../../../../../main/ProcessManager.js";
import { ChatBaseMessage } from "./ChatBaseMessage.js";
import { ChatMessagesPane } from "../../ChatMessagesPane.js";
import { LocaleMap } from "../../../../../collections/locale/LocaleMap.js";
import { Locale } from "../../../../../collections/locale/Locale.js";
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
export class ChatFriendInvitingMessage extends ChatBaseMessage {
  async init(request) {
    const value = 70;
    this.request = request;
    this.nameField.text = request.name;
    this.messageField.text = Locale.getByKey(LocaleMap.REQUEST_ALLY);
    this.setTime(request.time);
    this.confirmBtn = new TextButton(new Sprite(Texture.fromImage("greenButton.png")));
    this.confirmBtn.label = Locale.getByKey(LocaleMap.REQUEST_ALLY_CONFIRM);
    this.confirmBtn.attachSound("snd_clickBase");
    this.confirmBtn.view.x = this.confirmBtn.view.width / 2 + value;
    this.rejectBtn = new TextButton(new Sprite(Texture.fromImage("redButton.png")));
    this.rejectBtn.label = Locale.getByKey(LocaleMap.REQUEST_ALLY_REJECT);
    this.rejectBtn.attachSound("snd_clickBase");
    this.rejectBtn.view.x = this.confirmBtn.view.x + this.confirmBtn.view.width + 20;
    this.container.addChild(this.rejectBtn.view, this.confirmBtn.view);
    await this.onResize();
  }
  onReject() {
    ProcessManager.user.social.removeInvite(this.request.id);
    MainConnection.instance.send(ActionMode.REJECT_INVITING_FRIEND, {
      id: this.request.id,
    });
  }
  onConfirm() {
    MainConnection.instance.send(ActionMode.CONFIRM_FRIEND, {
      id: this.request.id,
    });
  }
  async activate() {
    this.rejectBtn.addListener(UIComEvent.TAP, this.onReject, this);
    this.confirmBtn.addListener(UIComEvent.TAP, this.onConfirm, this);
    return super.activate();
  }
  async deactivate() {
    this.rejectBtn.removeListener(UIComEvent.TAP, this.onReject, this);
    this.confirmBtn.removeListener(UIComEvent.TAP, this.onConfirm, this);
    return super.deactivate();
  }
  async onResize() {
    this.messageField.maxWidth = GlobalScene.fsWidth - 540;
    this.confirmBtn.view.y = this.rejectBtn.view.y = this.messageField.y + this.messageField.textHeight + 60;
    let height = this.container.height;
    this.container.y = -height / 2;
    this.yCount = Math.ceil(height / ChatMessagesPane.PANE_CELL_HEIGHT) + 1;
  }
}
