import { BaseMenu } from "../BaseMenu.js";
import { GameInfoField } from "./GameInfoField.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { GameEvent } from "../../../game/events/GameEvent.js";
import { ProgressBar } from "../../../com/valsap/ui/ProgressBar.js";
import { AppScene } from "../../../main/scene/AppScene.js";
import { GameMenuOptionsPane } from "./GameMenuOptionsPane.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { GameMenuStartInfo } from "./startInfo/GameMenuStartInfo.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { GameMenuSplashTimer } from "./GameMenuSplashTimer.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const Container = PIXI.Container;
const BitmapText = PIXI.extras.BitmapText;
const TweenLite = gsap.TweenLite;
export class GameMenu extends BaseMenu {
  async init() {
    await super.init();
    this.fields = [];
    this.timeInfo = new Container();
    this.container.addChild(this.timeInfo);
    let sprite = new Sprite(Texture.fromImage("gameMenuTimeInfo.png"));
    this.timeInfo.addChild(sprite);
    this.timeField = new BitmapText("", Fonts.GAME_MENU_TIMER);
    this.timeField.position.set(50, 0);
    this.timeInfo.addChild(this.timeField);
    let sprite2 = new Sprite(Texture.fromImage("gameMenuTimeBar.png"));
    sprite2.width = 620;
    this.timeBar = new ProgressBar(sprite2, undefined, 0.1, 0);
    this.container.addChild(this.timeBar);
    this.optionsBar = new GameMenuOptionsPane();
    this.container.addChild(this.optionsBar);
    this.startInfo = new GameMenuStartInfo(this.container);
    this.timer = new GameMenuSplashTimer(this.container, GameMenuSplashTimer.START_SKIN);
  }
  refreshTime(e, t) {
    this.timeBar.value = e * 100;
    this.timeField.text = Locale.getTimeStr(Math.ceil(t / 1000), false, false, true, true, false);
  }
  showMessage(localeItem, t, i, a = false) {
    this.fields.push(new GameInfoField(localeItem, t, i, this.container, this.removeMessage.bind(this), a));
  }
  removeMessage(field) {
    let index = this.fields.indexOf(field);
    if (index == -1) {
      throw new Error(this + "remove message error");
    }
    this.fields.splice(index, 1);
    field.destroy();
  }
  async show(e) {
    TweenLite.killTweensOf(this.timeInfo);
    this.timeField.text = "";
    this.timeInfo.y = -50 - AppScene.centerY;
    TweenLite.to(this.timeInfo, 0.3, {
      y: 5 - AppScene.centerY,
      delay: 1,
    });
    await super.show(e);
    ProcessManager.game.addListener(GameEvent.MESSAGE, this.showMessage, this);
    ProcessManager.game.addListener(GameEvent.TIMER, this.refreshTime, this);
    this.optionsBar.activate();
    if (ProcessManager.game.structure.delay) {
      await this.startInfo.show().catch((error) => {
        Logger.warn("Show start info error:", error);
      });
    }
    this.timer.show(ProcessManager.game.getStartTime() + ProcessManager.game.structure.time);
  }
  async hide() {
    await super.hide();
    this.optionsBar.deactivate();
    for (let lastIndex = this.fields.length - 1; lastIndex >= 0; lastIndex--) {
      this.removeMessage(this.fields[lastIndex]);
    }
    ProcessManager.game.removeListener(GameEvent.MESSAGE, this.showMessage, this);
    ProcessManager.game.removeListener(GameEvent.TIMER, this.refreshTime, this);
    this.startInfo.hide();
    this.timer.clear();
  }
  async onResize() {
    await super.onResize();
    this.optionsBar.onResize();
    this.startInfo.onResize();
    this.timeBar.resizeBar(AppScene.fsWidth);
    this.timeBar.y = -AppScene.centerY + this.timeBar.height / 2;
    for (let field of this.fields) {
      field.onResize();
    }
    TweenLite.killTweensOf(this.timeInfo);
    this.timeInfo.position.set(-810, 5 - AppScene.centerY);
  }
}
