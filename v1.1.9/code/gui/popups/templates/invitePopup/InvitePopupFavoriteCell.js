import { InvitePopupCell } from "./InvitePopupCell.js";
import { SocProvider } from "../../../../soc/SocProvider.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
export class InvitePopupFavoriteCell extends InvitePopupCell {
  constructor(structure) {
    super(structure);
    this.titleField.text = Locale.getByKey(LocaleMap.Q_VIR_SOC_FAVORITE);
    this.descField.text = Locale.getByKey(LocaleMap.Q_VIR_SOC_FAVORITE_DESC);
    this.button.label = Locale.getByKey(LocaleMap.ADD);
  }
  actualize(callback) {
    this.button.view.visible = false;
    this.waiter.show();
    this.setIsDone(false);
    SocProvider.operator.isFavorite((isDone) => {
      this.waiter.hide();
      this.button.view.visible = !isDone;
      this.setIsDone(isDone);
      callback(this.isDone);
    });
  }
  action() {
    super.action();
    SocProvider.operator.toFavorite((isDone) => {
      this.button.view.visible = !isDone;
      this.setIsDone(isDone);
    });
  }
}
