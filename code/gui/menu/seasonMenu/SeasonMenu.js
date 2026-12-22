import { BaseMenu } from "../BaseMenu.js";
import { Pane, PaneMode } from "../../../com/valsap/ui/pane/Pane.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { AppScene } from "../../../main/scene/AppScene.js";
import { UserEvent } from "../../../collections/user/UserEvent.js";
import { SeasonMenuCell } from "./SeasonMenuCell.js";
import { SeasonMenuBackground } from "./SeasonMenuBackground.js";
import { Button } from "../../../com/valsap/ui/Button.js";
import { UIComEvent } from "../../../com/valsap/ui/UIComEvent.js";
import { SeasonMenuHeader } from "./SeasonMenuHeader.js";
import { SeasonMenuBank } from "./SeasonMenuBank.js";
import { PopupsManager } from "../../popups/PopupsManager.js";
import { MessagePopup } from "../../popups/templates/MessagePopup.js";
import { PopupMode } from "../../popups/PopupMode.js";
import { AppMode } from "../../../main/AppMode.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { SeasonMenuShelter } from "./SeasonMenuShelter.js";
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
export class SeasonMenu extends BaseMenu {
  async init() {
    this.back = new SeasonMenuBackground();
    await this.back.init();
    this.container.addChild(this.back);
    this.pane = new Pane(SeasonMenuCell.SIZES.x, SeasonMenuCell.SIZES.y, 0, 1, 0, PaneMode.H);
    this.container.addChild(this.pane);
    this.header = new SeasonMenuHeader();
    await this.header.init().catch((error) => {
      Logger.warn("Error init season header");
    });
    this.container.addChild(this.header);
    this.shelter = new SeasonMenuShelter();
    this.closeButton = new Button(new Sprite(Texture.fromImage("closeButton.png")));
    this.closeButton.attachSound("snd_clickBase");
    this.container.addChild(this.closeButton.view);
    await this.makeContent().catch((error2) => {
      Logger.warn("Error init season menu:", error2);
    });
    return super.init();
  }
  async makeContent() {
    await this.pane.clearAll();
    this.cells = [];
    let seasonMenuCell;
    let season = ProcessManager.user.season;
    this.id = ProcessManager.user.season.id;
    for (let cell of season.structure.cells) {
      seasonMenuCell = new SeasonMenuCell();
      await seasonMenuCell.init(cell).catch((error) => Logger.warn("Error init cell:", error));
      this.cells.push(seasonMenuCell);
    }
    seasonMenuCell = new SeasonMenuBank();
    this.cells.push(seasonMenuCell);
    await this.pane.add(this.cells);
    this.shelter.x = 800;
    this.pane.container.addChild(this.shelter);
  }
  onBack() {
    ProcessManager.setMode(AppMode.MENU_BATTLE).catch((error) => {
      Logger.warn(error);
    });
  }
  async onComplete() {
    PopupsManager.add(MessagePopup, PopupMode.QUEUE_PUSH, {
      title: Locale.getByKey(LocaleMap.SEASON_COMPLETE_TITLE),
      message: Locale.getByKey(LocaleMap.SEASON_COMPLETE_DESC),
    });
    this.onBack();
  }
  alignCell() {
    let cell;
    let currentCell = ProcessManager.user.season.getCurrentCell();
    if (currentCell) {
      for (let cell2 of this.cells) {
        if (cell2.structure == currentCell) {
          cell = cell2;
          break;
        }
      }
    } else {
      cell = this.cells[this.cells.length - 1];
    }
    this.pane.align(cell).catch((error) => {
      Logger.warn("Error align cell:", error);
    });
  }
  async show(e) {
    if (!this.id || ProcessManager.user.season.id != this.id) {
      await this.makeContent().catch((error) => {
        Logger.warn("Making season content error:", error);
      });
    }
    this.header.activate();
    ProcessManager.user.addListener(UserEvent.SEASON_COMPLETE, this.onComplete, this);
    this.closeButton.addListener(UIComEvent.TAP, this.onBack, this);
    await super.show(e);
    await this.pane.activate().catch((error2) => {
      Logger.warn("Activate pane error:", error2);
    });
    this.shelter.show();
    this.alignCell();
  }
  async hide() {
    this.header.deactivate();
    this.shelter.hide();
    await this.pane.deactivate().catch((error) => {
      Logger.warn("Deactivate pane error:", error);
    });
    ProcessManager.user.removeListener(UserEvent.SEASON_COMPLETE, this.onComplete, this);
    this.closeButton.removeListener(UIComEvent.TAP, this.onBack, this);
    return super.hide();
  }
  async onResize() {
    await this.back.onResize().catch();
    await this.header.onResize().catch();
    await this.pane
      .setSizes(AppScene.fsWidth - SeasonMenu.LEFT_CONTENT_WIDTH, AppScene.fsHeight, SeasonMenu.PAGE_OFFSET, 50)
      .catch((error) => {
        Logger.warn(error);
      });
    this.pane.position.set(SeasonMenu.LEFT_CONTENT_WIDTH - AppScene.centerX, -AppScene.centerY);
    this.closeButton.view.position.set(AppScene.centerX - 100, 100 - AppScene.centerY);
    return super.onResize();
  }
  static LEFT_CONTENT_WIDTH = 550;
  static PAGE_OFFSET = 100;
}
