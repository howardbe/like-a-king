import { Popup } from "../../Popup.js";
import { UIComEvent } from "../../../../../../code/com/valsap/ui/UIComEvent.js";
import { Button } from "../../../../com/valsap/ui/Button.js";
import { PopupsManager } from "../../PopupsManager.js";
import { PopupMode } from "../../../../../../code/gui/popups/PopupMode.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { QuestPopupContent } from "./QuestPopupContent.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { LocationMode } from "../../../../collections/world/locations/LocationMode.js";
import { UserEvent } from "../../../../collections/user/UserEvent.js";
import { QuestType } from "../../../../collections/quests/QuestType.js";
import { DeckQuestPopup } from "./DeckQuestPopup.js";
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
const BitmapText = PIXI.extras.BitmapText;
export class QuestPopup extends Popup {
  constructor(container) {
    super(container);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("basePopupBack.png"), 95, 95, 95, 95);
    nineSlicePlane.interactive = true;
    nineSlicePlane.width = QuestPopup.POPUP_WIDTH;
    nineSlicePlane.height = QuestPopup.POPUP_HEIGHT;
    nineSlicePlane.pivot.x = nineSlicePlane.width / 2;
    nineSlicePlane.pivot.y = nineSlicePlane.height / 2;
    nineSlicePlane.cacheAsBitmap = true;
    this.addChild(nineSlicePlane);
    this.titleField = new BitmapText("", Fonts.QUEST_POPUP_TITLE);
    this.titleField.anchor = 0.5;
    this.titleField.y = -QuestPopup.POPUP_HEIGHT / 2 + 60;
    this.addChild(this.titleField);
    this.closeButton = new Button(new Sprite(Texture.fromImage("closeButton.png")));
    this.closeButton.attachSound("snd_clickBase");
    this.closeButton.view.position.set(QuestPopup.POPUP_WIDTH / 2 - 35, -QuestPopup.POPUP_HEIGHT / 2 + 35);
    this.addChild(this.closeButton.view);
    this.content = new QuestPopupContent(
      this.gameCallback.bind(this),
      this.close.bind(this),
      QuestPopupContent.BASE_SKIN,
    );
    this.content.y = QuestPopup.POPUP_HEIGHT / 2 - 380;
    this.addChild(this.content);
  }
  static show(userQuest) {
    if (userQuest.structure.qType == QuestType.DECK) {
      PopupsManager.addPopup(DeckQuestPopup, PopupMode.QUEUE_PUSH, {
        quest: userQuest,
      });
    } else {
      PopupsManager.addPopup(QuestPopup, PopupMode.QUEUE_PUSH, {
        quest: userQuest,
      });
    }
  }
  async init(data) {
    this.userQuest = data.quest;
    this.titleField.text = this.userQuest.structure.desc;
    this.content.init(this.userQuest);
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
    this.content.clear().catch((error) => {
      Logger.warn("Error clear popup content:", error);
    });
    super.closeComplete();
  }
  static POPUP_WIDTH = 1100;
  static POPUP_HEIGHT = 520;
}
