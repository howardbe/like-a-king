import { AppScene } from "../../main/scene/AppScene.js";
import { Fonts } from "../../collections/fonts/Fonts.js";
import { AppMenu } from "../../gui/menu/AppMenu.js";
import { Locale } from "../../collections/locale/Locale.js";
import { LocaleMap } from "../../collections/locale/LocaleMap.js";
import { GlobalEvent } from "../../main/GlobalEvent.js";
const Container = PIXI.Container;
const TweenLite = gsap.TweenLite;
const BitmapText = PIXI.extras.BitmapText;
const Point = PIXI.Point;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class TutorialStep {
  constructor(data, t = false, i = true) {
    this.data = data;
    this.container = new Container();
    this.selected = [];
    this.container.interactive = i;
  }
  makeShelter(e = 1) {
    this.shelter = new Sprite(Texture.fromImage("tutorShelter.png"));
    this.shelter.anchor.set(0.5);
    this.shelter.alpha = e;
    this.container.addChild(this.shelter);
  }
  makeText(e, t = -300) {
    let bitmapText = new BitmapText(e, Fonts.TUTORIAL_MESSAGE);
    bitmapText.maxWidth = 1200;
    bitmapText.anchor = 0.5;
    bitmapText.y = t;
    this.container.addChild(bitmapText);
  }
  async selectObject(point) {
    let promise = new Promise((resolve) => {
      if (point.parent) {
        resolve();
      } else {
        let i = () => {
          point.removeListener("added", i, this);
          resolve();
        };
        point.addListener("added", i, this);
      }
    });
    await promise;
    this.selected.push({
      item: point,
      parent: point.parent,
      index: point.parent.getChildIndex(point),
      x: point.x,
      y: point.y,
    });
    let point2 = this.container.toLocal(new Point(), point);
    point.position.set(point2.x, point2.y);
    this.container.addChild(point);
  }
  deselectObjects() {
    let parent;
    let item;
    let index;
    for (let selectedItem of this.selected) {
      index = selectedItem.index;
      parent = selectedItem.parent;
      item = selectedItem.item;
      if (parent.children.length + 1 < index) {
        parent.addChild(item);
      } else {
        parent.addChildAt(item, index);
      }
      item.position.set(selectedItem.x, selectedItem.y);
    }
    this.selected = [];
  }
  makeNextTip() {
    this.fieldToNext = new BitmapText(Locale.getByKey(LocaleMap.TUT_TAP), Fonts.TUTORIAL_NEXT);
    this.fieldToNext.anchor = 0.5;
    this.fieldToNext.y = AppScene.centerY - AppMenu.BORDER.height - 100;
    this.container.addChild(this.fieldToNext);
  }
  nextTipShowed() {
    this.container.addListener("pointertap", this.hide, this);
  }
  async show(e = true) {
    if (!this.isShow) {
      this.isShow = true;
      if (this.fieldToNext) {
        this.fieldToNext.alpha = 0;
      }
      if (e) {
        this.container.alpha = 0;
        TweenLite.to(this.container, 0.3, {
          alpha: 1,
          onComplete: this.showComplete.bind(this),
        });
      } else {
        await this.showComplete();
      }
      AppScene.popupsContainer.addChildAt(this.container, 0);
      this.onResize();
      AppScene.instance.addListener(GlobalEvent.RESIZE, this.onResize, this);
    }
  }
  async showComplete() {
    if (this.fieldToNext) {
      TweenLite.to(this.fieldToNext, 0.3, {
        alpha: 1,
        onComplete: this.nextTipShowed.bind(this),
      });
    }
  }
  async hideGlobally() {
    this.isGloballyHided = true;
    return this.hide();
  }
  async hide() {
    if (this.isShow) {
      this.isShow = false;
      this.deselectObjects();
      this.container.removeListener("pointertap", this.hide, this);
      AppScene.instance.removeListener(GlobalEvent.RESIZE, this.onResize, this);
      if (this.isGloballyHided) {
        await this.hideComplete();
      } else {
        TweenLite.to(this.container, 0.3, {
          alpha: 0,
          onComplete: this.hideComplete.bind(this),
        });
      }
    }
  }
  async hideComplete() {
    AppScene.popupsContainer.removeChild(this.container);
    TweenLite.killTweensOf(this.container);
    this.container.interactive = false;
    if (this.fieldToNext) {
      TweenLite.killTweensOf(this.fieldToNext);
      delete this.fieldToNext;
    }
  }
  onResize() {
    if (this.shelter) {
      this.shelter.width = AppScene.fsWidth;
      this.shelter.height = AppScene.fsHeight;
    }
  }
}
