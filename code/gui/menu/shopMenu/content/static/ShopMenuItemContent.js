import { Collections } from "../../../../../collections/Collections.js";
import { TextUtility } from "../../../../../collections/assets/TextUtility.js";
import { Locale } from "../../../../../collections/locale/Locale.js";
import { Fonts } from "../../../../../collections/fonts/Fonts.js";
import { MathUtils } from "../../../../../com/valsap/utils/MathUtils.js";
import { LocaleMap } from "../../../../../collections/locale/LocaleMap.js";
const Container = PIXI.Container;
const BitmapText = PIXI.extras.BitmapText;
const Sprite = PIXI.Sprite;
export class ShopMenuItemContent extends Container {
  constructor(lootData) {
    super();
    this.lootData = lootData;
  }
  makeBoxContent() {
    let resource;
    if (this.lootData.cards) {
      this.makeCardsContent(this.lootData.cards);
    }
    if (this.lootData.chance) {
      let count = 0;
      for (let chanceItem of this.lootData.chance) {
        count++;
        this.makeCardsContent(chanceItem.cards, chanceItem.chance);
        if (count != this.lootData.chance.length) {
          let e = TextUtility.make(Locale.getByKey(LocaleMap.OR), 34, 1526668);
          e.position.set(150 - e.textWidth / 2, this.height - e.textHeight / 2 + 10);
          this.addChild(e);
        }
      }
    }
    if (this.lootData.resources) {
      for (let resourceKey in this.lootData.resources) {
        resource = Collections.resources.getById(resourceKey);
        this.makeContentItem(
          resource.icon,
          Locale.getNumerableMessage(
            this.lootData.resources[resourceKey][0],
            resource.names[1],
            resource.names[2],
            resource.names[3],
            false,
          ),
          Fonts.SHOP_MENU_BOX_CONTENT,
        );
      }
    }
  }
  makeCardsContent(cards, chance = 0) {
    let category;
    let cardCategorye;
    let map = {};
    for (let card of cards) {
      category = card.category;
      if (map[category]) {
        map[category] += card.count;
      } else {
        map[category] = card.count;
      }
    }
    for (let e in map) {
      cardCategorye = Collections.cardCategoryes.getById(Number.parseInt(e));
      this.makeContentItem(
        cardCategorye.colorIcon,
        Locale.getByKey(cardCategorye.name) + ": " + map[e],
        Fonts.SHOP_MENU_BOX_CONTENT,
      );
    }
  }
  makeResourceContent() {
    let resource;
    let resources = this.lootData.resources;
    for (let resourceKey in resources) {
      resource = Collections.resources.getById(resourceKey);
      if (resources[resourceKey][0] != resources[resourceKey][1]) {
        this.makeContentItem(
          resource.icon,
          MathUtils.nbrToStr(resources[resourceKey][0]) + "-" + MathUtils.nbrToStr(resources[resourceKey][0]),
          Fonts.SHOP_MENU_RES_CONTENT,
        );
      } else {
        this.makeContentItem(resource.icon, MathUtils.nbrToStr(resources[resourceKey][0]), Fonts.SHOP_MENU_RES_CONTENT);
      }
    }
  }
  makeContentItem(icon, t, i) {
    let bitmapText = new BitmapText(t, i);
    let a = Sprite.fromImage(icon);
    let height = this.height;
    a.height = bitmapText.textHeight * 0.9;
    a.scale.x = a.scale.y;
    a.y = height + (height ? 7 : 0);
    this.addChild(a);
    bitmapText.position.set(a.width + 10, a.y + a.height / 2 - bitmapText.textHeight / 2 - 3);
    this.addChild(bitmapText);
  }
}
