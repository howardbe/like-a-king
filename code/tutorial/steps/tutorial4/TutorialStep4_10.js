import { TutorialStep } from "../TutorialStep.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
export class TutorialStep4_10 extends TutorialStep {
  constructor(data) {
    super(data);
    this.makeText(Locale.getByKey(LocaleMap.T_4_10), 300);
  }
  async showComplete() {
    await super.showComplete();
    this.timer = setTimeout(this.hide.bind(this), 5000);
  }
  async hide() {
    clearTimeout(this.timer);
    return super.hide();
  }
}
