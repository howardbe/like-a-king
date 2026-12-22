import { TextButton } from "../../../com/valsap/ui/TextButton.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const Container = PIXI.Container;
export class GameOverMenuButtons {
  constructor(container) {
    this.container = container;
  }
  async init() {
    this.btns = new Container();
    this.back = new NineSlicePlane(Texture.fromImage("gameOver_btnsBack.png"), 85, 1, 85, 1);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("greenButton.png"), 27, 27, 27, 27);
    nineSlicePlane.width = 260;
    nineSlicePlane.height = 120;
    this.exitButton = new TextButton(nineSlicePlane, null, Fonts.GAME_OVER_BTN);
    this.exitButton.attachSound("snd_clickBase");
    this.exitButton.label = Locale.getByKey(LocaleMap.GAME_OVER_EXIT);
  }
  show() {
    let list = [this.exitButton];
    let value = 15;
    for (let i of list) {
      i.view.x = value + i.view.width / 2;
      value += i.view.width + 15;
      this.btns.addChild(i.view);
    }
    this.btns.position.set(-value / 2, 450);
    this.back.width = value + 140;
    this.back.position.set(-this.back.width / 2, 450 - this.back.height / 2);
    this.container.addChild(this.back, this.btns);
  }
  reset() {
    this.container.removeChild(this.back);
    this.container.removeChild(this.btns);
  }
}
