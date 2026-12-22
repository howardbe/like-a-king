import { ShopMenuSpecialContent } from "./ShopMenuSpecialContent.js";
import { ProcessManager } from "../../../../../main/ProcessManager.js";
import { CardStructure } from "../../../../../collections/world/cards/CardStructure.js";
import { Collections } from "../../../../../collections/Collections.js";
import { CardBase } from "../../../../assets/card/CardBase.js";
import { Fonts } from "../../../../../collections/fonts/Fonts.js";
import { CardExpComp } from "../../../../assets/card/CardExpComp.js";
import { MathUtils } from "../../../../../com/valsap/utils/MathUtils.js";
import { StaticStore } from "../../../../../com/valsap/net/sources/StaticStore.js";
import { GameConfig } from "../../../../../game/GameConfig.js";
import { Locale } from "../../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../../collections/locale/LocaleMap.js";
import { CardType } from "../../../../../collections/world/cards/CardType.js";
import { Logger } from "../../../../../com/valsap/utils/Logger.js";
const BitmapText = PIXI.extras.BitmapText;
const Spine = PIXI.spine.Spine;
export class ShopMenuSpecialCard extends ShopMenuSpecialContent {
  constructor(structure, structure2) {
    super(structure2);
    this.init(structure, structure2).catch((error) => {
      Logger.warn("Init shop menu special card error:", error);
    });
  }
  async init(structure, structure2) {
    let card = ProcessManager.user.cards.getById(structure.loot.card.id);
    let card2 = Collections.cards.getById(structure.loot.card.id, card ? card.lvl : 1);
    let race = Collections.races.getById(card2.race);
    let cardBase = new CardBase(race.cardFront[card2.cardType.key]);
    await cardBase.createIcon(card2.icon);
    await cardBase.createName(Fonts.CARD_NAME, CardBase.NAME_BACK[card2.cardType.key]);
    cardBase.setName(card2.name).catch((error) => {
      Logger.warn(error);
    });
    cardBase.createTypeIcon(card2.cardType.managerIcon).catch((error2) => {
      Logger.warn(error2);
    });
    let cardExpComp = new CardExpComp();
    await cardExpComp.createShortLevel(card2);
    cardExpComp.setExp((card ? card.exp : 0) + structure.loot.card.count, card2.exp).catch((error3) => {
      Logger.warn(error3);
    });
    cardExpComp.setLevel(card2.level).catch((error4) => {
      Logger.warn(error4);
    });
    cardBase.addExternalComp(cardExpComp).catch((error5) => {
      Logger.warn(error5);
    });
    cardBase.scale.set(1.4);
    cardBase.rotation = MathUtils.toRadian(-5);
    cardBase.position.set(0, 20);
    await cardBase.createCount(Fonts.UP_CARD_COUNT).catch((error6) => {
      Logger.warn(error6);
    });
    cardBase.setCount("x" + structure.loot.card.count);
    structure2.addChild(cardBase);
    let bitmapText;
    let bitmapText2;
    let unnamed;
    if (card2.unit) {
      let card3 = Collections.cards.getById(card2.unit, card ? card.lvl : 1);
      this.unit = new Spine(StaticStore.getResource(card3.skin).spineData);
      this.unit.scale.set(-1.2, 1.2);
      this.unit.position.set(420, 220);
      this.unit.skeleton.setSkinByName(GameConfig.COLORS["0"]);
      this.unit.state.setAnimation(0, card3.moveState[0].skn, true);
      structure2.addChild(this.unit);
      if (card3.special) {
        unnamed = CardStructure.showSpecials(card3);
      }
      bitmapText = new BitmapText("", Fonts.OFFER_POPUP_CARD_PARAM);
      bitmapText.position.set(380, 230);
      structure2.addChild(bitmapText);
      bitmapText.text =
        Locale.getByKey(LocaleMap.CARD_PARAM_HP) +
        "\n" +
        Locale.getByKey(LocaleMap.CARD_PARAM_DAMAGE_TO_UNITS) +
        "\n" +
        Locale.getByKey(LocaleMap.CARD_PARAM_DAMAGE_TO_BUILDINGS) +
        "\n" +
        Locale.getByKey(LocaleMap.CARD_PARAM_RESPAWN);
      bitmapText2 = new BitmapText("", Fonts.OFFER_POPUP_CARD_PARAM_VAL);
      bitmapText2.position.set(675, 230);
      structure2.addChild(bitmapText2);
      bitmapText2.text =
        card3.hp +
        "\n" +
        card3.damageToUnits[0] +
        "-" +
        card3.damageToUnits[1] +
        "\n" +
        card3.damageToBuildings[0] +
        "-" +
        card3.damageToBuildings[1] +
        "\n" +
        Locale.getTimeStr((card2.timeToRespawn[0] + (card2.timeToRespawn[0] - card2.timeToRespawn[0]) / 2) / 1000);
    } else {
      let bitmapText4 = new BitmapText(structure.name, Fonts.OFFER_SHOP_NAME);
      bitmapText4.anchor = 0.5;
      bitmapText4.position.set(550, 180);
      const value = 390;
      if (bitmapText4.width > value) {
        bitmapText4.width = value;
        bitmapText4.scale.y = bitmapText4.scale.x;
      }
      structure2.addChild(bitmapText4);
      if (card2.cardType.equals(CardType.TOWER)) {
        bitmapText = new BitmapText("", Fonts.OFFER_POPUP_CARD_PARAM);
        bitmapText.position.set(380, 230);
        structure2.addChild(bitmapText);
        bitmapText.text =
          Locale.getByKey(LocaleMap.CARD_PARAM_HP) +
          "\n" +
          Locale.getByKey(LocaleMap.CARD_PARAM_RANGE) +
          "\n" +
          Locale.getByKey(LocaleMap.CARD_PARAM_DAMAGE_TO_UNITS) +
          "\n" +
          Locale.getByKey(LocaleMap.CARD_PARAM_DAMAGE_TO_BUILDINGS);
        bitmapText2 = new BitmapText("", Fonts.OFFER_POPUP_CARD_PARAM_VAL);
        bitmapText2.position.set(675, 230);
        structure2.addChild(bitmapText2);
        bitmapText2.text =
          card2.hp +
          "\n" +
          card2.attackRange +
          "\n" +
          card2.damageToUnits[0] +
          "-" +
          card2.damageToUnits[1] +
          "\n" +
          card2.damageToBuildings[0] +
          "-" +
          card2.damageToBuildings[1];
      } else if (card2.cardType.equals(CardType.MINE)) {
        bitmapText = new BitmapText("", Fonts.OFFER_POPUP_CARD_PARAM);
        bitmapText.position.set(380, 230);
        structure2.addChild(bitmapText);
        bitmapText.text =
          Locale.getByKey(LocaleMap.CARD_PARAM_HP) +
          "\n" +
          Locale.getByKey(LocaleMap.CARD_PARAM_MINE) +
          "\n" +
          Locale.getByKey(LocaleMap.CARD_PARAM_PRICE);
        bitmapText2 = new BitmapText("", Fonts.OFFER_POPUP_CARD_PARAM_VAL);
        bitmapText2.position.set(675, 230);
        structure2.addChild(bitmapText2);
        bitmapText2.text = card2.hp + "\n" + card2.mineCoins / (card2.mineTime / 1000) + "\n" + card2.buildPrice;
      }
      if (card2.special) {
        unnamed = CardStructure.showSpecials(card2);
      }
    }
    let bitmapText3;
    if (!unnamed) {
      bitmapText3 = new BitmapText(card2.description, Fonts.OFFER_SHOP_CARD_DESC);
    } else {
      bitmapText3 = new BitmapText(unnamed, Fonts.OFFER_SHOP_CARD_SPECIAL);
    }
    bitmapText3.maxWidth = 730;
    bitmapText3.anchor = 0.5;
    bitmapText3.position.set(400, 500);
    structure2.addChild(bitmapText3);
  }
}
