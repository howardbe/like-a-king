import { BaseMenu } from "../BaseMenu.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { StaticStore } from "../../../com/valsap/net/sources/StaticStore.js";
import { Collections } from "../../../collections/Collections.js";
import { TilingBackground } from "../../assets/TilingBackground.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
const BitmapText = PIXI.extras.BitmapText;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const Spine = PIXI.spine.Spine;
export class ServiceMenu extends BaseMenu {
  async init() {
    await super.init();
    this.back = new TilingBackground();
    await this.back.init(TilingBackground.GREEN);
    this.container.addChild(this.back);
    this.backLightAsset = new Sprite(Texture.fromImage("lightAsset"));
    this.backLightAsset.scale.set(3, 2);
    this.backLightAsset.tint = 1830230;
    this.backLightAsset.anchor.set(0.5, 0.5);
    this.container.addChild(this.backLightAsset);
    this.descriptionField = new BitmapText(Locale.getByKey(LocaleMap.SERVICE_WORK), Fonts.SERVICE_WORK_DESC);
    this.descriptionField.anchor = 0.5;
    this.descriptionField.maxWidth = 1000;
    this.descriptionField.position.set(0, 300);
    this.container.addChild(this.descriptionField);
    this.cardStructure = Collections.cards.getById("hu_mage", 1);
    this.animation = new Spine(StaticStore.getResource(this.cardStructure.skin).spineData);
    this.animation.skeleton.setSkinByName("Blue");
    this.animation.scale.x = -1;
    this.container.addChild(this.animation);
  }
  async show(unnamed) {
    GlobalScene.instance.globalContainer.removeChildren();
    await super.show(GlobalScene.instance.globalContainer);
    this.animation.autoUpdate = true;
    this.animation.state.setAnimation(0, this.cardStructure.moveState[0].skn, true);
  }
  async hide() {
    await super.hide();
    this.animation.autoUpdate = false;
  }
  async onResize() {
    await super.onResize();
    await this.back.onResize();
  }
}
