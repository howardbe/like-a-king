import { InvitePopupCell } from "./InvitePopupCell.js";
import { SocProvider } from "../../../../soc/SocProvider.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
export class InvitePopupGroupCell extends InvitePopupCell {
  constructor(structure) {
    super(structure);
    this.titleField.text = Locale.getByKey(LocaleMap.Q_VIR_SOC_GROUP);
    this.descField.text = Locale.getByKey(LocaleMap.Q_VIR_SOC_GROUP_DESC);
    this.button.label = Locale.getByKey(LocaleMap.GROUP);
  }
  actualize(callback) {
    this.button.view.visible = false;
    this.waiter.show();
    this.setIsDone(false);
    SocProvider.data.getUserGroups((list) => {
      this.waiter.hide();
      let isDone = list.indexOf(SocProvider.instance.communityID) != -1;
      this.button.view.visible = !isDone;
      this.setIsDone(isDone);
      callback(isDone);
    });
  }
  action() {
    window.open(SocProvider.instance.communityURL, "_blank");
  }
}
