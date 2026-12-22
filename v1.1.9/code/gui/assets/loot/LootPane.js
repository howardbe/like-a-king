import { LootInfoCell } from "./LootInfoCell.js";
import { Collections } from "../../../collections/Collections.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { MathUtils } from "../../../com/valsap/utils/MathUtils.js";
const Container = PIXI.Container;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
export class LootPane {
  constructor(resources, cards, unnamed, unnamed2, unnamed3, unnamed4) {
    let list = [];
    let list2 = [];
    let lootInfoCell;
    if (resources) {
      let resource;
      let resource2;
      for (let resourceKey in resources) {
        resource = Collections.resources.getById(resourceKey);
        resource2 = resources[resourceKey];
        let unnamed5 =
          resource2[0] != resource2[1]
            ? MathUtils.nbrToStr(resource2[0]) + "-" + MathUtils.nbrToStr(resource2[1])
            : MathUtils.nbrToStr(resource2[0]);
        lootInfoCell = new LootInfoCell(resource.icon, resource.names[0], unnamed5, 16768866);
        list.push(lootInfoCell);
      }
    }
    if (cards) {
      let unnamed6 = 0;
      let cardCategorye;
      let cardCategorye2 = Collections.cardCategoryes.getById(1);
      let map = {};
      for (let card of cards) {
        unnamed6 += card.count;
        if (card.category) {
          cardCategorye = Collections.cardCategoryes.getById(card.category);
        } else if (card.id) {
          cardCategorye = Collections.cards.getById(card.id).category;
        }
        if (cardCategorye.isEqual(cardCategorye2)) {
          continue;
        }
        if (!map[cardCategorye.id]) {
          map[cardCategorye.id] = 0;
        }
        map[cardCategorye.id] += card.count;
      }
      for (let unnamed7 in map) {
        cardCategorye = Collections.cardCategoryes.getById(Number.parseInt(unnamed7));
        lootInfoCell = new LootInfoCell(
          cardCategorye.icon,
          Locale.getByKey(cardCategorye.nameShort),
          MathUtils.nbrToStr(map[unnamed7]),
          cardCategorye.color,
        );
        list2.push(lootInfoCell);
      }
      if (unnamed6) {
        list.push(
          new LootInfoCell("cardCategoryIconAll.png", Locale.getByKey(LocaleMap.LOOTS_MENU_LOOTS_CARDS), unnamed6 + ""),
        );
      }
    }
    this.container = new Container();
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage(unnamed), 15, 15, 15, 15);
    nineSlicePlane.width = unnamed2;
    nineSlicePlane.height = unnamed3;
    nineSlicePlane.x = -unnamed2 / 2;
    this.container.addChild(nineSlicePlane);
    let line = LootPane.makeLine(list, unnamed2, unnamed4);
    line.y = unnamed3 / 2;
    nineSlicePlane.addChild(line);
    if (list2.length) {
      nineSlicePlane = new NineSlicePlane(Texture.fromImage(unnamed), 15, 15, 15, 15);
      nineSlicePlane.width = unnamed2;
      nineSlicePlane.height = unnamed3;
      nineSlicePlane.x = -unnamed2 / 2;
      nineSlicePlane.y = unnamed3 + 10;
      this.container.addChild(nineSlicePlane);
      line = LootPane.makeLine(list2, unnamed2, unnamed4);
      line.y = unnamed3 / 2;
      nineSlicePlane.addChild(line);
    }
    this.container.cacheAsBitmap = true;
  }
  static makeLine(list, unnamed, unnamed2) {
    let container = new Container();
    for (let unnamed3 of list) {
      unnamed3.x = container.width + (container.width ? LootPane.OFFSET : 0);
      container.addChild(unnamed3);
    }
    if (unnamed2 == LootPane.ALIGN_CENTER) {
      container.x = unnamed / 2 - container.width / 2;
    } else if (unnamed2 == LootPane.ALIGN_LEFT) {
      container.x = LootPane.OFFSET;
    }
    return container;
  }
  static OFFSET = 30;
  static ALIGN_LEFT = "left";
  static ALIGN_CENTER = "center";
}
