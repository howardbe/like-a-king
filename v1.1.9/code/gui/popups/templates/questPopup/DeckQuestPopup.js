import { Popup } from "../../Popup.js";
import { UIComEvent } from "../../../../../../code/com/valsap/ui/UIComEvent.js";
import { Button } from "../../../../com/valsap/ui/Button.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { QuestPopupContent } from "./QuestPopupContent.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { LocationMode } from "../../../../collections/world/locations/LocationMode.js";
import { UserEvent } from "../../../../collections/user/UserEvent.js";
import { CardBase } from "../../../assets/card/CardBase.js";
import { Collections } from "../../../../collections/Collections.js";
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
const BitmapText = PIXI.extras.BitmapText;
export class DeckQuestPopup extends Popup {
  constructor(container) {
    super(container);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("questPopupColorBack.png"), 95, 95, 95, 95);
    nineSlicePlane.interactive = true;
    nineSlicePlane.width = DeckQuestPopup.POPUP_WIDTH;
    nineSlicePlane.height = DeckQuestPopup.POPUP_HEIGHT;
    nineSlicePlane.pivot.x = nineSlicePlane.width / 2;
    nineSlicePlane.pivot.y = nineSlicePlane.height / 2;
    nineSlicePlane.cacheAsBitmap = true;
    this.addChild(nineSlicePlane);
    this.titleField = new BitmapText("", Fonts.QUEST_POPUP_WHITE_TITLE);
    this.titleField.anchor = 0.5;
    this.titleField.y = -DeckQuestPopup.POPUP_HEIGHT / 2 + 60;
    this.addChild(this.titleField);
    this.closeButton = new Button(new Sprite(Texture.fromImage("closeButton.png")));
    this.closeButton.attachSound("snd_clickBase");
    this.closeButton.view.position.set(DeckQuestPopup.POPUP_WIDTH / 2 - 35, -DeckQuestPopup.POPUP_HEIGHT / 2 + 35);
    this.addChild(this.closeButton.view);
    this.content = new QuestPopupContent(
      this.gameCallback.bind(this),
      this.close.bind(this),
      QuestPopupContent.COLOR_SKIN,
    );
    this.content.y = DeckQuestPopup.POPUP_HEIGHT / 2 - 380;
    this.addChild(this.content);
  }
  async init(data) {
    this.userQuest = data.quest;
    this.titleField.text = this.userQuest.structure.desc;
    this.content.init(this.userQuest);
    this.cards = [];
    let cardBase;
    let race;
    let card;
    let activeDeck = ProcessManager.user.decks.getActiveDeck();
    let count = 0;
    const value = 250;
    let value2 = (this.userQuest.structure.cards.length / 2) * value - value / 2;
    for (let card2 of this.userQuest.structure.cards) {
      card = Collections.cards.getById(card2);
      race = Collections.races.getById(card.race);
      cardBase = new CardBase(race.cardFront[card.cardType.key]);
      cardBase.pivot.set(cardBase.width / 2, cardBase.height / 2);
      await cardBase.createIcon(card.icon).catch((error) => {
        Logger.warn(error);
      });
      await cardBase.createTypeIcon(card.cardType.managerIcon).catch((error2) => {
        Logger.warn(error2);
      });
      await cardBase.createName(Fonts.CARD_NAME, CardBase.NAME_BACK[card.cardType.key]).catch((error3) => {
        Logger.warn(error3);
      });
      await cardBase.setName(card.name).catch((error4) => {
        Logger.warn(error4);
      });
      await cardBase.setIsActive(activeDeck.isActive(card), false).catch((error5) => {
        Logger.warn(error5);
      });
      this.addChild(cardBase);
      this.cards.push(cardBase);
      cardBase.position.set(count * value - value2, -170);
      count++;
    }
    return super.init(data);
  }
  gameCallback() {
    ProcessManager.instance.prepareGame(LocationMode.P2P);
  }
  async open() {
    this.content.activate();
    ProcessManager.user.addListener(UserEvent.REMOVE_QUEST, this.onCompleteQuest, this);
    return super.open();
  }
  onCompleteQuest(unnamed) {
    if (unnamed.id == this.userQuest.id) {
      this.close().catch();
    }
  }
  async openComplete() {
    await super.openComplete();
    this.closeButton.addListener(UIComEvent.TAP, this.close, this);
  }
  async close() {
    await super.close();
    this.content.deactivate();
    this.closeButton.removeListener(UIComEvent.TAP, this.close, this);
    ProcessManager.user.removeListener(UserEvent.REMOVE_QUEST, this.onCompleteQuest, this);
  }
  closeComplete() {
    for (let card of this.cards) {
      this.removeChild(card);
    }
    this.cards = [];
    this.content.clear().catch((error) => {
      Logger.warn("Error clear popup content:", error);
    });
    super.closeComplete();
  }
  static POPUP_WIDTH = 1100;
  static POPUP_HEIGHT = 854;
}
