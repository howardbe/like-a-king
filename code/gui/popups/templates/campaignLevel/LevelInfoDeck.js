import { Pane, PaneMode } from "../../../../com/valsap/ui/pane/Pane.js";
import { TextUtility } from "../../../../collections/assets/TextUtility.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { PaneCell } from "../../../../com/valsap/ui/pane/PaneCell.js";
import { GameCardBase } from "../../../assets/card/GameCardBase.js";
import * as sprintf from "sprintf";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { Collections } from "../../../../collections/Collections.js";
const Container = PIXI.Container;
export class LevelInfoDeck extends Container {
  constructor(e) {
    super();
    let t = TextUtility.make(Locale.getByKey(LocaleMap.CAMPAIGN_MENU_DECK), 32, 3344649);
    t.position.set(30, -30);
    this.addChild(t);
    this.pane = new Pane(LevelInfoDeckCard.WIDTH, LevelInfoDeckCard.HEIGHT, 0, 1, 10, PaneMode.H);
    this.pane.setSizes(e, LevelInfoDeckCard.HEIGHT, 10, 10).catch((error) => Logger.warn("Error resize pane:", error));
    this.addChild(this.pane);
  }
  async init(e) {
    await this.pane.clearAll();
    let levelInfoDeckCard;
    let list = [];
    let list2 = [];
    for (let aiItem of e.ai) {
      list2 = list2.concat(aiItem.deck);
    }
    let card;
    let list3 = [];
    for (let e of list2) {
      card = Collections.cards.getById(e.id, e.lvl);
      if (list3.indexOf(card) == -1) {
        levelInfoDeckCard = new LevelInfoDeckCard();
        await levelInfoDeckCard.init(card);
        list.push(levelInfoDeckCard);
        list3.push(card);
      }
    }
    await this.pane.add(list);
  }
  activate() {
    this.pane.activate().catch((error) => Logger.warn("Error activate pane:", error));
    this.pane.showZeroScroll();
  }
  deactivate() {
    this.pane.deactivate().catch((error) => Logger.warn("Error activate pane:", error));
  }
}
export class LevelInfoDeckCard extends PaneCell {
  constructor() {
    super(1, 1);
  }
  async init(structure) {
    let gameCardBase = new GameCardBase(structure, true);
    gameCardBase.width = LevelInfoDeckCard.WIDTH;
    gameCardBase.scale.y = gameCardBase.scale.x;
    gameCardBase.position.set(-gameCardBase.width / 2, -gameCardBase.height / 2);
    await gameCardBase.showIcon();
    await gameCardBase.createDesc(
      sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_LEVEL), structure.level),
      Fonts.CARD_LEVEL,
    );
    this.addChild(gameCardBase);
  }
  static WIDTH = 170;
  static HEIGHT = 250;
}
