const Sprite = PIXI.Sprite;
const TweenLite = gsap.TweenLite;
export class MapCloud extends Sprite {
  constructor(e, speed, i = true) {
    super(e);
    this.speed = speed;
    this.anchor.set(0.5);
    if (i) {
      this.alpha = MapCloud.MIN_ALPHA + Math.random() * MapCloud.DELTA_ALPHA;
    }
    this.scale.set(MapCloud.MIN_SCALE + MapCloud.DELTA_SCALE * Math.random());
    this.interactive = false;
  }
  animate() {
    let value = 1 + Math.random();
    TweenLite.to(this, value, {
      alpha: MapCloud.MIN_ALPHA + Math.random() * MapCloud.DELTA_ALPHA,
    });
    let value2 = MapCloud.MIN_SCALE + MapCloud.DELTA_SCALE * Math.random();
    TweenLite.to(this.scale, value, {
      x: value2,
      y: value2,
      onComplete: this.animate.bind(this),
    });
  }
  clean() {
    TweenLite.killTweensOf(this);
    TweenLite.killTweensOf(this.scale);
  }
  move() {
    this.x += this.speed;
  }
  static MIN_ALPHA = 0.2;
  static DELTA_ALPHA = 0.3;
  static MIN_SCALE = 1.5;
  static DELTA_SCALE = 0.5;
}
