import { InvitePopupCell } from "./InvitePopupCell.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { SocProvider } from "../../../../soc/SocProvider.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import * as sprintf from "sprintf";
import { ProcessManager } from "../../../../main/ProcessManager.js";
const BitmapText = PIXI.extras.BitmapText;
export class InvitePopupFriendsCell extends InvitePopupCell {
  constructor(structure) {
    super(structure);
    this.titleField.text = sprintf.sprintf(Locale.getByKey(LocaleMap.Q_VIR_SOC_FRIENDS), structure.value);
    this.descField.text = Locale.getByKey(LocaleMap.Q_VIR_SOC_FRIENDS_DESC);
    this.button.label = Locale.getByKey(LocaleMap.INVITE);
    this.countField = new BitmapText("", Fonts.INVITE_POPUP_COUNTER);
    this.countField.position.set(
      this.titleField.x + this.titleField.textWidth + 10,
      this.titleField.y + this.titleField.textHeight / 2 - this.countField.textHeight / 2,
    );
    this.addChild(this.countField);
  }
  actualize(callback) {
    let value = ProcessManager.user.quests.getByID(this.quest.id).value;
    if (value < this.quest.value && value != -2) {
      this.setIsDone(false);
      this.countField.text = value + "/" + this.quest.value;
      this.button.view.visible = this.countField.visible = true;
    } else {
      this.button.view.visible = this.countField.visible = false;
      this.setIsDone(true);
    }
    callback(this.isDone);
  }
  action() {
    SocProvider.operator.inviteFriends(SocProvider.data.inviteableFriends, Locale.getByKey(LocaleMap.INVITE_MESSAGE));
  }
}
