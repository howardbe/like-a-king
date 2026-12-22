import { Locale } from "../../collections/locale/Locale.js";
import { Fonts } from "../../collections/fonts/Fonts.js";
import { Collections } from "../../collections/Collections.js";
import { ResourceType } from "../../collections/reources/ResourceType.js";
import { TextUtility } from "../../collections/assets/TextUtility.js";
import * as sprintf from "sprintf";
const BitmapText = PIXI.extras.BitmapText;
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
export class PriceLabel extends Container {
  async init(e, t, c = 1, p = true, point = 16777215, m) {
    let numerableMessage;
    let text;
    let width;
    this.removeChildren();
    let localeItem;
    let currency = e.currency;
    if (currency) {
      if (currency.optional) {
        localeItem = currency.optional + (t ? " / " + t : "");
        if (m) {
          localeItem = sprintf.sprintf(m, localeItem);
        }
        text = new PIXI.Text(localeItem, {
          fontFamily: "Arial",
          fontSize: 44,
          fill: point,
          align: "center",
          fontWeight: "bold",
          stroke: "black",
          strokeThickness: p ? 4 : 0,
        });
        text.anchor.set(0.5);
        text.y = 5;
        width = text.width;
        this.addChild(text);
      } else {
        localeItem = Locale.getPrice(currency, c) + (t ? " / " + t : "");
        if (m) {
          localeItem = sprintf.sprintf(m, localeItem);
        }
        text = new BitmapText(localeItem, Fonts.SHOP_MENU_PRICE);
        text = TextUtility.make(localeItem, 50, point, p);
        text.anchor = 0.5;
        width = text.textWidth;
        this.addChild(text);
      }
    } else {
      let resource = Collections.resources.getById(ResourceType.COINS);
      let s = e[ResourceType.COINS];
      let sprite = new Sprite(Texture.fromImage(resource.icon));
      sprite.scale.set(0.8);
      sprite.anchor.set(0.5);
      this.addChild(sprite);
      numerableMessage = Locale.getNumerableMessage(
        Math.floor(s * c),
        resource.names[1],
        resource.names[2],
        resource.names[3],
      );
      text = TextUtility.make(numerableMessage, 50, 16777215, p);
      this.addChild(text);
      width = sprite.width + text.textWidth + 10;
      sprite.position.set((-width + sprite.width) / 2, 0);
      text.position.set(sprite.x + sprite.width / 2 + 10, -text.textHeight / 2);
    }
    if (c != 1) {
      let nineSlicePlane = new NineSlicePlane(Texture.fromImage("priceSaleLine.png"), 3, 1, 3, 1);
      nineSlicePlane.width = width + 20;
      nineSlicePlane.position.set(-nineSlicePlane.width / 2, -nineSlicePlane.height / 2 + 4);
      this.addChild(nineSlicePlane);
    }
  }
}
