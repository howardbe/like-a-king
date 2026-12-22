import { Button } from "../../../com/valsap/ui/Button.js";
import { UIComEvent } from "../../../com/valsap/ui/UIComEvent.js";
import { GameActionMode } from "../../../game/manage/GameActionMode.js";
import { CardAssets } from "../../../collections/world/races/CardAssets.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const Container = PIXI.Container;
const TweenLite = gsap.TweenLite;
const Back = gsap.Back;
export class ActionsMenuCell extends Container {
  constructor(playerData, config, targetTile, callback) {
    super();
    this.playerData = playerData;
    this.config = config;
    this.targetTile = targetTile;
    this.callback = callback;
    this.container = new Container();
    if (config.action.equals(GameActionMode.BUILD)) {
      CardAssets.BASE.getIngame(config.structure.cardType.key);
      this.container.addChild(new Sprite(Texture.fromImage(CardAssets.BASE.getIngame(config.structure.cardType.key))));
      this.icon = new Sprite(Texture.fromImage(config.structure.icon));
      this.icon.scale.set(0.9);
      this.icon.anchor.set(0.5, 1);
      this.icon.position.set(this.container.width / 2, this.container.height / 2 + 50);
    } else {
      this.container.addChild(new Sprite(Texture.fromImage(CardAssets.BASE.getIngame())));
      this.icon = new Sprite(Texture.fromImage(this.config.action.icon));
      this.icon.anchor.set(0.5, 0.5);
      this.icon.position.set(this.container.width / 2, this.container.height / 2);
    }
    this.container.addChild(this.icon);
    this.button = new Button(this.container);
    this.button.attachSound("snd_clickBase");
    this.addChild(this.button.view);
    this.addListeners();
  }
  show() {
    this.container.y = 50;
    this.container.alpha = 0;
    TweenLite.to(this.container, 0.1, {
      y: 0,
      alpha: 1,
      delay: Math.random() * 0.1,
      ease: Back.easeOut,
    });
  }
  addListeners() {
    this.button.addListener(UIComEvent.TAP, this.onTap, this);
  }
  removeListeners() {
    this.button.removeListener(UIComEvent.TAP, this.onTap, this);
  }
  onTap() {
    this.callback(this.config, this.targetTile);
  }
  destroy() {
    this.removeListeners();
    this.button.destroy();
    delete this.button;
    delete this.callback;
    delete this.playerData;
  }
}
