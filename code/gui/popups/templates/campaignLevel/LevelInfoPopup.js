import { Popup } from "../../Popup.js";
import { PopupTitle } from "../../PopupTitle.js";
import { Button } from "../../../../com/valsap/ui/Button.js";
import { UIComEvent } from "../../../../com/valsap/ui/UIComEvent.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import * as sprintf from "sprintf";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { TextButton } from "../../../../com/valsap/ui/TextButton.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { LevelInfoLoot } from "./LevelInfoLoot.js";
import { LevelInfoDeck } from "./LevelInfoDeck.js";
import { LevelInfoCharacter } from "./LevelInfoCharacter.js";
import { AppScene } from "../../../../main/scene/AppScene.js";
import { LocationMode } from "../../../../collections/world/locations/LocationMode.js";
import { PopupMode } from "../../PopupMode.js";
import { PopupsManager } from "../../PopupsManager.js";
import { ConfirmPopup } from "../ConfirmPopup.js";
import { FullThroneDescriptionPopup } from "../FullThroneDescriptionPopup.js";
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Container = PIXI.Container;
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
export class LevelInfoPopup extends Popup {
  constructor(container2) {
    super(container2);
    let container = new Container();
    this.addChild(container);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("basePopupBack.png"), 95, 95, 95, 95);
    nineSlicePlane.interactive = true;
    nineSlicePlane.width = LevelInfoPopup.POPUP_WIDTH;
    nineSlicePlane.height = LevelInfoPopup.POPUP_HEIGHT;
    nineSlicePlane.pivot.x = nineSlicePlane.width / 2;
    nineSlicePlane.pivot.y = nineSlicePlane.height / 2;
    container.addChild(nineSlicePlane);
    this.header = new PopupTitle(nineSlicePlane.width + 10);
    this.header.setTitle("");
    this.header.position.set(0, -nineSlicePlane.height / 2 + 30);
    this.addChild(this.header);
    this.lootsPane = new LevelInfoLoot();
    this.lootsPane.y = -220;
    this.addChild(this.lootsPane);
    this.cardsPane = new LevelInfoDeck(LevelInfoPopup.POPUP_WIDTH - 60);
    this.cardsPane.position.set(-LevelInfoPopup.POPUP_WIDTH / 2 + 30, -10);
    this.addChild(this.cardsPane);
    let nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("greenButton.png"), 50, 50, 50, 50);
    nineSlicePlane2.width = 300;
    this.startButton = new TextButton(nineSlicePlane2);
    this.startButton.label = Locale.getByKey(LocaleMap.TO_BATTLE);
    this.startButton.attachSound("snd_clickBase");
    this.startButton.view.y = 350;
    this.addChild(this.startButton.view);
    this.closeButton = new Button(new Sprite(Texture.fromImage("closeButton.png")));
    this.closeButton.attachSound("snd_clickBase");
    this.closeButton.view.position.set(
      nineSlicePlane.width / 2 - this.closeButton.view.width / 2 - 10,
      this.header.y - 4,
    );
    this.addChild(this.closeButton.view);
    this.character = new LevelInfoCharacter(AppScene.popupsContainer);
  }
  async init(data) {
    await super.init(data);
    this.level = data.level;
    ProcessManager.user.campaigns.getById(this.level.campaign).getLevelState(this.level.id);
    this.header.setTitle(sprintf.sprintf(Locale.getByKey(LocaleMap.CAMPAIGN_LEVEL), this.level.id));
    await this.cardsPane.init(this.level).catch((error) => Logger.warn("Error init cards pane:", error));
    await this.lootsPane.init(this.level).catch((error2) => Logger.warn("Error init loots pane:", error2));
  }
  async onStart() {
    await this.close();
    if (ProcessManager.user.loots.isFull()) {
      if (ProcessManager.user.campaigns.getById(this.level.campaign).isLevelDone(this.level.id)) {
        let level = ProcessManager.user.campaigns.getById(this.level.campaign).getLevel(this.level.id);
        if (level && this.level.loot.length <= level.loot.length) {
          ProcessManager.instance
            .prepareScenary(this.level, LocationMode.CAMPAIGN)
            .catch((error) => Logger.warn("Error start scenary game:", error));
        } else {
          PopupsManager.add(ConfirmPopup, PopupMode.QUEUE_PUSH, {
            title: Locale.getByKey(LocaleMap.WARNING),
            message: Locale.getByKey(LocaleMap.FULL_OF_LOOTS_DESC),
            cancelButton: Locale.getByKey(LocaleMap.CANCEL),
            confirmButton: Locale.getByKey(LocaleMap.TO_BATTLE),
            confirmCallback: () => {
              ProcessManager.instance
                .prepareScenary(this.level, LocationMode.CAMPAIGN)
                .catch((error2) => Logger.warn("Error start scenary game:", error2));
            },
          });
        }
      } else {
        PopupsManager.add(FullThroneDescriptionPopup, PopupMode.POPUP, {
          onConfirm: () => {
            ProcessManager.instance
              .prepareScenary(this.level, LocationMode.CAMPAIGN)
              .catch((error3) => Logger.warn("Error start scenary game:", error3));
          },
        });
      }
    } else {
      ProcessManager.instance
        .prepareScenary(this.level, LocationMode.CAMPAIGN)
        .catch((error4) => Logger.warn("Error start scenary game:", error4));
    }
  }
  async open() {
    this.cardsPane.activate();
    this.lootsPane.activate();
    await super.open();
    this.character.show("campaign_char_ula.png");
  }
  async openComplete() {
    this.closeButton.addListener(UIComEvent.TAP, this.close, this);
    this.startButton.addListener(UIComEvent.TAP, this.onStart, this);
    await super.openComplete();
  }
  async close() {
    this.startButton.removeListener(UIComEvent.TAP, this.onStart, this);
    this.closeButton.removeListener(UIComEvent.TAP, this.close, this);
    this.cardsPane.deactivate();
    this.lootsPane.deactivate();
    this.character.hide();
    await super.close();
  }
  onResize() {
    super.onResize();
    this.character.onResize();
  }
  static POPUP_WIDTH = 800;
  static POPUP_HEIGHT = 900;
}
