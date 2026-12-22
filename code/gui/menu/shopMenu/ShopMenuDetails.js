import { TextUtility } from "../../../collections/assets/TextUtility.js";
import { CardCategoryStructure } from "../../../collections/world/cards/CardCategoryStructure.js";
import { Collections } from "../../../collections/Collections.js";
import * as sprintf from "sprintf";
import { Locale } from "../../../collections/locale/Locale.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
const Container = PIXI.Container;
const Point = PIXI.Point;
const TweenLite = gsap.TweenLite;
export class ShopMenuDetails extends Container {
  constructor(container) {
    super();
    this.container = container;
    this.chancesField = TextUtility.make("", 34, 9397223);
    this.chancesField.maxWidth = 440;
    this.chancesField.anchor = 0.5;
    this.addChild(this.chancesField);
    this.findField = TextUtility.make("", 30, 16777215);
    this.findField.maxWidth = 440;
    this.findField.anchor = 0.5;
    this.findField.alpha = 0.7;
    this.addChild(this.findField);
  }
  show(structure) {
    if (this.isShow) {
      return;
    }
    let loot;
    this.isShow = true;
    loot =
      structure.loot.resources || structure.loot.cards || structure.loot.chance
        ? structure.loot
        : Collections.loots.getById(structure.box).loot;
    let list = [];
    if (structure.box && loot.chance) {
      let usual = CardCategoryStructure.USUAL;
      let h = 0;
      for (let chanceItem of loot.chance) {
        for (let card of chanceItem.cards) {
          if (usual < card.category) {
            usual = card.category;
            h = chanceItem.chance;
          }
        }
      }
      let cardCategorye = Collections.cardCategoryes.getById(usual);
      let story = ProcessManager.user.loots.story.getStory(structure.box);
      this.chancesField.text = sprintf.sprintf(
        Locale.getByKey(LocaleMap.SHOP_CARD_CHANCES),
        Locale.getByKey(cardCategorye.name),
        Math.round(100 / (h * 100)) - story,
      );
      this.chancesField.tint = cardCategorye.color;
      list.push(this.chancesField);
    } else {
      this.chancesField.text = "";
    }
    if (loot.open) {
      let cardCategorye2;
      this.findField.text = "";
      for (let openItem of loot.open) {
        cardCategorye2 = Collections.cardCategoryes.getById(openItem);
        this.findField.text += this.findField.text.length ? "\n" : "";
        this.findField.text += sprintf.sprintf(
          Locale.getByKey(LocaleMap.LOOTS_MENU_FIND_CHANCE),
          ProcessManager.user.loots.story.getChanceToFind(openItem) + "%",
          Locale.getByKey(cardCategorye2.nameShort),
        );
      }
      list.push(this.findField);
    } else {
      this.findField.text = "";
    }
    let value = -100;
    for (let e of list) {
      e.y = value - e.textHeight / 2;
      value -= e.textHeight + 20;
    }
    this.structure = structure;
    this.container.addChild(this);
    this.position.set(ShopMenuDetails.POSITION.x, ShopMenuDetails.POSITION.y - 50);
    this.alpha = 0;
    TweenLite.to(this, 0.2, {
      alpha: 1,
      y: ShopMenuDetails.POSITION.y,
    });
  }
  hide() {
    if (this.isShow) {
      this.isShow = false;
      TweenLite.killTweensOf(this);
      this.container.removeChild(this);
    }
  }
  static POSITION = new Point(-490, 0);
}
