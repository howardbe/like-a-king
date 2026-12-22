import { Pane, PaneMode } from "../../../../com/valsap/ui/pane/Pane.js";
import { Collections } from "../../../../collections/Collections.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { ManagerMenuCardsCell } from "./ManagerMenuCardsCell.js";
import { ManagerMenuOperationsCell } from "./ManagerMenuOperationsCell.js";
import { ManagerMenuShelter } from "../ManagerMenuShelter.js";
import { GlobalScene } from "../../../../main/scene/GlobalScene.js";
import { UIComEvent } from "../../../../../../code/com/valsap/ui/UIComEvent.js";
import { RadioGroup } from "../../../../../../code/com/valsap/ui/RadioGroup.js";
import { RadioButton } from "../../../../../../code/com/valsap/ui/RadioButton.js";
import { CardType } from "../../../../collections/world/cards/CardType.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { TextButton } from "../../../../../../code/com/valsap/ui/TextButton.js";
import { LocationMode } from "../../../../collections/world/locations/LocationMode.js";
import { PopupsManager } from "../../../popups/PopupsManager.js";
import { ConfirmPopup } from "../../../popups/templates/ConfirmPopup.js";
import { PopupMode } from "../../../../../../code/gui/popups/PopupMode.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class ManagerMenuCardsBlock extends Container {
  constructor(selectCallback) {
    super();
    this.selectCallback = selectCallback;
  }
  async init() {
    this.trainingButton = new TextButton(new Sprite(Texture.fromImage("managerMenu_trainingButton.png")));
    this.trainingButton.attachSound("snd_clickBase");
    this.addChild(this.trainingButton.view);
    this.sortButtons = new RadioGroup();
    this.defaultSort = this.createSortButton("managerMenu_sortAll_enable.png", "managerMenu_sortAll_disable.png");
    this.createSortButton("managerMenu_sortMine_enable.png", "managerMenu_sortMine_disable.png", [CardType.MINE]);
    this.createSortButton("managerMenu_sortTower_enable.png", "managerMenu_sortTower_disable.png", [CardType.TOWER]);
    this.createSortButton("managerMenu_sortMelee_enable.png", "managerMenu_sortMelee_disable.png", [CardType.MELEE]);
    this.createSortButton("managerMenu_sortRange_enable.png", "managerMenu_sortRange_disable.png", [CardType.RANGE]);
    this.sortButtons.setCheck(this.defaultSort);
    this.pane = new Pane(
      ManagerMenuCardsCell.SIZES.x,
      ManagerMenuCardsCell.SIZES.y,
      0,
      2,
      ManagerMenuCardsBlock.CELLS_PADDING,
      PaneMode.H,
    );
    this.addChild(this.pane);
    this.active = new ManagerMenuOperationsCell(GlobalScene.frontMenuContainer, this.attachCard.bind(this));
    this.shelter = new ManagerMenuShelter(GlobalScene.frontMenuContainer, this.deactivateCell.bind(this));
  }
  createSortButton(unnamed, unnamed2, unnamed3) {
    let container = new Container();
    container.addChild(new Sprite(Texture.fromImage(unnamed)));
    let container2 = new Container();
    container2.addChild(new Sprite(Texture.fromImage(unnamed2)));
    let radioButton = new RadioButton(container, container2);
    radioButton.attachSound("snd_clickBase");
    if (unnamed3) {
      radioButton.setData(unnamed3);
    } else {
      0;
    }
    this.sortButtons.add(radioButton);
    this.addChild(radioButton.view);
    return radioButton;
  }
  async showRace(activeRace) {
    let race = Collections.races.getById(activeRace);
    await this.pane.clearAll();
    let list = [];
    let card;
    let card2;
    let data = this.sortButtons.active.data;
    for (let card3 of race.cards) {
      card2 = ProcessManager.user.cards.getById(card3);
      card = Collections.cards.getById(card3, card2 ? card2.lvl : 1);
      if (!data || data.indexOf(card.cardType) != -1) {
        list.push(new ManagerMenuCardsCell(card, this.activateCell.bind(this)));
      }
    }
    list.sort(ManagerMenuCardsBlock.sortCards);
    await this.pane.add(list);
    if (ProcessManager.user.isTutorialDone()) {
      this.pane.showZeroScroll();
    }
  }
  attachCard(unnamed) {
    ProcessManager.user.decks.getActiveDeck().activateCard(unnamed);
    this.deactivateCell();
  }
  async sort() {
    await this.deactivate();
    await this.showRace(ProcessManager.user.decks.getActiveRace()).catch(() => {
      Logger.warn("Init cards block error");
    });
    await this.activate();
  }
  static sortCards(item, item2) {
    if (item.structure.unlockLevel > item2.structure.unlockLevel) {
      return 1;
    }
    if (item.structure.unlockLevel < item2.structure.unlockLevel) {
      return -1;
    }
    if (item.structure.cardType.equals(CardType.MINE)) {
      return -1;
    }
    if (item2.structure.cardType.equals(CardType.MINE)) {
      return 1;
    }
    return 0;
  }
  activateCell(item) {
    if (this.isActiveCell) {
      this.deactivateCell();
      return;
    }
    this.isActiveCell = true;
    this.shelter.show().catch();
    this.active.show(item).catch((error) => {
      Logger.warn("Activate cell error:", error);
    });
    this.selectCallback(item.structure.cardType);
  }
  deactivateCell() {
    if (!this.isActiveCell) {
      return;
    }
    this.shelter.hide().catch();
    this.isActiveCell = false;
    this.active.hide().catch((error) => {
      Logger.warn("Hide active error:", error);
    });
    this.selectCallback();
  }
  static onTraining() {
    PopupsManager.addPopup(ConfirmPopup, PopupMode.QUEUE_PUSH, {
      confirmButton: Locale.getByKey(LocaleMap.OK),
      cancelButton: Locale.getByKey(LocaleMap.CANCEL),
      title: Locale.getByKey(LocaleMap.WARNING),
      message: Locale.getByKey(LocaleMap.TRAINING_CONFIRM),
      confirmCallback: () => {
        ProcessManager.instance.prepareGame(LocationMode.TRAINING);
      },
    });
  }
  async activate() {
    await this.pane.activate();
    this.sortButtons.addListener(UIComEvent.CHANGE, this.sort, this);
    this.trainingButton.addListener(UIComEvent.TAP, ManagerMenuCardsBlock.onTraining, this);
  }
  async deactivate() {
    await this.pane.deactivate();
    this.deactivateCell();
    this.sortButtons.removeListener(UIComEvent.CHANGE, this.sort, this);
    this.trainingButton.removeListener(UIComEvent.TAP, ManagerMenuCardsBlock.onTraining, this);
  }
  onResize() {
    this.shelter.onResize();
    const value = 580;
    const value2 = 260;
    this.pane.setSizes(GlobalScene.fsWidth - value, GlobalScene.fsHeight - value2, 20, 50).catch((error) => {
      Logger.warn("Resize cards block error:", error);
    });
    let count = 0;
    for (let currentItem of this.sortButtons.current) {
      currentItem.view.position.set(-60, 240 + count);
      count += 120;
    }
    this.trainingButton.view.position.set(-60, 90);
  }
  getCards() {
    return this.pane.cells;
  }
  static CELLS_PADDING = 20;
}
