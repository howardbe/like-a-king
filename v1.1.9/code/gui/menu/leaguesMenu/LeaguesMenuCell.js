import { PaneCell } from "../../../com/valsap/ui/pane/PaneCell.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { MathUtils } from "../../../com/valsap/utils/MathUtils.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { UserEvent } from "../../../collections/user/UserEvent.js";
import { TextButton } from "../../../../../code/com/valsap/ui/TextButton.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
import { UserStatus } from "../../../collections/user/UserStatus.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { LocationMode } from "../../../collections/world/locations/LocationMode.js";
import { Config } from "../../../collections/Config.js";
import { GlobalTimer } from "../../../main/time/GlobalTimer.js";
import { TimerEvent } from "../../../../../code/main/time/TimerEvent.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
export class LeaguesMenuCell extends PaneCell {
  constructor(itemsBackGradItem, user) {
    super(1, 1);
    let sprite = new Sprite(Texture.fromImage(itemsBackGradItem));
    sprite.anchor.set(0.5, 0.5);
    this.addChild(sprite);
    this.uid = user.uid;
    let bitmapText = new BitmapText(user.n + ".", Fonts.RATING_MENU_POSITION);
    bitmapText.position.set(-585, -27);
    this.addChild(bitmapText);
    bitmapText = new BitmapText(user.name, Fonts.RATING_MENU_NAME);
    bitmapText.position.set(-450, -27);
    if (ProcessManager.user.isTeammate && user.b) {
      bitmapText.text += " [bot]";
    }
    this.addChild(bitmapText);
    bitmapText = new BitmapText(MathUtils.nbrToStr(user.p), Fonts.RATING_MENU_POINTS);
    bitmapText.position.set(550 - bitmapText.textWidth, -27);
    this.addChild(bitmapText);
    this.statusField = new BitmapText("", Fonts.RATING_MENU_USER_STATUS);
    this.statusField.anchor = 0.5;
    this.statusField.x = 255;
    this.addChild(this.statusField);
    this.battleButton = new TextButton(new Sprite(Texture.fromImage("greenButton.png")));
    this.battleButton.label = Locale.getByKey(LocaleMap.LEAGUE_MENU_GET_GAME);
    this.battleButton.attachSound("snd_clickBase");
    this.battleButton.view.x = 255;
    this.battleButton.view.visible = false;
    this.addChild(this.battleButton.view);
    ProcessManager.user.addListener(UserEvent.USER_STATES, this.updateStatus, this);
  }
  updateStatus(unnamed) {
    let unnamed2 = unnamed[this.uid];
    GlobalTimer.instance.removeListener(TimerEvent.TICK, this.checkTime, this);
    if (unnamed2 == UserStatus.ONLINE) {
      if (!this.checkTime()) {
        this.battleButton.view.visible = false;
      } else if (ProcessManager.user.uid != this.uid) {
        this.battleButton.view.visible = true;
        this.statusField.text = "";
      } else {
        this.battleButton.view.visible = false;
        this.statusField.text = Locale.getByKey(LocaleMap.YOU);
      }
    } else if (unnamed2 == UserStatus.IN_GAME) {
      this.statusField.text = Locale.getByKey(LocaleMap.USER_STATUS_INGAME);
      this.battleButton.view.visible = false;
    } else {
      this.statusField.text = "";
      this.battleButton.view.visible = false;
    }
  }
  checkTime() {
    let storyGames = ProcessManager.user.getStoryGames(this.uid);
    if (storyGames < 1000) {
      this.statusField.text = "";
      this.battleButton.view.visible = true;
      GlobalTimer.instance.removeListener(TimerEvent.TICK, this.checkTime, this);
      return true;
    }
    let unnamed = Math.round((Config.twinProtectTime - storyGames) / 1000);
    this.statusField.text = Locale.getTimeStr(unnamed, false, false, true, true, false);
    GlobalTimer.instance.addListener(TimerEvent.TICK, this.checkTime, this);
    return false;
  }
  onBattle() {
    ProcessManager.inviteToBattle(LocationMode.P2P_FRIENDLY, this.uid);
  }
  async activate() {
    await super.activate();
    this.battleButton.addListener(UIComEvent.TAP, this.onBattle, this);
  }
  async deactivate() {
    await super.deactivate();
    this.battleButton.removeListener(UIComEvent.TAP, this.onBattle, this);
  }
  async clear() {
    await super.clear();
    ProcessManager.user.removeListener(UserEvent.USER_STATES, this.updateStatus, this);
    GlobalTimer.instance.removeListener(TimerEvent.TICK, this.checkTime, this);
  }
}
