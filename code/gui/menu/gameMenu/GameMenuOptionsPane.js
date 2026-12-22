import { AppScene } from "../../../main/scene/AppScene.js";
import { Button } from "../../../com/valsap/ui/Button.js";
import { UIComEvent } from "../../../com/valsap/ui/UIComEvent.js";
import { CheckBox } from "../../../com/valsap/ui/CheckBox.js";
import { SoundManager, SoundMode } from "../../../sound/SoundManager.js";
const Container = PIXI.Container;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
const Sprite = PIXI.Sprite;
export class GameMenuOptionsPane extends Container {
  constructor() {
    let sprite;
    let sprite2;
    let sprite3;
    super();
    this.back = new NineSlicePlane(Texture.fromImage("gameOverMenu_optBack.png"), 25, 30, 80, 30);
    this.back.width = 310;
    this.back.cacheAsBitmap = true;
    this.addChild(this.back);
    this.openBtn = new Button(new Sprite(Texture.fromImage("gameOverMenu_openBtn.png")));
    this.openBtn.view.position.set(this.back.width, this.back.height / 2);
    this.addChild(this.openBtn.view);
    let value = this.back.width - 127;
    let value2 = this.back.height / 2 - 3;
    sprite = new Sprite(Texture.fromImage("grayButtonTemplate.png"));
    sprite2 = new Sprite(Texture.fromImage("gameOverMenu_optSound.png"));
    sprite2.position.set(sprite.width / 2 - sprite2.width / 2, sprite.height / 2 - sprite2.height / 2);
    sprite.addChild(sprite2);
    sprite3 = new Sprite(Texture.fromImage("greenButtonTemplate.png"));
    sprite3.width = sprite3.height = 93;
    sprite2 = new Sprite(Texture.fromImage("gameOverMenu_optSound.png"));
    sprite2.position.set(sprite3.width / 2 - sprite2.width / 2, sprite3.height / 2 - sprite2.height / 2);
    sprite3.addChild(sprite2);
    this.soundBtn = new CheckBox(sprite3, sprite);
    this.soundBtn.view.position.set(value, value2);
    this.addChild(this.soundBtn.view);
    value -= 110;
    sprite = new Sprite(Texture.fromImage("grayButtonTemplate.png"));
    sprite2 = new Sprite(Texture.fromImage("gameOverMenu_optMusic.png"));
    sprite2.position.set(sprite.width / 2 - sprite2.width / 2, sprite.height / 2 - sprite2.height / 2);
    sprite.addChild(sprite2);
    sprite3 = new Sprite(Texture.fromImage("greenButtonTemplate.png"));
    sprite3.width = sprite3.height = 93;
    sprite2 = new Sprite(Texture.fromImage("gameOverMenu_optMusic.png"));
    sprite2.position.set(sprite3.width / 2 - sprite2.width / 2, sprite3.height / 2 - sprite2.height / 2);
    sprite3.addChild(sprite2);
    this.musicBtn = new CheckBox(sprite3, sprite);
    this.musicBtn.view.position.set(value, value2);
    this.addChild(this.musicBtn.view);
  }
  activate() {
    this.soundBtn.check = !SoundManager.instance.getMuteByMode(SoundMode.SOUND);
    this.musicBtn.check = !SoundManager.instance.getMuteByMode(SoundMode.MUSIC);
    this.openBtn.addListener(UIComEvent.TAP, this.change, this);
    this.onResize();
  }
  deactivate() {
    this.openBtn.removeListener(UIComEvent.TAP, this.change, this);
    if (this.isShow) {
      this.change();
    }
  }
  change() {
    if (this.isShow) {
      this.removeListeners();
      TweenLite.killTweensOf(this);
      TweenLite.to(this, GameMenuOptionsPane.ANIM_TIME, {
        x: -AppScene.centerX - this.back.width + GameMenuOptionsPane.SHIFT,
      });
      this.isShow = false;
    } else {
      TweenLite.killTweensOf(this);
      TweenLite.to(this, GameMenuOptionsPane.ANIM_TIME, {
        x: -AppScene.centerX,
        onComplete: this.showComplete.bind(this),
      });
      this.isShow = true;
    }
  }
  showComplete() {
    this.addListeners();
    AppScene.instance.gameContainer.addListener("pointertap", this.change, this);
  }
  addListeners() {
    this.soundBtn.addListener(UIComEvent.TAP, this.onSound, this);
    this.musicBtn.addListener(UIComEvent.TAP, this.onMusic, this);
  }
  removeListeners() {
    this.soundBtn.removeListener(UIComEvent.TAP, this.onSound, this);
    this.musicBtn.removeListener(UIComEvent.TAP, this.onMusic, this);
    AppScene.instance.gameContainer.removeListener("pointertap", this.change, this);
  }
  onSound() {
    SoundManager.instance.mute(!this.soundBtn.check, SoundMode.SOUND);
  }
  onMusic() {
    SoundManager.instance.mute(!this.musicBtn.check, SoundMode.MUSIC);
  }
  onResize() {
    TweenLite.killTweensOf(this);
    if (this.isShow) {
      this.x = -AppScene.centerX;
      this.change();
    } else {
      this.x = -AppScene.centerX - this.back.width + GameMenuOptionsPane.SHIFT;
      this.removeListeners();
    }
    this.y = AppScene.centerY - 200;
  }
  static SHIFT = 59;
  static ANIM_TIME = 0.2;
}
