import { PaneCell } from "../../../../com/valsap/ui/pane/PaneCell.js";
import { ManagerCardsDeckBack } from "./ManagerCardsDeckBack.js";
import { ManagerCardsTitleSort } from "./ManagerCardsTitleSort.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { TextUtility } from "../../../../collections/assets/TextUtility.js";
import { Button } from "../../../../com/valsap/ui/Button.js";
import { UIComEvent } from "../../../../com/valsap/ui/UIComEvent.js";
import { UserEvent } from "../../../../collections/user/UserEvent.js";
import { Collections } from "../../../../collections/Collections.js";
import * as sprintf from "sprintf";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
const Back = gsap.Back;
export class ManagerCardsTitle extends PaneCell {
  constructor() {
    super(300, 2);
    this.back = new NineSlicePlane(Texture.fromImage("managerMenu_titleBack.png"), 20, 150, 20, 180);
    this.back.height = 920;
    this.back.position.set(-this.back.width / 2, -350);
    this.addChild(this.back);
    this.infoContainer = new Container();
    this.addChild(this.infoContainer);
    this.powerField = TextUtility.make("", 80, 16768574);
    this.powerField.anchor = 0.5;
    this.powerField.y = -170;
    this.infoContainer.addChild(this.powerField);
    let e = TextUtility.make(Locale.getByKey(LocaleMap.DECK_POWER), 30, 7471104);
    e.anchor = 0.5;
    e.y = -110;
    this.infoContainer.addChild(e);
    this.statsField = TextUtility.make("", 30, 16777215);
    this.statsField.anchor = 0.5;
    this.statsField.y = 0;
    this.infoContainer.addChild(this.statsField);
    this.deckBack = new ManagerCardsDeckBack();
    this.deckBack.position.set(160 - ManagerCardsDeckBack.OFFSET, -300 - ManagerCardsDeckBack.OFFSET);
    this.addChild(this.deckBack);
    this.deckButton = new Button(Sprite.fromImage("managerMenu_sortBack.png"));
    this.deckButton.attachSound("snd_clickBase");
    this.deckButton.view.y = 170;
    this.infoContainer.addChild(this.deckButton.view);
    this.deckField = TextUtility.make("1", 60, 16777215);
    this.deckField.anchor = 0.5;
    this.deckField.y = -5;
    this.deckButton.view.addChild(this.deckField);
    e = TextUtility.make(Locale.getByKey(LocaleMap.DECK), 35);
    e.anchor = 0.5;
    e.y = 60;
    this.deckButton.view.addChild(e);
    this.sortButton = new ManagerCardsTitleSort();
    this.sortButton.view.y = 320;
    this.infoContainer.addChild(this.sortButton.view);
  }
  animate() {
    this.back.alpha = 0;
    this.back.height = 300;
    TweenLite.to(this.back, 0.5, {
      height: 900,
      alpha: 1,
      ease: Back.easeOut,
    });
    this.infoContainer.alpha = 0;
    TweenLite.to(this.infoContainer, 0.3, {
      alpha: 1,
      delay: 0.3,
    });
  }
  async show() {
    this.updateDeckId(ProcessManager.user.decks.getActiveId());
    ProcessManager.user.addListener(UserEvent.CHANGE_DECK, this.updateDeckId, this);
    ProcessManager.user.addListener(UserEvent.CHANGE_DECK, this.updateStates, this);
    ProcessManager.user.addListener(UserEvent.CARD_DEACTIVATE, this.updateStates, this);
    ProcessManager.user.addListener(UserEvent.CARD_ACTIVATE, this.updateStates, this);
    ProcessManager.user.addListener(UserEvent.CARD_LEVEL_UP, this.updateStates, this);
    return super.show();
  }
  async hide() {
    ProcessManager.user.removeListener(UserEvent.CHANGE_DECK, this.updateDeckId, this);
    ProcessManager.user.removeListener(UserEvent.CHANGE_DECK, this.updateStates, this);
    ProcessManager.user.removeListener(UserEvent.CARD_DEACTIVATE, this.updateStates, this);
    ProcessManager.user.removeListener(UserEvent.CARD_ACTIVATE, this.updateStates, this);
    ProcessManager.user.removeListener(UserEvent.CARD_LEVEL_UP, this.updateStates, this);
    return super.hide();
  }
  changeDeck() {
    let activeId = ProcessManager.user.decks.getActiveId();
    ProcessManager.user.decks.setActiveDeck(activeId == "1" ? "2" : "1");
  }
  updateDeckId(activeId) {
    this.deckField.text = activeId;
    this.updateStates();
  }
  updateStates() {
    let card;
    let activeDeck = ProcessManager.user.decks.getActiveDeck();
    let i = 0;
    for (let deckItemKey in activeDeck.deck) {
      card = ProcessManager.user.cards.getById(activeDeck.deck[deckItemKey]);
      i += card.structure.power;
    }
    this.powerField.text = i + "";
    let count = 0;
    let count2 = 0;
    for (let deckItem of Collections.cards.getDeck()) {
      if (ProcessManager.user.cards.getById(deckItem)) {
        count++;
      }
      count2++;
    }
    this.statsField.text = sprintf.sprintf(
      Locale.getByKey(LocaleMap.MANAGER_MENU_STATES),
      ProcessManager.user.states.getPercent() + "%",
      ProcessManager.user.states.winsRow,
      ProcessManager.user.states.total,
      count + "/" + count2,
    );
  }
  async activate() {
    super.activate();
    this.sortButton.show();
    this.deckButton.enabled = true;
    this.deckButton.addListener(UIComEvent.TAP, this.changeDeck, this);
  }
  async deactivate() {
    super.deactivate();
    this.sortButton.hide();
    this.deckButton.enabled = false;
    this.deckButton.removeListener(UIComEvent.TAP, this.changeDeck, this);
  }
}
