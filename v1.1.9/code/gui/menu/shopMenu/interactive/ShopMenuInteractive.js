import { GlobalScene } from "../../../../main/scene/GlobalScene.js";
import { Goblin } from "../../../assets/goblin/Goblin.js";
import { GoblinState } from "../../../assets/goblin/GoblinState.js";
const TweenLite = gsap.TweenLite;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class ShopMenuInteractive {
  constructor(container) {
    this.backDeck = new Sprite(Texture.fromImage("shopMenu_backAsset5"));
    this.backDeck.anchor.set(0.5, 1);
    container.addChild(this.backDeck);
    this.goblin = new Goblin();
    this.goblin.scale.set(-0.7, 0.7);
    this.goblin.position.set(-490, -140);
    this.backDeck.addChild(this.goblin);
    this.backDeck.interactive = this.backDeck.interactiveChildren = false;
  }
  async show() {
    this.backDeck.y = GlobalScene.centerY + 200;
    TweenLite.to(this.backDeck, 0.3, {
      y: GlobalScene.centerY,
    });
    await this.goblin.show();
    this.goblin.setState(GoblinState.BASE);
  }
  async hide() {
    TweenLite.killTweensOf(this.backDeck);
    await this.goblin.hide();
  }
  onResize() {
    TweenLite.killTweensOf(this.backDeck);
    this.backDeck.y = GlobalScene.centerY;
  }
}
