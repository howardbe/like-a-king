import { Collections } from "../../../collections/Collections.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { ShowLootMenuGameCard } from "./assets/ShowLootMenuGameCard.js";
import { ShowLootMenuCardInfo } from "./assets/ShowLootMenuCardInfo.js";
import { ShowLootMenuResourceInfo } from "./assets/ShowLootMenuResourceInfo.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { CardCategoryStructure } from "../../../collections/world/cards/CardCategoryStructure.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { ShowLootMenuResourceCard } from "./assets/ShowLootMenuResourceCard.js";
import { CardAssets } from "../../../collections/world/races/CardAssets.js";
const TweenLite = gsap.TweenLite;
export class ShowLootContent {
  constructor() {
    this.state = ShowLootContentState.SHOW;
    this.showedCount = 0;
  }
  async init(container, t, skin, posFrom, posTo, showDelay) {
    this.skin = skin;
    this.showDelay = showDelay;
    this.container = container;
    this.posFrom = posFrom;
    this.posTo = posTo;
    this.dataList = [];
    this.cards = [];
    let resource;
    let card;
    let card2;
    let loot = t.loot;
    for (let resource2 of loot.resources) {
      resource = Collections.resources.getById(resource2.id);
      this.dataList.push({
        resource: resource,
        count: resource2.count,
        icon: resource.icon,
        back: "managerMenu_cellButtonBack_normal.png",
      });
    }
    this.count = this.dataList.length;
    for (let card4 of loot.cards) {
      card2 = ProcessManager.user.cards.getById(card4.id);
      card = Collections.cards.getById(card4.id, card2 ? card2.lvl : 1);
      this.dataList.push({
        card: card,
        userCard: card2,
        count: card4.count,
        icon: card.icon,
        back: "managerMenu_cellButtonBack_normal.png",
      });
    }
    let card3 = loot.card;
    if (card3) {
      card2 = ProcessManager.user.cards.getById(card3.id);
      card = Collections.cards.getById(card3.id, card2 ? card2.lvl : 1);
      this.dataList.push({
        card: card,
        userCard: card2,
        count: card3.count,
        icon: card.icon,
        back: "managerMenu_cellButtonBack_normal.png",
      });
    }
  }
  async showInfo(e) {
    await this.clearInfo();
    if (e.card) {
      this.info = new ShowLootMenuCardInfo(this.container, this.skin);
    } else {
      this.info = new ShowLootMenuResourceInfo(this.container, this.skin);
    }
    this.info.position.set(this.posTo.x - 50, this.posTo.y + 320);
    await this.info.show(e);
  }
  async clearInfo() {
    if (this.info) {
      this.info.destroy();
      delete this.info;
    }
  }
  async next() {
    let showLootMenuGameCard;
    let t = this.dataList.shift();
    if (!this.dataList.length) {
      this.state = ShowLootContentState.SHOW_LAST;
    }
    let localeItem;
    let count = t.count;
    this.showedCount++;
    if (t.card) {
      let card = t.card;
      Collections.races.getById(card.race);
      showLootMenuGameCard = new ShowLootMenuGameCard(card);
      await showLootMenuGameCard.init(card.icon, CardAssets.BASE.getNameBack(card), "cardShirtUnknown.png", card.name);
      localeItem = count ? "x" + count : Locale.getByKey(LocaleMap.CARD_IS_NEW);
      ProcessManager.user.cards.getById(card.id);
      switch (card.category.id) {
        case CardCategoryStructure.EPIC:
          await showLootMenuGameCard.animateOpen(
            this.showDelay,
            this.posFrom,
            this.posTo,
            this.onShowed.bind(this),
            "dropEpic",
          );
          break;
        case CardCategoryStructure.LEGENDARY:
          await showLootMenuGameCard.animateOpen(
            this.showDelay,
            this.posFrom,
            this.posTo,
            this.onShowed.bind(this),
            "dropLegendary",
          );
          break;
        default:
          await showLootMenuGameCard.animateOpen(this.showDelay, this.posFrom, this.posTo, this.onShowed.bind(this));
      }
    } else {
      let resource = t.resource;
      showLootMenuGameCard = new ShowLootMenuResourceCard(resource);
      await showLootMenuGameCard.init(
        resource.iconBig,
        "cardNameBack_base.png",
        "cardShirtUnknown.png",
        resource.names[0],
      );
      localeItem = "+" + count;
      await showLootMenuGameCard.animateOpen(this.showDelay, this.posFrom, this.posTo, this.onShowed.bind(this));
    }
    await showLootMenuGameCard.createCount(Fonts.CARD_XCOUNT);
    showLootMenuGameCard.setCount(localeItem);
    await this.showInfo(t);
    this.cards.push(showLootMenuGameCard);
    this.container.addChild(showLootMenuGameCard);
  }
  onShowed() {
    this.showedCount--;
    if (!this.dataList.length && !this.showedCount) {
      this.state = this.cards.length > 1 ? ShowLootContentState.SHOWED : ShowLootContentState.COMPLETED;
    }
  }
  async showFinal() {
    let card;
    await this.clearInfo();
    TweenLite.killTweensOf(this);
    let widthMax;
    let value;
    let value2 = (-Math.floor((this.cards.length - 1) / ShowLootContent.WIDTH_MAX) * 350) / 2;
    let count = 0;
    for (let index = 0; index < this.cards.length; index++) {
      value = this.cards.length - index;
      widthMax = value > ShowLootContent.WIDTH_MAX ? ShowLootContent.WIDTH_MAX : value;
      for (let index2 = 0; index2 < widthMax; index2++) {
        card = this.cards[index];
        TweenLite.killTweensOf(card);
        TweenLite.killTweensOf(card.scale);
        TweenLite.to(card, ShowLootContent.TIME_TO_SHOW, {
          x: index2 * 270 + 135 - (widthMax * 270) / 2,
          y: count * 350 + 60 + value2,
          rotation: 0,
        });
        TweenLite.to(card.scale, ShowLootContent.TIME_TO_SHOW, {
          x: 1.2,
          y: 1.2,
          onComplete: index
            ? undefined
            : () => {
                this.state = ShowLootContentState.COMPLETED;
              },
        });
        if (index2 != widthMax - 1) {
          index++;
        }
      }
      count++;
    }
    this.state = ShowLootContentState.FINAL;
  }
  async clear() {
    for (let card of this.cards) {
      this.container.removeChild(card);
      card.clear();
    }
    delete this.cards;
    await this.clearInfo();
  }
  static SHOW_ALPHA_TIME = 0.1;
  static SHOW_TIME = 0.8;
  static TIME_TO_SHOW = 0.5;
  static WIDTH_MAX = 5;
}
export class ShowLootContentState {
  constructor(key) {
    this.key = key;
  }
  static SHOW = new ShowLootContentState(1);
  static SHOW_LAST = new ShowLootContentState(2);
  static SHOWED = new ShowLootContentState(3);
  static FINAL = new ShowLootContentState(4);
  static COMPLETED = new ShowLootContentState(5);
}
