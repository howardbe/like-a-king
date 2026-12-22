import { Collections } from "../../../../collections/Collections.js";
import { MathUtils } from "../../../../com/valsap/utils/MathUtils.js";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const Graphics = PIXI.Graphics;
const TweenLite = gsap.TweenLite;
const Back = gsap.Back;
export class ManagerMenuDeckCard extends Container {
  constructor() {
    super();
    this.isActive = true;
    let graphics = new Graphics();
    graphics.beginFill(16711680);
    graphics.drawRect(-140, -300, 280, 300);
    graphics.endFill();
    this.addChild(graphics);
    this.mask = graphics;
  }
  async init(unnamed) {
    if (this.back) {
      this.cancelTweens();
      this.removeChild(this.back);
      delete this.back;
      this.removeChild(this.front);
      delete this.front;
      delete this.icon;
    }
    this.isActive = true;
    let race = Collections.races.getById(unnamed.race);
    this.back = new Sprite(Texture.fromImage(race.deckCard));
    this.back.anchor.set(0.5);
    this.addChild(this.back);
    this.front = new Sprite(Texture.fromImage(race.deckCard));
    this.front.anchor.set(0.5);
    this.addChild(this.front);
    this.icon = new Sprite(Texture.fromImage(unnamed.icon));
    this.icon.anchor.set(0.5);
    this.icon.scale.set(0.7);
    this.icon.y = -20;
    this.front.addChild(this.icon);
    this.showBase();
  }
  showActive() {
    if (this.isActive) {
      return;
    }
    this.isActive = true;
    this.cancelTweens();
    TweenLite.to(this.back, ManagerMenuDeckCard.TIME_TO_SHOW, {
      ease: Back.easeOut,
      rotation: 0,
      x: 0,
      y: -120,
    });
    TweenLite.to(this.front, ManagerMenuDeckCard.TIME_TO_SHOW, {
      ease: Back.easeOut,
      rotation: 0,
      y: -120,
    });
    TweenLite.to(this.front.scale, ManagerMenuDeckCard.TIME_TO_SHOW, {
      ease: Back.easeOut,
      x: 1.2,
      y: 1.2,
    });
  }
  showBase() {
    if (!this.isActive) {
      return;
    }
    this.isActive = false;
    this.cancelTweens();
    TweenLite.to(this.back, ManagerMenuDeckCard.TIME_TO_SHOW, {
      ease: Back.easeOut,
      rotation: MathUtils.toRadian(-7),
      x: -20,
      y: -35,
    });
    TweenLite.to(this.front, ManagerMenuDeckCard.TIME_TO_SHOW, {
      ease: Back.easeOut,
      rotation: MathUtils.toRadian(-5),
      y: -50,
    });
    TweenLite.to(this.front.scale, ManagerMenuDeckCard.TIME_TO_SHOW, {
      ease: Back.easeOut,
      x: 1,
      y: 1,
    });
  }
  cancelTweens() {
    TweenLite.killTweensOf(this.back);
    TweenLite.killTweensOf(this.front);
    TweenLite.killTweensOf(this.front.scale);
  }
  static TIME_TO_SHOW = 0.3;
}
