import { Collections } from "../../../collections/Collections.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { ShowLootMenuCard } from "./assets/ShowLootMenuCard.js";
import { ShowLootMenuCardInfo } from "./assets/ShowLootMenuCardInfo.js";
import { ShowLootMenuResourceInfo } from "./assets/ShowLootMenuResourceInfo.js";
import { CardBase } from "../../assets/card/CardBase.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { CardExpComp } from "../../assets/card/CardExpComp.js";
import { CardCategoryStructure } from "../../../collections/world/cards/CardCategoryStructure.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { ShareButton } from "../../assets/ShareButton.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { AppMenu } from "../AppMenu.js";
const TweenLite = gsap.TweenLite;
export class ShowLootContent {
  constructor() {
    this.state = ShowLootContentState.SHOW;
    this.showedCount = 0;
  }
  async init(container, unnamed, skin, posFrom, posTo, showDelay) {
    this.skin = skin;
    this.showDelay = showDelay;
    this.container = container;
    this.posFrom = posFrom;
    this.posTo = posTo;
    this.dataList = [];
    this.cards = [];
    let loot = unnamed.loot;
    let resource;
    for (let resource2 of loot.resources) {
      resource = Collections.resources.getById(resource2.id);
      this.dataList.push({
        resource: resource,
        count: resource2.count,
        icon: resource.icon,
        back: "managerMenu_cellButtonBack_normal.png",
      });
    }
    let card;
    let card2;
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
    this.shareButton = new ShareButton();
    this.onResize().catch();
  }
  async showInfo(data) {
    await this.clearInfo();
    if (data.card) {
      this.info = new ShowLootMenuCardInfo(this.container, this.skin);
    } else {
      this.info = new ShowLootMenuResourceInfo(this.container, this.skin);
    }
    this.info.position.set(this.posTo.x - 50, this.posTo.y + 350);
    await this.info.show(data);
  }
  async clearInfo() {
    if (this.info) {
      this.info.destroy();
      delete this.info;
    }
  }
  async next() {
    let data = this.dataList.shift();
    if (!this.dataList.length) {
      this.state = ShowLootContentState.SHOW_LAST;
    } else {
      0;
    }
    let showLootMenuCard;
    let count = data.count;
    let localeItem;
    this.showedCount++;
    if (data.card) {
      let card = data.card;
      let race = Collections.races.getById(card.race);
      showLootMenuCard = new ShowLootMenuCard(race.cardFront[card.cardType.key]);
      await showLootMenuCard.init(card.icon, CardBase.NAME_BACK[card.cardType.key], "cardShirtUnknown.png", card.name);
      localeItem = !count ? Locale.getByKey(LocaleMap.CARD_IS_NEW) : "x" + count;
      await showLootMenuCard.createTypeIcon(card.cardType.managerIcon);
      let card2 = ProcessManager.user.cards.getById(card.id);
      let cardExpComp = new CardExpComp();
      await cardExpComp.createShortLevel(card);
      await cardExpComp.setExp(card2.exp, card.exp);
      await cardExpComp.setLevel(card2.lvl);
      await showLootMenuCard.addExternalComp(cardExpComp);
      switch (card.category.id) {
        case CardCategoryStructure.EPIC:
          await showLootMenuCard.animateOpen(
            this.showDelay,
            this.posFrom,
            this.posTo,
            this.onShowed.bind(this),
            "dropEpic",
          );
          break;
        case CardCategoryStructure.LEGENDARY:
          await showLootMenuCard.animateOpen(
            this.showDelay,
            this.posFrom,
            this.posTo,
            this.onShowed.bind(this),
            "dropLegendary",
          );
          break;
        default:
          await showLootMenuCard.animateOpen(this.showDelay, this.posFrom, this.posTo, this.onShowed.bind(this));
          break;
      }
    } else {
      let resource = data.resource;
      showLootMenuCard = new ShowLootMenuCard("resourceCardFront.png");
      await showLootMenuCard.init(
        resource.iconBig,
        CardBase.NAME_BACK.resource,
        "cardShirtUnknown.png",
        resource.names[0],
      );
      localeItem = "+" + count;
      await showLootMenuCard.animateOpen(this.showDelay, this.posFrom, this.posTo, this.onShowed.bind(this));
    }
    await showLootMenuCard.createCount(Fonts.CARD_XCOUNT);
    showLootMenuCard.setCount(localeItem);
    await this.showInfo(data);
    this.cards.push(showLootMenuCard);
    this.container.addChild(showLootMenuCard);
  }
  onShowed() {
    this.showedCount--;
    if (!this.dataList.length && !this.showedCount) {
      this.state = this.cards.length > 1 ? ShowLootContentState.SHOWED : ShowLootContentState.COMPLETED;
    }
  }
  async showFinal() {
    await this.clearInfo();
    const value = 270;
    const value2 = 350;
    TweenLite.killTweensOf(this);
    let card;
    let value3 = (-Math.floor((this.cards.length - 1) / ShowLootContent.WIDTH_MAX) * value2) / 2;
    let count = 0;
    let widthMax;
    let value4;
    for (let index = 0; index < this.cards.length; index++) {
      value4 = this.cards.length - index;
      widthMax = value4 > ShowLootContent.WIDTH_MAX ? ShowLootContent.WIDTH_MAX : value4;
      for (let index2 = 0; index2 < widthMax; index2++) {
        card = this.cards[index];
        TweenLite.killTweensOf(card);
        TweenLite.killTweensOf(card.scale);
        TweenLite.to(card, ShowLootContent.TIME_TO_SHOW, {
          x: index2 * value + value / 2 - (value * widthMax) / 2,
          y: count * value2 + 60 + value3,
          rotation: 0,
        });
        TweenLite.to(card.scale, ShowLootContent.TIME_TO_SHOW, {
          x: 1.2,
          y: 1.2,
          onComplete: !index
            ? () => {
                this.state = ShowLootContentState.COMPLETED;
              }
            : undefined,
        });
        if (index2 != widthMax - 1) {
          index++;
        }
      }
      count++;
    }
    GlobalScene.frontMenuContainer.addChild(this.shareButton);
    this.state = ShowLootContentState.FINAL;
  }
  async onResize() {
    this.shareButton.position.set(GlobalScene.centerX - AppMenu.BORDER.width - 250, -GlobalScene.centerY + 150);
  }
  async clear() {
    for (let card of this.cards) {
      this.container.removeChild(card);
      card.clear();
    }
    delete this.cards;
    this.shareButton.hide();
    await this.clearInfo();
  }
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
