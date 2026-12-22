import { Button } from "../../../../com/valsap/ui/Button.js";
import { PaneCell } from "../../../../com/valsap/ui/pane/PaneCell.js";
import { UIComEvent } from "../../../../com/valsap/ui/UIComEvent.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { Collections } from "../../../../collections/Collections.js";
import { UserEvent } from "../../../../collections/user/UserEvent.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { GameCardBase } from "../../../assets/card/GameCardBase.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import * as sprintf from "sprintf";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { PopupTextAnimated } from "../../../assets/PopupTextAnimated.js";
const Point = PIXI.Point;
const Container = PIXI.Container;
const TweenLite = gsap.TweenLite;
const Bounce = gsap.Bounce;
export class ManagerCardsCell extends PaneCell {
  constructor(structure, callback) {
    super(ManagerCardsCell.SIZES.x, 1);
    this.structure = structure;
    this.callback = callback;
    this.make().catch((error) => {
      Logger.warn("Manager card init error:", error);
    });
  }
  async make(isActive = false) {
    this.userCard = ProcessManager.user.cards.getById(this.structure.id);
    this.isAvailable = this.userCard && this.structure.unlockLevel <= ProcessManager.user.level;
    this.card = new GameCardBase(this.structure, false);
    this.card.scale.set(ManagerCardsCell.CARD_SCALE);
    let container = new Container();
    container.addChild(this.card);
    this.button = new Button(container);
    this.button.view.y += ManagerCardsCell.CARD_SHIFT;
    this.addChild(this.button.view);
    await this.card.showName();
    await this.card.showIcon();
    await this.card.showIsNew();
    if (this.isAvailable) {
      await this.card.showExp();
      await this.card.showType();
    } else {
      await this.card.showFindMe(
        this.structure.unlockLevel > ProcessManager.user.level ? this.structure.unlockLevel : 0,
        this.userCard ? Fonts.CARD_FIND_ME_WHITE : Fonts.CARD_FIND_ME,
      );
    }
    if (isActive) {
      await this.activate();
    }
    this.addListeners();
  }
  animateAddingToDeck() {
    this.card.y = -50;
    this.card.x = -20;
    TweenLite.to(this.card, 0.5, {
      delay: 0.2,
      x: 0,
      y: 0,
      ease: Bounce.easeOut,
    });
    this.card.scale.set(1.3);
    TweenLite.to(this.card.scale, 0.5, {
      delay: 0.2,
      x: ManagerCardsCell.CARD_SCALE,
      y: ManagerCardsCell.CARD_SCALE,
      ease: Bounce.easeOut,
    });
  }
  expChange(e) {
    if (this.structure.id == e.id) {
      this.card.actualize().catch((error) => {
        Logger.warn("Error exp change by card:", this.structure.id);
      });
      this.structure = Collections.cards.getById(e.id, e.lvl);
    }
  }
  removeIsNewIcon(e) {
    if (this.structure.id == e.id) {
      this.card.removeIsNewAsset().catch((error) => {
        Logger.warn(error);
      });
    }
  }
  async onChanged(e) {
    if (this.structure.id == e.id || (this.userCard && this.userCard.id == e.id)) {
      let isActive = this.isActive;
      await this.clearCurrent();
      this.make(isActive).catch((error) => {
        Logger.warn("Re init manager card error:", error);
      });
    }
  }
  async onAddedToDeck(e) {
    if (this.structure.id == e.id) {
      await this.onChanged(e);
    }
  }
  async onUserLevelUp() {
    if (!this.isAvailable) {
      await this.clearCurrent();
      this.make().catch((error) => {
        Logger.warn("Re init manager card in user level up error:", error);
      });
    }
  }
  showCardInfo() {
    if (!this.userCard && ProcessManager.user.level < this.structure.unlockLevel) {
      PopupTextAnimated.make(
        sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_LEVEL_CLOSED), this.structure.unlockLevel),
        Fonts.BASE_POP,
        this,
      );
    } else {
      this.callback(this);
    }
  }
  async activate() {
    if (!this.isActive) {
      await super.activate();
      this.isActive = true;
      this.button.addListener(UIComEvent.TAP, this.showCardInfo, this);
    }
  }
  async deactivate() {
    if (this.isActive) {
      await super.deactivate();
      this.isActive = false;
      this.button.removeListener(UIComEvent.TAP, this.showCardInfo, this);
    }
  }
  addListeners() {
    if (this.userCard) {
      if (!this.isAvailable) {
        ProcessManager.user.addListener(UserEvent.LEVEL, this.onUserLevelUp, this);
      }
      if (this.userCard.isNew) {
        ProcessManager.user.addListener(UserEvent.NEW_REMOVE, this.removeIsNewIcon, this);
      }
      if (ProcessManager.user.decks.getActiveDeck().isActive(this.structure)) {
        ProcessManager.user.addListener(UserEvent.CARD_DEACTIVATE, this.onChanged, this);
      } else {
        ProcessManager.user.addListener(UserEvent.CARD_ACTIVATE, this.onAddedToDeck, this);
      }
      ProcessManager.user.addListener(UserEvent.CARD_EXP_CHANGE, this.expChange, this);
    } else {
      ProcessManager.user.addListener(UserEvent.NEW_CARD, this.onChanged, this);
      ProcessManager.user.addListener(UserEvent.LEVEL, this.onUserLevelUp, this);
    }
  }
  removeListeners() {
    ProcessManager.user.removeListener(UserEvent.NEW_REMOVE, this.removeIsNewIcon, this);
    ProcessManager.user.removeListener(UserEvent.NEW_CARD, this.onChanged, this);
    ProcessManager.user.removeListener(UserEvent.CARD_ACTIVATE, this.onAddedToDeck, this);
    ProcessManager.user.removeListener(UserEvent.CARD_DEACTIVATE, this.onChanged, this);
    ProcessManager.user.removeListener(UserEvent.CARD_EXP_CHANGE, this.expChange, this);
    ProcessManager.user.removeListener(UserEvent.LEVEL, this.onUserLevelUp, this);
  }
  async clearCurrent() {
    await this.deactivate();
    this.removeChildren();
    this.removeListeners();
    await this.card.destroy().catch((error) => {
      Logger.warn(error);
    });
    delete this.card;
    this.button.destroy();
    delete this.button;
  }
  static CARD_SHIFT = 50;
  static CARD_SCALE = 1.14;
  static SIZES = new Point(250, 340);
}
