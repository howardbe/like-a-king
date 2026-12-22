import { Fonts } from "../../../collections/fonts/Fonts.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const BitmapText = PIXI.extras.BitmapText;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
export class SeasonMenuCellReadyAnim extends Container {
  init() {
    if (this.isInit) {
      return;
    }
    this.isInit = true;
    this.graph = new Container();
    this.addChild(this.graph);
    let sprite = new Sprite(Texture.fromImage("seasonMenu_cellReadyToOpenBack.png"));
    sprite.anchor.set(0.5, 1);
    this.graph.addChild(sprite);
    let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.GET), Fonts.SEASON_MENU_READY_MARKER);
    bitmapText.anchor = 0.5;
    bitmapText.y = -65;
    this.graph.addChild(bitmapText);
    this.graph.cacheAsBitmap = true;
    this.interactive = this.interactiveChildren = false;
  }
  animate() {
    TweenLite.killTweensOf(this.graph);
    TweenLite.to(this.graph, 0.5, {
      bezier: {
        values: [
          {
            y: -30,
          },
          {
            y: 0,
          },
        ],
      },
      onComplete: this.animate.bind(this),
    });
  }
  setIsActive(visible) {
    this.visible = visible;
  }
  play() {
    if (this.visible) {
      this.init();
      this.animate();
    }
  }
  stop() {
    if (this.isInit) {
      TweenLite.killTweensOf(this.graph);
    }
  }
}
