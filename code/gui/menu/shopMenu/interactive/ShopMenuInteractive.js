import { AppScene } from "../../../../main/scene/AppScene.js";
import { Character } from "../../../assets/character/Character.js";
import { StaticStore } from "../../../../com/valsap/net/sources/StaticStore.js";
import { CharacterBubble } from "../../../assets/character/CharacterBubble.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
const TweenLite = gsap.TweenLite;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const Spine = PIXI.spine.Spine;
export class ShopMenuInteractive {
  constructor(container) {
    this.container = container;
    this.backDeck = new Sprite(Texture.fromImage("shopMenu_backAsset5.png"));
    this.backDeck.anchor.set(0.5, 1);
    this.container.addChild(this.backDeck);
    this.goblin = new Character(
      new Spine(StaticStore.getResource("goblin").spineData),
      CharacterBubble.BASE_BUBBLE,
      Fonts.CHARACTER_BUBBLE_BASE,
    );
    this.goblin.scale.set(-0.8, 0.8);
    this.goblin.position.set(-490, -100);
    this.backDeck.addChild(this.goblin);
    this.backDeck.interactive = this.backDeck.interactiveChildren = false;
  }
  showMessage(localeItem) {
    this.goblin.showMessage(localeItem, 2);
  }
  hideMessage() {
    this.goblin.hideMessage();
  }
  async show() {
    this.backDeck.y = AppScene.centerY + 200;
    TweenLite.to(this.backDeck, 0.3, {
      y: AppScene.centerY,
    });
    await this.goblin.show();
    this.goblin.setState([
      "idle1",
      "idle1",
      "idle1",
      "idle1",
      "idle1",
      "idle2",
      "idle2",
      "idle2",
      "idle2",
      "idle3",
      "idle4",
    ]);
  }
  async hide() {
    TweenLite.killTweensOf(this.backDeck);
    await this.goblin.hide();
  }
  onResize() {
    TweenLite.killTweensOf(this.backDeck);
    this.backDeck.y = AppScene.centerY;
  }
}
