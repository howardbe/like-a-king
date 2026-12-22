import { OfferStructure } from "../../offers/OfferStructure.js";
import { Collections } from "../../Collections.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { GlobalTimer } from "../../../main/time/GlobalTimer.js";
import { UserEvent } from "../UserEvent.js";
import { ArrayUtils } from "../../../com/valsap/utils/ArrayUtils.js";
import { ResourceType } from "../../reources/ResourceType.js";
import { SavesManager } from "../../../main/SavesManager.js";
import { Analytics } from "../../../main/Analytics.js";
export class UserShop {
  constructor() {
    this.isChanged = false;
  }
  init(e) {
    this.free = e.free ? e.free : {};
    this.setFree();
  }
  async registerLoot(loot, coins, i, n) {
    let random;
    let card;
    let value;
    let resource;
    let loot2;
    let result = {
      box: coins,
      resources: [],
      cards: [],
    };
    let user = ProcessManager.user;
    let value2 = 0;
    let lootCards = Collections.cards.getLootCards();
    let list = [];
    let list2 = [];
    let list3 = [];
    for (let lootCardKey in lootCards) {
      list[lootCardKey] ||= [];
      list2[lootCardKey] ||= [];
      list3[lootCardKey] ||= [];
      for (random of lootCards[lootCardKey]) {
        if (random.deck) {
          if (user.cards.getById(random.id)) {
            list2[lootCardKey].push(random);
          } else if (random.unlockLevel <= user.level) {
            list3[lootCardKey].push(random);
          } else {
            list[lootCardKey].push(random);
          }
        }
      }
    }
    async function callback(e, t) {
      result.cards.push({
        id: e,
        count: t,
      });
    }
    async function callback2(coins2, t) {
      let list4;
      if (list2[coins2].length) {
        list4 = list2[coins2];
        random = ArrayUtils.getRandom(list4);
        list4.splice(list4.indexOf(random), 1);
        card = user.cards.getById(random.id);
        let s = 0;
        for (let value3 = card.lvl - 1; value3 < random.category.exp.length; value3++) {
          s += random.category.exp[value3];
        }
        s -= card.exp;
        if (s > 0) {
          if (s < t) {
            await callback(random.id, s);
            await callback2(coins2, t - s);
          } else {
            await callback(random.id, t);
          }
        } else {
          await callback2(coins2, t);
        }
      } else if (list3[coins2].length) {
        list4 = list3[coins2];
        random = list4.shift();
        await callback(random.id, t);
      } else if (list[coins2].length) {
        list4 = list[coins2];
        random = list4.shift();
        await callback(random.id, t);
      } else {
        let cardCategorye = Collections.cardCategoryes.getById(coins2);
        value2 += t * cardCategorye.extraloot;
      }
    }
    if (loot.card) {
      let id = loot.card.id;
      random = Collections.cards.getById(id);
      await callback(id, loot.card.count);
    }
    if (loot.optCard && n && n.id) {
      let card2 = Collections.cards.getById(n.id);
      if (card2 && loot.optCard.category == card2.category.id) {
        await callback(card2.id, loot.optCard.count);
      }
    }
    async function callback3(list5) {
      for (let t of list5) {
        if (t.id) {
          await callback(t.id, t.count);
        } else {
          await callback2(t.category, t.count);
        }
      }
    }
    if (i && i.data && i.data.cards) {
      let cards = i.data.cards;
      for (let cardKey in cards) {
        await callback(cardKey, cards[cardKey]);
      }
    } else if (loot.cards) {
      await callback3(loot.cards);
    }
    if (loot.chance) {
      let i = Math.random();
      let infinity = Infinity;
      if (coins) {
        user.loots.story.addStory(coins);
        for (let chanceItem of loot.chance) {
          if (chanceItem.chance < infinity) {
            infinity = chanceItem.chance;
          }
        }
        if (1 - i < infinity || infinity * user.loots.story.getStory(coins) >= 1) {
          i = 1 - infinity;
          user.loots.story.cleanStory(coins);
        }
      }
      let a = 0;
      for (let chanceItem2 of loot.chance) {
        a += chanceItem2.chance;
        if (a > i) {
          await callback3(chanceItem2.cards);
          break;
        }
      }
    }
    if (loot.open) {
      let flag;
      let i = Math.random();
      for (let openItem of loot.open) {
        if (list3[openItem] && list3[openItem].length) {
          if (!flag && i <= (1 + user.loots.story.getFind(openItem)) * Collections.loots.getFindChance(openItem)) {
            for (random of list3[openItem]) {
              if (!user.cards.getById(random.id) && user.level >= random.unlockLevel) {
                await callback(random.id, 0);
                user.loots.story.cleanFind(openItem);
                flag = true;
                break;
              }
            }
          }
          user.loots.story.addFind(openItem);
        }
      }
    }
    function callback4(e, t) {
      result.resources.push({
        id: e,
        count: t,
      });
    }
    if (coins) {
      loot2 = Collections.loots.getById(coins);
    }
    for (let resourceKey in loot.resources) {
      resource = loot.resources[resourceKey];
      value = resource[0] + Math.ceil(Math.random() * (resource[1] - resource[0]));
      callback4(resourceKey, value);
    }
    if (value2) {
      callback4(ResourceType.COINS, value2);
    }
    result.story = user.loots.story.getData();
    Analytics.happyTime(0.7);
    return result;
  }
  setFree() {
    for (let freeItem of Collections.offers.getFree()) {
      this.free[freeItem.id] ||= Date.now();
    }
    this.checkTimers();
    SavesManager.save();
  }
  resetFree(id) {
    this.free[id] = GlobalTimer.sTime;
    this.checkTimers();
    SavesManager.save();
  }
  getFree(id) {
    return this.free[id];
  }
  getStatic() {
    let result = [];
    for (let staticValueItem of Collections.offers.getStatic()) {
      if (OfferStructure.isLevelEnough(staticValueItem, ProcessManager.user.level) && staticValueItem.pack) {
        if (
          (!staticValueItem.expire || !(GlobalTimer.sTime > staticValueItem.expire)) &&
          (!staticValueItem.start || !(GlobalTimer.sTime < staticValueItem.start))
        ) {
          result.push(staticValueItem);
        }
      }
    }
    return result;
  }
  checkTimers() {
    clearTimeout(this.updateTimer);
    let isChanged = this.isChanged;
    this.isChanged = false;
    let value;
    let offer;
    let infinity = Infinity;
    for (let freeItemKey in this.free) {
      offer = Collections.offers.getById(freeItemKey);
      if (offer && OfferStructure.isLevelEnough(offer, ProcessManager.user.level)) {
        value = this.getFree(freeItemKey) + offer.freeTime - GlobalTimer.sTime;
        if (value < 0) {
          this.isChanged = true;
        } else if (infinity > value) {
          infinity = value;
        }
      }
    }
    if (isChanged != this.isChanged) {
      ProcessManager.user.emit(UserEvent.SHOP_CHANGED);
    }
    if (isFinite(infinity)) {
      this.updateTimer = setTimeout(this.checkTimers.bind(this), infinity);
    }
  }
  getData() {
    return {
      free: this.free,
    };
  }
}
