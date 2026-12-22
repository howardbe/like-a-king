import { Collections } from "../../../../../../collections/Collections.js";
import { StaticStore } from "../../../../../../com/valsap/net/sources/StaticStore.js";
import { GameConfig } from "../../../../../../game/GameConfig.js";
import { Logger } from "../../../../../../com/valsap/utils/Logger.js";
import { CardAssets } from "../../../../../../collections/world/races/CardAssets.js";
const Spine = PIXI.spine.Spine;
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class QuestsMenuOptLoot extends Container {
  constructor(structure) {
    super();
    this.structure = structure;
  }
  async init() {
    if (this.isInit) {
      return;
    }
    this.isInit = true;
    let card = Collections.cards.getById(this.structure.loot.card.id, 1);
    let sprite = new Sprite(Texture.fromImage(CardAssets.BASE.getIngame(card.cardType.key)));
    sprite.anchor.set(0.5, 0.85);
    this.addChild(sprite);
    if (card.unit) {
      let card2 = Collections.cards.getById(card.unit, 1);
      this.animation = new Spine(StaticStore.getResource(card2.skin).spineData);
      this.animation.skeleton.setSkinByName(GameConfig.COLORS[0]);
      this.animation.state.setAnimation(0, card2.moveState[0].skn, true);
      this.animation.y = -50;
      this.animation.autoUpdate = this.isPlay;
      this.addChild(this.animation);
    } else {
      this.picture = Sprite.fromImage(card.icon);
      this.picture.anchor.set(0.5, 1);
      this.picture.y = -50;
      this.addChild(this.picture);
    }
  }
  pause() {
    if (this.isPlay) {
      this.isPlay = false;
      if (this.isInit && this.animation) {
        this.animation.autoUpdate = false;
      }
    }
  }
  play() {
    if (!this.isPlay) {
      this.isPlay = true;
      if (this.isInit) {
        if (this.animation) {
          this.animation.autoUpdate = true;
        }
      } else {
        this.init().catch((error) => Logger.warn(error));
      }
    }
  }
  async destroy() {
    this.pause();
    this.removeChildren();
    super.destroy();
  }
}
