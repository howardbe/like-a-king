import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
const Container = PIXI.Container;
const BitmapText = PIXI.extras.BitmapText;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class ShowLootMenuInfo extends Container {
  constructor(container, skin) {
    super();
    this.container = container;
    this.backInfoAsset = new Sprite(Texture.fromImage(skin.line));
    this.backInfoAsset.anchor.set(0.5, 0.5);
    this.backInfoAsset.y = 15;
    this.addChild(this.backInfoAsset);
    this.titleField = new BitmapText("", Fonts.OPEN_LOOT_MENU_LOOT_TITLE);
    this.titleField.anchor = 1;
    this.titleField.position.set(-20, 0);
    this.addChild(this.titleField);
    this.typeField = new BitmapText("", Fonts.OPEN_LOOT_MENU_TYPE);
    this.typeField.anchor = 1;
    this.typeField.position.set(this.titleField.x, this.titleField.y + 75);
    this.addChild(this.typeField);
    this.container.addChild(this);
    this.scale.set(0.8);
  }
  async show(e) {
    if (e.card) {
      let card = e.card;
      this.titleField.text = card.name;
      this.typeField.text = Locale.getByKey(card.category.name);
      this.typeField.tint = card.category.color;
    } else {
      let resource = e.resource;
      this.titleField.text = resource.names[0];
      this.typeField.text = Locale.getByKey(LocaleMap.CARD_CATEGORY_RESOURCES);
      this.typeField.tint = 16569395;
    }
  }
  destroy() {
    if (parent) {
      this.container.removeChild(this);
    }
  }
}
