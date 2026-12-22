import { Logger } from "../../../com/valsap/utils/Logger.js";
import { AppScene } from "../../../main/scene/AppScene.js";
import { Collections } from "../../../collections/Collections.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { LootInfoCell } from "./LootInfoCell.js";
import { MathUtils } from "../../../com/valsap/utils/MathUtils.js";
import * as sprintf from "sprintf";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { TextUtility } from "../../../collections/assets/TextUtility.js";
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Container = PIXI.Container;
const BitmapText = PIXI.extras.BitmapText;
const Texture = PIXI.Texture;
const Point = PIXI.Point;
export class LootHint extends Container {
  constructor(loot, target, container) {
    super();
    this.target = target;
    this.container = container;
    this.loot = loot;
  }
  async init() {
    if (this.isInit) {
      return;
    }
    this.isInit = true;
    let card;
    let map = {};
    let coins = 1;
    function callback(e, s) {
      if (coins < e) {
        coins = e;
      }
      map[e] = map[e] ? map[e] + s : s;
    }
    function callback2(t) {
      var id;
      var count;
      if (t.category) {
        callback(t.category, t.count);
      } else if (t.id) {
        id = t.id;
        count = t.count;
        card = Collections.cards.getById(id);
        callback(card.category.id, count);
      }
    }
    if (this.loot.cards) {
      for (let card2 of this.loot.cards) {
        callback2(card2);
      }
    } else if (this.loot.card) {
      callback2(this.loot.card);
    } else if (this.loot.optCard) {
      callback2(this.loot.optCard);
    }
    let cardCategorye = Collections.cardCategoryes.getById(coins);
    this.background = new NineSlicePlane(Texture.fromImage(cardCategorye.hintBack), 14, 88, 14, 10);
    this.addChild(this.background);
    this.title = new BitmapText("", Fonts.LOOT_HINT_TITLE);
    this.addChild(this.title);
    if (this.loot.cards || this.loot.resources) {
      let list = [];
      if (this.loot.resources) {
        let resource;
        let resource2;
        for (let resourceKey in this.loot.resources) {
          resource = Collections.resources.getById(resourceKey);
          resource2 = this.loot.resources[resourceKey];
          let n =
            resource2[0] != resource2[1]
              ? MathUtils.nbrToStr(resource2[0]) + "-" + MathUtils.nbrToStr(resource2[1])
              : MathUtils.nbrToStr(resource2[0]);
          list.push(new LootInfoCell(resource.icon, resource.names[0], n, 9341057, 3487029));
        }
      }
      for (let i in map) {
        cardCategorye = Collections.cardCategoryes.getById(Number.parseInt(i));
        list.push(
          new LootInfoCell(
            cardCategorye.icon,
            Locale.getByKey(cardCategorye.nameShort),
            MathUtils.nbrToStr(map[i]),
            9341057,
            3487029,
          ),
        );
      }
      let i;
      let value = 0;
      let n = 0;
      this.cellsContainer = new Container();
      this.addChild(this.cellsContainer);
      let count2 = 0;
      for (let index = 0; index < list.length; index++) {
        i = list[index];
        i.position.set(value, n);
        value += i.width + LootHint.CELL_SHIFT;
        this.cellsContainer.addChild(i);
        count2++;
        if (count2 == LootHint.CELLS_COUNT_X) {
          value = 0;
          count2 = 0;
          n += LootHint.CELL_HEIGHT;
        }
      }
      this.title.text = Locale.getByKey(LocaleMap.CHEST_DESC);
      if (this.loot.open) {
        this.findChancesField = TextUtility.make("", 34, 9341057);
        this.addChild(this.findChancesField);
      }
    } else if (card) {
      this.title.text = Locale.getByKey(cardCategorye.name);
      let bitmapText = new BitmapText(card.name + " x" + this.loot.card.count, Fonts.LOOT_HINT_CARD);
      this.addChild(bitmapText);
      this.background.width =
        (bitmapText.textWidth > this.title.textWidth ? bitmapText.textWidth : this.title.textWidth) +
        LootHint.CELL_SHIFT * 2;
      this.background.height = 170;
      this.background.pivot.set(this.background.width / 2, this.background.height / 2);
      bitmapText.position.set(
        -this.background.width / 2 + LootHint.CELL_SHIFT,
        this.background.height / 2 - bitmapText.textHeight - LootHint.CELL_SHIFT,
      );
    }
  }
  async show() {
    if (this.isShow) {
      return;
    }
    this.isShow = true;
    await this.init().catch((error) => Logger.warn(error));
    if (this.loot.cards || this.loot.resources) {
      let e = this.cellsContainer.width > this.title.textWidth ? this.cellsContainer.width : this.title.textWidth;
      let height = this.cellsContainer.height;
      if (this.loot.open) {
        let cardCategorye;
        this.findChancesField.text = "";
        for (let openItem of this.loot.open) {
          cardCategorye = Collections.cardCategoryes.getById(openItem);
          this.findChancesField.text += this.findChancesField.text.length ? "\n" : "";
          this.findChancesField.text += sprintf.sprintf(
            Locale.getByKey(LocaleMap.LOOTS_MENU_FIND_CHANCE),
            ProcessManager.user.loots.story.getChanceToFind(openItem) + "%",
            Locale.getByKey(cardCategorye.nameShort),
          );
        }
        if (e < this.findChancesField.textWidth) {
          e = this.findChancesField.textWidth;
        }
        height += this.findChancesField.textHeight;
      }
      this.background.width = e + LootHint.CELL_SHIFT * 2;
      this.background.height = 84 + height + LootHint.CELL_SHIFT * 2;
      this.background.pivot.set(this.background.width / 2, this.background.height / 2);
      if (this.loot.open) {
        this.findChancesField.position.set(
          -this.findChancesField.textWidth / 2,
          this.background.height / 2 - this.findChancesField.textHeight - LootHint.CELL_SHIFT,
        );
      }
      this.cellsContainer.position.set(-e / 2, -height / 2 + 84);
    }
    this.title.position.set(-this.background.width / 2 + LootHint.CELL_SHIFT, -this.background.height / 2 + 10);
    this.borders = this.target.getBounds();
    let point = this.container.toLocal(new Point(), this.target);
    if (point.x - this.width / 2 < LootHint.BORDER_SHIFT_X - AppScene.centerX) {
      this.x = -AppScene.centerX + LootHint.BORDER_SHIFT_X + this.width / 2;
    } else if (point.x + this.width / 2 > AppScene.centerX - LootHint.BORDER_SHIFT_X) {
      this.x = AppScene.centerX - LootHint.BORDER_SHIFT_X - this.width / 2;
    } else {
      this.x = point.x;
    }
    if (point.y - this.height - LootHint.SHIFT_Y < -AppScene.centerY + LootHint.BORDER_SHIFT_X) {
      this.y = -AppScene.centerY + LootHint.BORDER_SHIFT_X + this.height / 2;
    } else {
      this.y = point.y - this.height - LootHint.SHIFT_Y + this.height / 2;
    }
    this.container.addChild(this);
    AppScene.instance.container.addListener("pointerdown", this.hide, this);
  }
  async hide() {
    if (this.isShow) {
      this.isShow = false;
      this.container.removeChild(this);
      AppScene.instance.container.removeListener("pointerdown", this.hide, this);
    }
  }
  static CELL_SHIFT = 30;
  static CELL_HEIGHT = 120;
  static CELLS_COUNT_X = 3;
  static SHIFT_Y = 150;
  static BORDER_SHIFT_X = 25;
}
