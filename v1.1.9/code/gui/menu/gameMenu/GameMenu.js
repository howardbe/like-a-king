import { BaseMenu } from "../BaseMenu.js";
import { GameInfoField } from "../../../../../code/gui/menu/gameMenu/GameInfoField.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { GameEvent } from "../../../../../code/game/events/GameEvent.js";
import { ProgressBar } from "../../../com/valsap/ui/ProgressBar.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { GameMenuOptionsPane } from "./GameMenuOptionsPane.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { Locale } from "../../../collections/locale/Locale.js";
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
  }
  refreshTime(unnamed, unnamed2) {
    this.timeBar.value = unnamed * 100;
    this.timeField.text = Locale.getTimeStr(Math.ceil(unnamed2 / 1000), false, false, true, true, false);
  }
  showMessage(localeItem, unnamed, unnamed2, unnamed3 = false) {
    this.fields.push(
      new GameInfoField(localeItem, unnamed, unnamed2, this.container, this.removeMessage.bind(this), unnamed3),
    );
  }
  removeMessage(field) {
    let index = this.fields.indexOf(field);
    if (index == -1) {
      throw new Error(this + "remove message error");
    }
    this.fields.splice(index, 1);
    field.destroy();
  }
  async show(unnamed) {
    TweenLite.killTweensOf(this.timeInfo);
    this.timeField.text = "";
    this.timeInfo.y = -50 - GlobalScene.centerY;
    TweenLite.to(this.timeInfo, 0.3, {
      y: -GlobalScene.centerY + 5,
      delay: 1,
    });
    await super.show(unnamed);
    ProcessManager.game.addListener(GameEvent.MESSAGE, this.showMessage, this);
    ProcessManager.game.addListener(GameEvent.TIMER, this.refreshTime, this);
    this.optionsBar.activate();
  }
  async hide() {
    await super.hide();
    this.optionsBar.deactivate();
    for (let lastIndex = this.fields.length - 1; lastIndex >= 0; lastIndex--) {
      this.removeMessage(this.fields[lastIndex]);
    }
    ProcessManager.game.removeListener(GameEvent.MESSAGE, this.showMessage, this);
    ProcessManager.game.removeListener(GameEvent.TIMER, this.refreshTime, this);
  }
  async onResize() {
    await super.onResize();
    this.optionsBar.onResize();
    this.timeBar.resizeBar(GlobalScene.fsWidth);
    this.timeBar.y = -GlobalScene.centerY + this.timeBar.height / 2;
    for (let field of this.fields) {
      field.onResize();
    }
    TweenLite.killTweensOf(this.timeInfo);
    this.timeInfo.position.set(-810, -GlobalScene.centerY + 5);
  }
}
