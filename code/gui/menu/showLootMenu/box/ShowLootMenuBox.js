import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { ChestBase } from "../../../assets/chest/ChestBase.js";
import { ChestState } from "../../../assets/chest/ChestState.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
const Container = PIXI.Container;
const BitmapText = PIXI.extras.BitmapText;
const TweenLite = gsap.TweenLite;
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
export class ShowLootMenuBox extends Container {
  async init(structure) {
    this.backLightAsset = new Sprite(Texture.fromImage("lightAsset.png"));
    this.backLightAsset.width = 1000;
    this.backLightAsset.height = 1200;
    this.backLightAsset.anchor.set(0.5, 0.5);
    this.backLightAsset.position.set(-430, 0);
    this.addChild(this.backLightAsset);
    this.box = new ChestBase(structure);
    this.box.position.set(-430, 260);
    this.box.play();
    this.addChild(this.box);
    this.countBack = new Sprite(Texture.fromImage("openLootMenu_cardCount.png"));
    this.countBack.anchor.set(0.5);
    this.countBack.position.set(-320, 240);
    this.addChild(this.countBack);
    this.countField = new BitmapText("", Fonts.OPEN_LOOT_BOX_COUNTER);
    this.countField.anchor = 0.5;
    this.countField.position.set(10, -15);
    this.countBack.addChild(this.countField);
  }
  setColor(color) {
    this.backLightAsset.tint = color;
  }
  setCount(length, t = false) {
    if (t) {
      this.box.setState(ChestState.GET_CARD);
      TweenLite.killTweensOf(this.backLightAsset);
      TweenLite.to(this.backLightAsset, 0.8, {
        delay: 1,
        alpha: 1,
        bezier: {
          values: [
            {
              width: 1400,
              height: 2000,
            },
            {
              width: 1000,
              height: 1200,
            },
          ],
        },
      });
    } else {
      this.box.setState(ChestState.TAP_ME);
    }
    this.countField.text = length ? "" + length : "";
    this.countBack.visible = length > 0;
  }
  showFinal() {
    TweenLite.killTweensOf(this.backLightAsset);
    TweenLite.killTweensOf(this.box);
    TweenLite.killTweensOf(this);
    TweenLite.to(this, 0.2, {
      alpha: 0,
    });
  }
  destroy() {
    TweenLite.killTweensOf(this);
    TweenLite.killTweensOf(this.box);
    TweenLite.killTweensOf(this.scale);
    this.box.destroy().catch((error) => {
      Logger.warn(error);
    });
  }
}
