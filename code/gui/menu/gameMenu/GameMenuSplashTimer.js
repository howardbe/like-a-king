import { GlobalTimer } from "../../../main/time/GlobalTimer.js";
import { SoundManager, SoundMode } from "../../../sound/SoundManager.js";
const Sprite = PIXI.Sprite;
const TweenLite = gsap.TweenLite;
export class GameMenuSplashTimer {
  constructor(container, skin, position = 0) {
    this.container = container;
    this.skin = skin;
    this.position = position;
    this.showNext = this.showNext.bind(this);
  }
  show(time) {
    this.time = time;
    this.showNext();
  }
  showNext() {
    let sTime = GlobalTimer.sTime;
    this.clear();
    if (!(this.time < sTime)) {
      this.index = Math.floor((this.time - sTime) / 1000);
      if (!(this.index >= this.skin.length)) {
        this.current = Sprite.fromImage(this.skin[this.index]);
        this.current.anchor.set(0.5);
        this.current.y = this.position;
        this.container.addChild(this.current);
        TweenLite.to(this.current, 0.2, {
          alpha: 0,
          delay: 0.7,
        });
        SoundManager.playSound(["snd_gameTimer"], SoundMode.SOUND, false);
      }
      this.getTimer();
    }
  }
  getTimer() {
    let value = GlobalTimer.sTime - this.time;
    this.timer = setTimeout(this.showNext, 1000 - (value - Math.floor(value)));
  }
  clear() {
    clearTimeout(this.timer);
    if (this.current) {
      TweenLite.killTweensOf(this.current);
      this.container.removeChild(this.current);
      delete this.current;
    }
  }
  static OVER_SKIN = [
    "gameTimerPic_1.png",
    "gameTimerPic_2.png",
    "gameTimerPic_3.png",
    "gameTimerPic_4.png",
    "gameTimerPic_5.png",
  ];
  static START_SKIN = [
    "gameTimerPic_1.png",
    "gameTimerPic_2.png",
    "gameTimerPic_3.png",
    "gameTimerPic_4.png",
    "gameTimerPic_5.png",
  ];
}
