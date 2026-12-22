import { ProgressBar } from "../../../com/valsap/ui/ProgressBar.js";
import { TutorialConf } from "../../../tutorial/TutorialConf.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { AppScene } from "../../../main/scene/AppScene.js";
import { ChestBase } from "../../assets/chest/ChestBase.js";
import { Collections } from "../../../collections/Collections.js";
import { ChestState } from "../../assets/chest/ChestState.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import * as sprintf from "sprintf";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
const Point = PIXI.Point;
const TweenLite = gsap.TweenLite;
const Back = gsap.Back;
export class HomeMenuTutorialPane extends Container {
  constructor(container) {
    super();
    this.container = container;
    HomeMenuTutorialPane.steps = [
      TutorialConf.TUTORIAL_1,
      TutorialConf.TUTORIAL_4,
      TutorialConf.TUTORIAL_8,
      TutorialConf.TUTORIAL_10,
    ];
  }
  async init() {
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("tutorialPaneBack.png"), 79, 160, 75, 50);
    nineSlicePlane.width = 815;
    nineSlicePlane.height = 315;
    nineSlicePlane.pivot.set(nineSlicePlane.width / 2, 210);
    this.addChild(nineSlicePlane);
    this.field = new BitmapText("", Fonts.USER_MENU_TRAINING_DESC);
    this.field.position.set(-nineSlicePlane.width / 2 + 40, -70);
    this.addChild(this.field);
    this.chest = new ChestBase(Collections.loots.getById(TutorialConf.FINAL_LOOT));
    this.chest.setState(ChestState.LOCKED);
    this.chest.scale.set(0.7);
    this.chest.position.set(nineSlicePlane.width / 2 - 100, 50);
    this.addChild(this.chest);
    let nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("tutorialPaneProgressBack.png"), 1, 1, 20, 1);
    nineSlicePlane2.width = 565;
    nineSlicePlane2.position.set(-365, 10);
    this.addChild(nineSlicePlane2);
    let sprite = new Sprite(Texture.fromImage("tutorialPaneProgressFront.png"));
    sprite.width = 450;
    this.progressLine = new ProgressBar(sprite);
    this.progressLine.position.set(nineSlicePlane2.x + 225, nineSlicePlane2.y + sprite.height / 2);
    this.addChild(this.progressLine);
    this.stars = [];
    let value = 450 / HomeMenuTutorialPane.steps.length;
    for (let index = 0; index < HomeMenuTutorialPane.steps.length; index++) {
      nineSlicePlane2 = new Sprite(Texture.fromImage("tutorialPaneProgressStarBack.png"));
      nineSlicePlane2.anchor.set(0.5);
      sprite = new Sprite(Texture.fromImage("tutorialPaneProgressStarFront.png"));
      sprite.anchor.set(0.5);
      nineSlicePlane2.x = sprite.x = (index + 1) * value - 365;
      nineSlicePlane2.y = sprite.y = this.progressLine.y - 8;
      this.stars.push(sprite);
      this.addChild(nineSlicePlane2, sprite);
    }
  }
  show() {
    let e;
    let t = 0;
    for (let index = 0; index < HomeMenuTutorialPane.steps.length; index++) {
      e = !ProcessManager.user.isTutorialAvailable(HomeMenuTutorialPane.steps[index].id);
      this.stars[index].visible = e;
      t += e ? 1 : 0;
    }
    this.field.text = sprintf.sprintf(Locale.getByKey(LocaleMap.TUT_QUEST_TITLE), t, HomeMenuTutorialPane.steps.length);
    this.progressLine.value = (t / HomeMenuTutorialPane.steps.length) * 100;
    TweenLite.killTweensOf(this);
    this.container.addChildAt(this, 0);
    if (t > 1) {
      this.y = -AppScene.centerY - HomeMenuTutorialPane.POSITION.y;
      TweenLite.to(this, 0.5, {
        delay: 0.5,
        y: -AppScene.centerY + HomeMenuTutorialPane.POSITION.y,
        ease: Back.easeOut.config(0.6),
      });
    } else {
      this.y = -AppScene.centerY + HomeMenuTutorialPane.POSITION.y;
    }
    this.chest.play();
  }
  hide() {
    TweenLite.killTweensOf(this);
    this.container.removeChild(this);
    this.chest.pause();
  }
  static POSITION = new Point(0, 200);
}
