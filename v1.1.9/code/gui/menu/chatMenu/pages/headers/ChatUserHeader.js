import { Fonts } from "../../../../../collections/fonts/Fonts.js";
import { ChatHeader } from "./ChatHeader.js";
import * as sprintf from "sprintf";
import { LocaleMap } from "../../../../../collections/locale/LocaleMap.js";
import { ConfirmPopup } from "../../../../popups/templates/ConfirmPopup.js";
import { PopupMode } from "../../../../../../../code/gui/popups/PopupMode.js";
import { PopupsManager } from "../../../../popups/PopupsManager.js";
import { Locale } from "../../../../../collections/locale/Locale.js";
import { MainConnection } from "../../../../../connect/MainConnection.js";
import { ActionMode } from "../../../../../connect/ActionMode.js";
import { UIComEvent } from "../../../../../../../code/com/valsap/ui/UIComEvent.js";
import { Button } from "../../../../../com/valsap/ui/Button.js";
import { UserStates, UserStatus } from "../../../../../collections/user/UserStatus.js";
import { ProcessManager } from "../../../../../main/ProcessManager.js";
import { LocationMode } from "../../../../../collections/world/locations/LocationMode.js";
import { Logger } from "../../../../../com/valsap/utils/Logger.js";
import { MessagePopup } from "../../../../popups/templates/MessagePopup.js";
const BitmapText = PIXI.extras.BitmapText;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class ChatUserHeader extends ChatHeader {
  constructor(container) {
    super(container);
    this.nameField = new BitmapText("", Fonts.CHAT_MENU_HEAD_FRIEND_NAME);
    this.addChild(this.nameField);
    this.battleButton = new Button(new Sprite(Texture.fromImage("chatMenuBattleBtn.png")));
    this.addChild(this.battleButton.view);
    this.removeButton = new Button(new Sprite(Texture.fromImage("chatMenuRemoveBtn.png")));
    this.addChild(this.removeButton.view);
  }
  setData(cell) {
    this.cell = cell;
    this.nameField.text = this.cell.name;
    for (let userKey in this.cell.users) {
      if (ProcessManager.user.uid != userKey) {
        this.user = this.cell.users[userKey];
        break;
      }
    }
    this.onResize().catch((error) => {
      Logger.warn("Resize header error:", error);
    });
  }
  onBattle() {
    if (UserStates.getUser(this.user.uid) == UserStatus.ONLINE) {
      ProcessManager.inviteToBattle(LocationMode.P2P_FRIENDLY, this.user.uid);
    } else {
      PopupsManager.addPopup(MessagePopup, PopupMode.POPUP, {
        title: Locale.getByKey(LocaleMap.WARNING),
        message: Locale.getByKey(LocaleMap.INVITE_REJECT),
      });
    }
  }
  onRemoveFriend() {
    PopupsManager.addPopup(ConfirmPopup, PopupMode.QUEUE_PUSH, {
      confirmButton: Locale.getByKey(LocaleMap.OK),
      cancelButton: Locale.getByKey(LocaleMap.CANCEL),
      title: Locale.getByKey(LocaleMap.WARNING),
      message: sprintf.sprintf(Locale.getByKey(LocaleMap.REMOVE_ALLY_CONFIRMATION), this.cell.name),
      confirmCallback: () => {
        MainConnection.instance.send(ActionMode.REMOVE_FRIEND, {
          cell: this.cell.id,
        });
      },
    });
  }
  async activate() {
    this.removeButton.addListener(UIComEvent.TAP, this.onRemoveFriend, this);
    this.battleButton.addListener(UIComEvent.TAP, this.onBattle, this);
    return super.activate();
  }
  async deactivate() {
    this.removeButton.removeListener(UIComEvent.TAP, this.onRemoveFriend, this);
    this.battleButton.removeListener(UIComEvent.TAP, this.onBattle, this);
    return super.deactivate();
  }
  async onResize() {
    await super.onResize();
    this.nameField.y = this.backButton.view.y - this.nameField.textHeight / 2;
    this.removeButton.view.y = this.battleButton.view.y = this.backButton.view.y + 15;
    this.nameField.x = this.backButton.view.x + this.backButton.view.width / 2 + 30;
    this.removeButton.view.x = this.back.x + this.back.width;
    this.battleButton.view.x = this.removeButton.view.x - 130;
  }
}
