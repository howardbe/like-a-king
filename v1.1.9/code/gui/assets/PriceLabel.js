import { Locale } from "../../collections/locale/Locale.js";
import { Fonts } from "../../collections/fonts/Fonts.js";
import { Collections } from "../../collections/Collections.js";
import { ResourceType } from "../../collections/reources/ResourceType.js";
const BitmapText = PIXI.extras.BitmapText;
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class PriceLabel extends Container {
  async init(unnamed) {
    this.removeChildren();
    let numerableMessage;
    let bitmapText;
    if (unnamed.currency) {
      let price = Locale.getPrice(unnamed.currency);
      bitmapText = new BitmapText(price, Fonts.SHOP_MENU_PRICE);
      bitmapText.anchor = 0.5;
      bitmapText.maxWidth = 370;
      this.addChild(bitmapText);
    } else {
      let resource;
      let resourceItem;
      if (unnamed[ResourceType.RUBY]) {
        resource = Collections.resources.getById(ResourceType.RUBY);
        resourceItem = unnamed[ResourceType.RUBY];
      } else {
        resource = Collections.resources.getById(ResourceType.COINS);
        resourceItem = unnamed[ResourceType.COINS];
      }
      let sprite = new Sprite(Texture.fromImage(resource.icon));
      sprite.anchor.set(0.5);
      this.addChild(sprite);
      numerableMessage = Locale.getNumerableMessage(
        resourceItem,
        resource.names[1],
        resource.names[2],
        resource.names[3],
      );
      bitmapText = new BitmapText(numerableMessage, Fonts.SHOP_MENU_PRICE);
      this.addChild(bitmapText);
      let value = sprite.width + bitmapText.textWidth + 10;
      sprite.position.set((-value + sprite.width) / 2, 0);
      bitmapText.position.set(sprite.x + sprite.width / 2 + 10, -bitmapText.textHeight / 2);
    }
  }
}
