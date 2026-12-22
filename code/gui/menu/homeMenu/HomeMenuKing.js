import { ProcessManager } from "../../../main/ProcessManager.js";
import { StaticStore } from "../../../com/valsap/net/sources/StaticStore.js";
import { UserEvent } from "../../../collections/user/UserEvent.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { Character } from "../../assets/character/Character.js";
import { CharacterBubble } from "../../assets/character/CharacterBubble.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { ArrayUtils } from "../../../com/valsap/utils/ArrayUtils.js";
const Spine = PIXI.spine.Spine;
export class HomeMenuKing {
  constructor(container) {
    this.container = container;
  }
  async refreshKing() {
    let active = ProcessManager.user.kings.getActive();
    if (this.currentKing && this.currentKing.id == active.id) {
      return;
    }
    await this.clearCurrent();
    this.currentKing = active;
    let spine = new Spine(StaticStore.getResource("king").spineData);
    spine.skeleton.setSkinByName(this.currentKing.structure.skin);
    this.character = new Character(spine, CharacterBubble.BASE_BUBBLE, Fonts.CHARACTER_BUBBLE_BASE, -100, 550);
    this.character.y = -115;
    this.character.interactive = true;
    this.character.setState(active.structure.menuState);
  }
  showMessage() {
    if (this.currentKing.structure.phrases && this.currentKing.structure.phrases.length) {
      this.character.showMessage(Locale.getByKey(ArrayUtils.getRandom(this.currentKing.structure.phrases)), 3);
    }
  }
  async activate() {
    await this.refreshKing().catch((error) => {
      Logger.warn("Activate main king error:", error);
    });
    await this.character.show().catch((error2) => {
      Logger.warn("Init main king error:", error2);
    });
    this.container.addChild(this.character);
    ProcessManager.user.addListener(UserEvent.CHANGE_DECK, this.refreshKing, this);
    this.character.addListener("pointertap", this.showMessage, this);
  }
  deactivate() {
    this.character.hide().catch((error) => {
      Logger.warn("Hide main king error:", error);
    });
    ProcessManager.user.removeListener(UserEvent.CHANGE_DECK, this.refreshKing, this);
    this.character.removeListener("pointertap", this.showMessage, this);
  }
  async clearCurrent() {
    if (this.character) {
      this.container.removeChild(this.character);
      await this.character.destroy().catch((error) => {
        Logger.warn("Destroy main king error:", error);
      });
      delete this.character;
    }
  }
}
