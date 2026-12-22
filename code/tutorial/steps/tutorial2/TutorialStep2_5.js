import { TutorialStep } from "../TutorialStep.js";
import { AppScene } from "../../../main/scene/AppScene.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { UserEvent } from "../../../collections/user/UserEvent.js";
import { UserLootState } from "../../../collections/user/userLoots/UserLootState.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { TutorialManager } from "../../TutorialManager.js";
import { TutorialConf } from "../../TutorialConf.js";
import { TutorialBubble } from "../../assets/TutorialBubble.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class TutorialStep2_5 extends TutorialStep {
  constructor(data) {
    super(data);
    this.makeShelter();
    this.bubble = new TutorialBubble(this.container, Locale.getByKey(LocaleMap.T_2_5), 0, 300, 1000);
  }
  async show() {
    await super.show(false);
    this.box = this.data.box;
    await this.selectObject(this.box);
    this.bubble.show(0.5);
    let sprite = new Sprite(Texture.fromImage("tutorShelter.png"));
    sprite.anchor.set(0.5);
    sprite.width = AppScene.fsWidth;
    sprite.height = AppScene.fsHeight;
    sprite.alpha = 0;
    sprite.interactive = true;
    this.container.addChild(sprite);
    ProcessManager.user.addListener(UserEvent.LOOT_REFRESH_EVENT, this.checkTime, this);
  }
  async checkTime(e) {
    if (e.box.id == "tutorLoot1" && e.state.isEquals(UserLootState.READY)) {
      await this.hide();
      e.open();
    }
  }
  async hide() {
    TutorialManager.instance.destroyScript(TutorialConf.TUTORIAL_2);
    ProcessManager.user.removeListener(UserEvent.LOOT_REFRESH_EVENT, this.checkTime, this);
    await super.hide();
  }
  async hideComplete() {
    delete this.box;
    return super.hideComplete();
  }
}
