import { AppScene } from "../../../main/scene/AppScene.js";
import { TilingBackground } from "../../assets/backgrounds/TilingBackground.js";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const Point = PIXI.Point;
const TweenLite = gsap.TweenLite;
export class ShopMenuShelter extends Container {
  constructor(callback) {
    super();
    this.callback = callback;
    this.backAsset = new Sprite(Texture.fromImage("lightAsset.png"));
    this.backAsset.tint = TilingBackground.VIOLET.color;
    this.backAsset.width = 2000;
    this.backAsset.height = 1500;
    this.backAsset.anchor.set(0.5, 0.5);
  }
  init() {
    if (!this.isInit) {
      this.isInit = true;
      this.shelter = new Sprite(Texture.fromImage("shelter.png"));
      this.shelter.anchor.set(0.5);
      this.onResize();
    }
  }
  show(point) {
    if (this.isShow) {
      return;
    }
    this.isShow = true;
    if (!point.parent) {
      let t = () => {
        point.removeListener("added", t, this);
        this.show(point);
      };
      point.addListener("added", t, this);
      return;
    }
    this.init();
    this.addChildAt(this.shelter, 0);
    this.shelter.interactive = true;
    this.shelter.addListener("pointertap", this.callback, this);
    this.shelter.alpha = 0;
    TweenLite.to(this.shelter, 1, {
      alpha: 0.5,
    });
    this.currentActive = {
      item: point,
      parent: point.parent,
      index: point.parent.getChildIndex(point),
      x: point.x,
      y: point.y,
    };
    let point2 = this.toLocal(new Point(), point);
    point.position.set(point2.x, point2.y);
    this.addChild(point);
    TweenLite.killTweensOf(point);
    TweenLite.to(point, 0.2, {
      x: 0,
      y: -100,
    });
    TweenLite.to(point.scale, 0.2, {
      x: 1.2,
      y: 1.2,
    });
    TweenLite.killTweensOf(this.backAsset);
    this.backAsset.alpha = 0;
    this.addChildAt(this.backAsset, 1);
    TweenLite.to(this.backAsset, 0.3, {
      alpha: 1,
    });
  }
  hide() {
    if (!this.isShow) {
      return;
    }
    let parent;
    let item;
    let index;
    this.isShow = false;
    this.shelter.interactive = false;
    index = this.currentActive.index;
    parent = this.currentActive.parent;
    item = this.currentActive.item;
    if (parent.children.length + 1 < index) {
      parent.addChild(item);
    } else {
      parent.addChildAt(item, index);
    }
    item.scale.set(1);
    item.position.set(this.currentActive.x, this.currentActive.y);
    delete this.currentActive;
    this.removeChild(this.shelter);
    this.shelter.interactive = false;
    this.shelter.removeListener("pointertap", this.callback, this);
    TweenLite.killTweensOf(this.shelter);
    TweenLite.killTweensOf(item);
    TweenLite.killTweensOf(item.scale);
    TweenLite.killTweensOf(this.backAsset);
    this.removeChild(this.backAsset);
  }
  onResize() {
    if (this.shelter) {
      this.shelter.width = AppScene.fsWidth;
      this.shelter.height = AppScene.fsHeight;
    }
  }
}
