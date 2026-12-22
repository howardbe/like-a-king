import { Button } from "../../../../com/valsap/ui/Button.js";
import { CardType } from "../../../../collections/world/cards/CardType.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { UIComEvent } from "../../../../com/valsap/ui/UIComEvent.js";
import { ManagerMenuEvent } from "../ManagerMenuEvent.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
export class ManagerCardsTitleSort extends Button {
  constructor() {
    super(new Sprite(Texture.fromImage("managerMenu_sortBack.png")));
    this.attachSound("snd_clickBase");
    this.titleField = new BitmapText("", Fonts.MANAGER_MENU_SORT_LABEL);
    this.titleField.anchor = 0.5;
    this.titleField.y = 60;
    this.view.addChild(this.titleField);
    this.items = [];
    this.makeItem("managerMenu_sort_all.png", Locale.getByKey(LocaleMap.MANAGER_CARDS_SORT_ALL), null);
    this.makeItem("managerMenu_sort_melee.png", Locale.getByKey(LocaleMap.MANAGER_CARDS_SORT_MELEE), CardType.MELEE);
    this.makeItem("managerMenu_sort_range.png", Locale.getByKey(LocaleMap.MANAGER_CARDS_SORT_RANGE), CardType.RANGE);
    this.makeItem("managerMenu_sort_tower.png", Locale.getByKey(LocaleMap.MANAGER_CARDS_SORT_TOWER), CardType.TOWER);
    this.makeItem("managerMenu_sort_mine.png", Locale.getByKey(LocaleMap.MANAGER_CARDS_SORT_MINE), CardType.MINE);
  }
  makeItem(e, localeItem, cardType) {
    let managerCardsTitleSortItem = new ManagerCardsTitleSortItem(e, localeItem, cardType);
    this.view.addChild(managerCardsTitleSortItem.graph);
    this.items.push(managerCardsTitleSortItem);
  }
  showMode(currentType) {
    let selectedIndex = 0;
    for (let item of this.items) {
      item.graph.visible = item.cardType == currentType;
      if (item.cardType == currentType) {
        this.titleField.text = item.label;
        item.graph.visible = true;
        this.selectedIndex = selectedIndex;
      } else {
        item.graph.visible = false;
      }
      selectedIndex++;
    }
  }
  onTap() {
    let e = this.selectedIndex == this.items.length - 1 ? 0 : this.selectedIndex + 1;
    this.emit(ManagerMenuEvent.CHANGE_TYPES, this.items[e].cardType);
  }
  show() {
    this.addListener(UIComEvent.TAP, this.onTap, this);
  }
  hide() {
    this.removeListener(UIComEvent.TAP, this.onTap, this);
  }
}
export class ManagerCardsTitleSortItem {
  constructor(e, label, cardType) {
    this.cardType = cardType;
    this.graph = new Sprite(Texture.fromImage(e));
    this.graph.anchor.set(0.5);
    this.label = label;
  }
}
