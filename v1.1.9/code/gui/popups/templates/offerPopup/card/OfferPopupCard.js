import { OfferPopupContent } from "../OfferPopupContent.js";
import { CardBase } from "../../../../assets/card/CardBase.js";
import { CardStructure } from "../../../../../collections/world/cards/CardStructure.js";
import { Collections } from "../../../../../collections/Collections.js";
import { Fonts } from "../../../../../collections/fonts/Fonts.js";
import { ProcessManager } from "../../../../../main/ProcessManager.js";
import { CardExpComp } from "../../../../assets/card/CardExpComp.js";
import { MathUtils } from "../../../../../com/valsap/utils/MathUtils.js";
import { StaticStore } from "../../../../../com/valsap/net/sources/StaticStore.js";
import { GameConfig } from "../../../../../game/GameConfig.js";
import { CardType } from "../../../../../collections/world/cards/CardType.js";
import { Locale } from "../../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../../collections/locale/LocaleMap.js";
import { Logger } from "../../../../../com/valsap/utils/Logger.js";
const Spine = PIXI.spine.Spine;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
export class OfferPopupCard extends OfferPopupContent {
  async init(item) {
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("offerPopup_cardBack.png"), 39, 39, 39, 39);
    nineSlicePlane.width = 1060;
    nineSlicePlane.height = 350;
    nineSlicePlane.pivot.set(nineSlicePlane.width / 2, nineSlicePlane.height / 2 - 10);
    this.addChild(nineSlicePlane);
    let structure = item.structure;
    let id = item.data.card ? item.data.card : structure.loot.card.id;
    let count = item.data.count ? item.data.count : structure.loot.card.count;
    let card = ProcessManager.user.cards.getById(id);
    let card2 = Collections.cards.getById(id, card ? card.lvl : 1);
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
    cardExpComp.setExp((card ? card.exp : 0) + count, card2.exp).catch((error3) => {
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
    cardBase.position.set(-610, -180);
    await cardBase.createCount(Fonts.UP_CARD_COUNT).catch((error6) => {
      Logger.warn(error6);
    });
    cardBase.setCount("x" + count);
    this.addChild(cardBase);
    let bitmapText;
    let bitmapText2;
    let unnamed;
    if (card2.unit) {
      let card3 = Collections.cards.getById(card2.unit, card ? card.lvl : 1);
      this.unit = new Spine(StaticStore.getResource(card3.skin).spineData);
      this.unit.scale.set(-1.5, 1.5);
      this.unit.position.set(-150, 30);
      this.unit.skeleton.setSkinByName(GameConfig.COLORS["0"]);
      this.unit.state.setAnimation(0, card3.moveState[0].skn, true);
      this.addChild(this.unit);
      if (card3.special) {
        unnamed = CardStructure.showSpecials(card3);
      }
      bitmapText = new BitmapText("", Fonts.OFFER_POPUP_CARD_PARAM);
      bitmapText.position.set(50, -150);
      this.addChild(bitmapText);
      bitmapText.text =
        Locale.getByKey(LocaleMap.CARD_PARAM_HP) +
        "\n" +
        Locale.getByKey(LocaleMap.CARD_PARAM_DAMAGE_TO_UNITS) +
        "\n" +
        Locale.getByKey(LocaleMap.CARD_PARAM_DAMAGE_TO_BUILDINGS) +
        "\n" +
        Locale.getByKey(LocaleMap.CARD_PARAM_RESPAWN);
      bitmapText2 = new BitmapText("", Fonts.OFFER_POPUP_CARD_PARAM_VAL);
      bitmapText2.position.set(380, -150);
      this.addChild(bitmapText2);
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
      if (card2.cardType.equals(CardType.TOWER)) {
        bitmapText = new BitmapText("", Fonts.OFFER_POPUP_CARD_PARAM);
        bitmapText.position.set(-230, -150);
        this.addChild(bitmapText);
        bitmapText.text = Locale.getByKey(LocaleMap.CARD_PARAM_HP) + "\n" + Locale.getByKey(LocaleMap.CARD_PARAM_RANGE);
        bitmapText2 = new BitmapText("", Fonts.OFFER_POPUP_CARD_PARAM_VAL);
        bitmapText2.position.set(20, -150);
        this.addChild(bitmapText2);
        bitmapText2.text = card2.hp + "\n" + card2.attackRange;
        bitmapText = new BitmapText("", Fonts.OFFER_POPUP_CARD_PARAM);
        bitmapText.position.set(130, -150);
        this.addChild(bitmapText);
        bitmapText.text =
          Locale.getByKey(LocaleMap.CARD_PARAM_DAMAGE_TO_UNITS) +
          "\n" +
          Locale.getByKey(LocaleMap.CARD_PARAM_DAMAGE_TO_BUILDINGS);
        bitmapText2 = new BitmapText("", Fonts.OFFER_POPUP_CARD_PARAM_VAL);
        bitmapText2.position.set(380, -150);
        this.addChild(bitmapText2);
        bitmapText2.text =
          card2.damageToUnits[0] +
          "-" +
          card2.damageToUnits[1] +
          "\n" +
          card2.damageToBuildings[0] +
          "-" +
          card2.damageToBuildings[1];
      } else if (card2.cardType.equals(CardType.MINE)) {
        bitmapText = new BitmapText("", Fonts.OFFER_POPUP_CARD_PARAM);
        bitmapText.position.set(-100, -150);
        this.addChild(bitmapText);
        bitmapText.text =
          Locale.getByKey(LocaleMap.CARD_PARAM_HP) +
          "\n" +
          Locale.getByKey(LocaleMap.CARD_PARAM_MINE) +
          "\n" +
          Locale.getByKey(LocaleMap.CARD_PARAM_PRICE);
        bitmapText2 = new BitmapText("", Fonts.OFFER_POPUP_CARD_PARAM_VAL);
        bitmapText2.position.set(300, -150);
        this.addChild(bitmapText2);
        bitmapText2.text = card2.hp + "\n" + card2.mineCoins / (card2.mineTime / 1000) + "\n" + card2.buildPrice;
      }
      if (card2.special) {
        unnamed = CardStructure.showSpecials(card2);
      }
    }
    let bitmapText3;
    if (!unnamed) {
      bitmapText3 = new BitmapText(card2.description, Fonts.OFFER_POPUP_CARD_DESC);
    } else {
      bitmapText3 = new BitmapText(unnamed, Fonts.OFFER_POPUP_CARD_SPECIAL);
    }
    bitmapText3.maxWidth = 730;
    bitmapText3.anchor = 0.5;
    bitmapText3.position.set(130, 110);
    this.addChild(bitmapText3);
  }
  activate() {
    if (this.unit) {
      this.unit.autoUpdate = true;
    }
    super.activate();
  }
  deactivate() {
    if (this.unit) {
      this.unit.autoUpdate = false;
    }
    super.deactivate();
  }
}
