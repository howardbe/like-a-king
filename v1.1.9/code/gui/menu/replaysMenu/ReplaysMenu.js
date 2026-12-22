import { BaseMenu } from "../BaseMenu.js";
import { TextButton } from "../../../../../code/com/valsap/ui/TextButton.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { AppMenu } from "../AppMenu.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { GlobalTimer } from "../../../main/time/GlobalTimer.js";
import { TimerEvent } from "../../../../../code/main/time/TimerEvent.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
export class ReplaysMenu extends BaseMenu {
  async init() {
    await super.init();
    this.timerField = new BitmapText("00:00", Fonts.REPLAY_MENU_TIMER);
    this.timerField.anchor = 0.5;
    this.timerField.y = -GlobalScene.centerY + AppMenu.BORDER.y + this.timerField.textHeight / 2;
    this.timerField.alpha = 0.7;
    this.container.addChild(this.timerField);
    this.exitButton = new TextButton(new Sprite(Texture.fromImage("greenButton.png")));
    this.exitButton.attachSound("snd_clickBase");
    this.exitButton.label = Locale.getByKey(LocaleMap.GAME_OVER_EXIT);
    this.exitButton.view.position.set(0, GlobalScene.centerY - AppMenu.BORDER.height - this.exitButton.view.height / 2);
    this.container.addChild(this.exitButton.view);
  }
  async onTimer() {
    let unnamed = Math.floor((Date.now() - ProcessManager.instance.replaysManager.replayTime) / 1000);
    this.timerField.text = Locale.getTimeStr(unnamed, false, false, true, true, false);
  }
  static async exitReplay() {
    await ProcessManager.instance.exitReplay();
  }
  async show(unnamed) {
    await super.show(unnamed);
    this.exitButton.addListener(UIComEvent.TAP, ReplaysMenu.exitReplay, this);
    GlobalTimer.instance.addListener(TimerEvent.TICK, this.onTimer, this);
  }
  async hide() {
    await super.hide();
    this.exitButton.removeListener(UIComEvent.TAP, ReplaysMenu.exitReplay, this);
    GlobalTimer.instance.removeListener(TimerEvent.TICK, this.onTimer, this);
  }
}
