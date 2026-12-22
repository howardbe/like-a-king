import { LootInfoCell } from "./LootInfoCell.js";
import { Collections } from "../../../collections/Collections.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { MathUtils } from "../../../com/valsap/utils/MathUtils.js";
const Container = PIXI.Container;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
export class LootPane {
  constructor(resources, cards, d, u, p, alignLeft) {
    let lootInfoCell;
    let list = [];
    let list2 = [];
    if (resources) {
      let resource;
      let resource2;
      for (let resourceKey in resources) {
        resource = Collections.resources.getById(resourceKey);
        resource2 = resources[resourceKey];
        let o =
          resource2[0] != resource2[1]
            ? MathUtils.nbrToStr(resource2[0]) + "-" + MathUtils.nbrToStr(resource2[1])
            : MathUtils.nbrToStr(resource2[0]);
        lootInfoCell = new LootInfoCell(resource.icon, resource.names[0], o, 16768866);
        list.push(lootInfoCell);
      }
    }
    if (cards) {
      let cardCategorye;
      let o = 0;
      let cardCategorye2 = Collections.cardCategoryes.getById(1);
      let map = {};
      for (let card of cards) {
        o += card.count;
        if (card.category) {
          cardCategorye = Collections.cardCategoryes.getById(card.category);
        } else if (card.id) {
          cardCategorye = Collections.cards.getById(card.id).category;
        }
        if (!cardCategorye.isEqual(cardCategorye2)) {
          map[cardCategorye.id] ||= 0;
          map[cardCategorye.id] += card.count;
        }
      }
      for (let t in map) {
        cardCategorye = Collections.cardCategoryes.getById(Number.parseInt(t));
        lootInfoCell = new LootInfoCell(
          cardCategorye.icon,
          Locale.getByKey(cardCategorye.nameShort),
          MathUtils.nbrToStr(map[t]),
          cardCategorye.color,
        );
        list2.push(lootInfoCell);
      }
      if (o) {
        list.push(
          new LootInfoCell("cardCategoryIconAll.png", Locale.getByKey(LocaleMap.LOOTS_MENU_LOOTS_CARDS), o + ""),
        );
      }
    }
    this.container = new Container();
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage(d), 15, 15, 15, 15);
    nineSlicePlane.width = u;
    nineSlicePlane.height = p;
    nineSlicePlane.x = -u / 2;
    this.container.addChild(nineSlicePlane);
    let line = LootPane.makeLine(list, u, alignLeft);
    line.y = p / 2;
    nineSlicePlane.addChild(line);
    if (list2.length) {
      nineSlicePlane = new NineSlicePlane(Texture.fromImage(d), 15, 15, 15, 15);
      nineSlicePlane.width = u;
      nineSlicePlane.height = p;
      nineSlicePlane.x = -u / 2;
      nineSlicePlane.y = p + 10;
      this.container.addChild(nineSlicePlane);
      line = LootPane.makeLine(list2, u, alignLeft);
      line.y = p / 2;
      nineSlicePlane.addChild(line);
    }
    this.container.cacheAsBitmap = true;
  }
  static makeLine(list, t, alignLeft) {
    let container = new Container();
    for (let t of list) {
      t.x = container.width + (container.width ? LootPane.OFFSET : 0);
      container.addChild(t);
    }
    if (alignLeft == LootPane.ALIGN_CENTER) {
      container.x = t / 2 - container.width / 2;
    } else if (alignLeft == LootPane.ALIGN_LEFT) {
      container.x = LootPane.OFFSET;
    }
    return container;
  }
  static OFFSET = 30;
  static ALIGN_LEFT = "left";
  static ALIGN_CENTER = "center";
}
