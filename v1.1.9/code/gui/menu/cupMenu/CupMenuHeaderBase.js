import { PaneCell } from "../../../com/valsap/ui/pane/PaneCell.js";
import { Button } from "../../../com/valsap/ui/Button.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { Tips } from "../../../com/valsap/ui/Tips.js";
import { ChestBase } from "../../assets/chest/ChestBase.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { Collections } from "../../../collections/Collections.js";
import { MathUtils } from "../../../com/valsap/utils/MathUtils.js";
import { CardCategoryStructure } from "../../../collections/world/cards/CardCategoryStructure.js";
import * as sprintf from "sprintf";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class CupMenuHeaderBase extends PaneCell {
  constructor(yCount, from, to2, structure) {
    super(1, yCount);
    this.structure = structure;
    this.from = from;
    this.to = to2;
  }
  async makeChest() {
    let container = new Container();
    this.btn = new Button(container);
    this.addChild(this.btn.view);
    let sprite = new Sprite(Texture.fromImage("shelter.png"));
    sprite.anchor.set(0.5, 0.5);
    sprite.width = sprite.height = 150;
    sprite.alpha = 0;
    container.addChild(sprite);
    this.btn.createTip(GlobalScene.frontMenuContainer, 1000, Tips.MODE_DEF);
    this.chest = new ChestBase(this.structure);
    this.chest.interactive = this.chest.interactiveChildren = false;
    this.chest.scale.set(0.5);
    this.chest.y = 50;
    container.addChild(this.chest);
    let localeItem = Locale.getByKey(LocaleMap.LEAGUE_MENU_CONTENT_DESC);
    if (this.structure.loot.resources) {
      let resource;
      let resource2;
      for (let resourceKey in this.structure.loot.resources) {
        resource2 = this.structure.loot.resources[resourceKey];
        resource = Collections.resources.getById(resourceKey);
        if (resource2[0] != resource2[1]) {
          localeItem +=
            "\n" + resource.names[0] + ": " + MathUtils.nbrToStr(resource2[0]) + "-" + MathUtils.nbrToStr(resource2[1]);
        } else {
          localeItem += "\n" + resource.names[0] + ": " + MathUtils.nbrToStr(resource2[0]);
        }
      }
    }
    if (this.structure.loot.cards) {
      let map = {};
      for (let card of this.structure.loot.cards) {
        if (card.category) {
          if (!map[card.category]) {
            map[card.category] = 0;
          }
          map[card.category] += card.count;
        }
      }
      let cardCategorye;
      for (let unnamed in map) {
        cardCategorye = Collections.cardCategoryes.getById(Number.parseInt(unnamed));
        localeItem += "\n" + Locale.getByKey(cardCategorye.name) + ": " + MathUtils.nbrToStr(map[unnamed]);
      }
    }
    if (this.structure.loot.chance) {
      for (let chanceItem of this.structure.loot.chance) {
        switch (chanceItem.category) {
          case CardCategoryStructure.USUAL:
            localeItem +=
              "\n" + sprintf.sprintf(Locale.getByKey(LocaleMap.LOOT_CARD_CHANCE_USUAL), chanceItem.chance * 100 + "%");
            break;
          case CardCategoryStructure.UNUSUAL:
            localeItem +=
              "\n" +
              sprintf.sprintf(Locale.getByKey(LocaleMap.LOOT_CARD_CHANCE_UNUSUAL), chanceItem.chance * 100 + "%");
            break;
          case CardCategoryStructure.EPIC:
            localeItem +=
              "\n" + sprintf.sprintf(Locale.getByKey(LocaleMap.LOOT_CARD_CHANCE_EPIC), chanceItem.chance * 100 + "%");
            break;
          case CardCategoryStructure.LEGENDARY:
            localeItem +=
              "\n" +
              sprintf.sprintf(Locale.getByKey(LocaleMap.LOOT_CARD_CHANCE_LEGENDARY), chanceItem.chance * 100 + "%");
            break;
        }
      }
    }
    this.btn.setTipValue(localeItem);
    this.btn.attachSound("snd_clickBase");
  }
  async show() {
    this.chest.play();
    return super.show();
  }
  async hide() {
    this.chest.pause();
    return super.hide();
  }
}
