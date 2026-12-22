import { Fonts } from "../../../collections/fonts/Fonts.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { PlayerStatus } from "../../../game/data/PlayerStatus.js";
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const BitmapText = PIXI.extras.BitmapText;
const TweenLite = gsap.TweenLite;
const Texture = PIXI.Texture;
const Power0 = gsap.Power0;
export class GameOverMenuHeader {
  constructor(container) {
    this.container = container;
  }
  async init(e) {
    let t;
    t =
      e == PlayerStatus.LOSE || e == PlayerStatus.LOSE_TIME || e == PlayerStatus.LOSE_LEAVE
        ? "gameOver_lossTittleBack.png"
        : "gameOver_winTittleBack.png";
    this.back = new NineSlicePlane(Texture.fromImage(t), 410, 1, 410, 1);
    if (!this.title) {
      this.title = new BitmapText("", Fonts.GAME_OVER_TITLE_WIN);
      this.title.anchor = 0.5;
      this.title.y -= 20;
      this.desc = new BitmapText("", Fonts.GAME_OVER_TITLE_DESC);
      this.desc.anchor = 0.5;
      this.desc.y = this.title.y + this.title.textHeight / 2 + 20;
    }
    switch (e) {
      case PlayerStatus.WIN:
        this.title.text = Locale.getByKey(LocaleMap.GAME_OVER_WIN_TITLE);
        this.desc.text = Locale.getByKey(LocaleMap.GAME_OVER_REASON_WIN_OWN);
        break;
      case PlayerStatus.WIN_TIME:
        this.title.text = Locale.getByKey(LocaleMap.GAME_OVER_WIN_TITLE);
        this.desc.text = Locale.getByKey(LocaleMap.GAME_OVER_REASON_TIME_OWN);
        break;
      case PlayerStatus.TIE:
        this.title.text = Locale.getByKey(LocaleMap.GAME_OVER_TIE_TITLE);
        this.desc.text = Locale.getByKey(LocaleMap.GAME_OVER_REASON_TIE);
        break;
      case PlayerStatus.LOSE:
        this.title.text = Locale.getByKey(LocaleMap.GAME_OVER_LOSE_TITLE);
        this.desc.text = Locale.getByKey(LocaleMap.GAME_OVER_REASON_WIN_OPP);
        break;
      case PlayerStatus.LOSE_TIME:
        this.title.text = Locale.getByKey(LocaleMap.GAME_OVER_LOSE_TITLE);
        this.desc.text = Locale.getByKey(LocaleMap.GAME_OVER_REASON_TIME_OPP);
        break;
      case PlayerStatus.LOSE_LEAVE:
        this.title.text = Locale.getByKey(LocaleMap.GAME_OVER_LOSE_TITLE);
        this.desc.text = Locale.getByKey(LocaleMap.GAME_OVER_REASON_LEAVE);
    }
  }
  show(e) {
    this.back.position.set(-this.back.width / 2, -420 - this.back.height / 2);
    this.title.y = -440;
    this.desc.y = this.title.y + this.title.textHeight / 2 + 20;
    this.title.alpha = this.desc.alpha = 0;
    this.container.addChild(this.back);
    this.container.addChild(this.title, this.desc);
    if (e < 1600) {
      e = 1600;
    }
    TweenLite.to(this.back, 0.2, {
      ease: Power0.easeNone,
      width: e,
      x: -e / 2,
    });
    TweenLite.to(this.title, 0.3, {
      delay: 0.2,
      alpha: 1,
    });
    TweenLite.to(this.desc, 0.3, {
      delay: 0.5,
      alpha: 1,
    });
  }
  reset() {
    TweenLite.killTweensOf(this.back);
    TweenLite.killTweensOf(this.title);
    TweenLite.killTweensOf(this.desc);
    this.title.text = this.desc.text = "";
    this.container.removeChild(this.back);
    delete this.back;
  }
}
