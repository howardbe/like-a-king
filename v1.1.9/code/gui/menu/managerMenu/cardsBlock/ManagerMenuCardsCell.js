import { Button } from "../../../../com/valsap/ui/Button.js";
import { PaneCell } from "../../../../com/valsap/ui/pane/PaneCell.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { UIComEvent } from "../../../../../../code/com/valsap/ui/UIComEvent.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { CardBase } from "../../../assets/card/CardBase.js";
import { CardExpComp } from "../../../assets/card/CardExpComp.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { Collections } from "../../../../collections/Collections.js";
import { UserEvent } from "../../../../collections/user/UserEvent.js";
import * as sprintf from "sprintf";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
const Point = PIXI.Point;
const Container = PIXI.Container;
export class ManagerMenuCardsCell extends PaneCell {
  constructor(structure, callback) {
    super(1, 1);
    this.structure = structure;
    this.callback = callback;
    this.init().catch((error) => {
      Logger.warn("Manager card init error:", error);
    });
  }
  async init(isActive = false) {
    this.userCardInfo = ProcessManager.user.cards.getById(this.structure.id);
    this.isAvailable = this.userCardInfo && this.structure.unlockLevel <= ProcessManager.user.level;
    let container = new Container();
    if (!this.userCardInfo && this.structure.unlockLevel > ProcessManager.user.level) {
      this.card = new CardBase("closedCardBack.png");
      this.card.width = ManagerMenuCardsCell.SIZES.x;
      this.card.scale.y = this.card.scale.x;
      this.card.createIcon(this.structure.icon, 0, 0.8, 0.4).catch((error) => {
        Logger.warn(error);
      });
      this.card
        .createDesc(
          sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_LEVEL_CLOSED), this.structure.unlockLevel),
          Fonts.CARD_CLOSED,
        )
        .catch((error2) => {
          Logger.warn(error2);
        });
      container.addChild(this.card);
      this.button = new Button(container);
      this.button.enabled = false;
    } else {
      let closedBack;
      if (!this.isAvailable || !this.userCardInfo) {
        closedBack = this.structure.cardType.closedBack;
      } else {
        let race = Collections.races.getById(this.structure.race);
        closedBack = race.cardFront[this.structure.cardType.key];
      }
      this.card = new CardBase(closedBack);
      this.card.width = ManagerMenuCardsCell.SIZES.x;
      this.card.scale.y = this.card.scale.x;
      container.addChild(this.card);
      this.button = new Button(container);
      this.card.createIcon(this.structure.icon).catch((error3) => {
        Logger.warn(error3);
      });
      await this.card.createName(Fonts.CARD_NAME, CardBase.NAME_BACK[this.structure.cardType.key]).catch((error4) => {
        Logger.warn(error4);
      });
      if (this.isAvailable) {
        this.card.setName(this.structure.name).catch((error5) => {
          Logger.warn(error5);
        });
      } else {
        this.card
          .setName(sprintf.sprintf(Locale.getByKey(LocaleMap.CARD_LEVEL_CLOSED), this.structure.unlockLevel))
          .catch((error6) => {
            Logger.warn(error6);
          });
      }
      this.card.createTypeIcon(this.structure.cardType.managerIcon).catch((error7) => {
        Logger.warn(error7);
      });
      this.isActive = true;
      if (this.userCardInfo) {
        this.cardExp = new CardExpComp();
        await this.cardExp.createShortLevel(this.structure).catch((error8) => {
          Logger.warn(error8);
        });
        this.cardExp.setExp(this.userCardInfo.exp, this.structure.exp).catch((error9) => {
          Logger.warn(error9);
        });
        this.cardExp.setLevel(this.userCardInfo.lvl).catch((error10) => {
          Logger.warn(error10);
        });
        this.card.addExternalComp(this.cardExp).catch((error11) => {
          Logger.warn(error11);
        });
        if (this.isAvailable) {
        }
        if (this.userCardInfo.isNew) {
          this.card.createIsNewAsset().catch((error12) => {
            Logger.warn(error12);
          });
        }
        this.onRefreshDeck();
      } else {
        this.card.showFindMe().catch((error13) => {
          Logger.warn(error13);
        });
      }
    }
    this.addChild(this.button.view);
    if (isActive) {
      await this.activate();
    }
    this.addListeners();
  }
  expChange(unnamed) {
    if (this.structure.id == unnamed.id) {
      this.structure = Collections.cards.getById(unnamed.id, unnamed.lvl);
      this.cardExp.setExp(unnamed.exp, this.structure.exp).catch((error) => {
        Logger.warn(error);
      });
      this.cardExp.setLevel(this.structure.level).catch((error2) => {
        Logger.warn(error2);
      });
    }
  }
  removeIsNewIcon(unnamed) {
    if (this.structure.id == unnamed.id) {
      this.card.removeIsNewAsset().catch((error) => {
        Logger.warn(error);
      });
    }
  }
  onRefreshDeck(unnamed) {
    if (ProcessManager.user.cards.getById(this.structure.id)) {
      let activeDeck = ProcessManager.user.decks.getActiveDeck();
      this.card
        .setIsActive(activeDeck.isActive(this.structure), unnamed && this.structure.id == unnamed.id)
        .catch((error) => {
          Logger.warn(error);
        });
    }
  }
  async onCardChanged(unnamed) {
    if (this.structure.id == unnamed.id) {
      let isActive = this.isActive;
      await this.clearCurrent();
      this.init(isActive).catch((error) => {
        Logger.warn("Re init manager card error:", error);
      });
    }
  }
  async onActivated(unnamed) {
    if (this.structure.id == unnamed.id) {
      await this.onCardChanged(unnamed);
    }
  }
  async onUserLevel() {
    if (this.isAvailable) {
      return;
    }
    await this.clearCurrent();
    this.init().catch((error) => {
      Logger.warn("Re init manager card in user level up error:", error);
    });
  }
  showInfo() {
    this.callback(this);
  }
  async activate() {
    await super.activate();
    this.isActive = true;
    if (this.userCardInfo || ProcessManager.user.level >= this.structure.unlockLevel) {
      this.button.addListener(UIComEvent.TAP, this.showInfo, this);
    }
  }
  async deactivate() {
    await super.deactivate();
    this.isActive = false;
    this.button.removeListener(UIComEvent.TAP, this.showInfo, this);
  }
  async clear() {
    await this.clearCurrent();
    await super.clear();
  }
  addListeners() {
    if (this.userCardInfo) {
      if (!this.isAvailable) {
        ProcessManager.user.addListener(UserEvent.LEVEL, this.onUserLevel, this);
      }
      if (this.userCardInfo.isNew) {
        ProcessManager.user.addListener(UserEvent.NEW_REMOVE, this.removeIsNewIcon, this);
      }
      if (ProcessManager.user.decks.getActiveDeck().isActive(this.structure)) {
        ProcessManager.user.addListener(UserEvent.CARD_DEACTIVATE, this.onCardChanged, this);
      } else {
        ProcessManager.user.addListener(UserEvent.CARD_ACTIVATE, this.onActivated, this);
      }
      ProcessManager.user.addListener(UserEvent.CARD_EXP_CHANGE, this.expChange, this);
    } else {
      ProcessManager.user.addListener(UserEvent.NEW_CARD, this.onCardChanged, this);
      ProcessManager.user.addListener(UserEvent.LEVEL, this.onUserLevel, this);
    }
  }
  removeListeners() {
    ProcessManager.user.removeListener(UserEvent.NEW_REMOVE, this.removeIsNewIcon, this);
    ProcessManager.user.removeListener(UserEvent.NEW_CARD, this.onCardChanged, this);
    ProcessManager.user.removeListener(UserEvent.CARD_ACTIVATE, this.onCardChanged, this);
    ProcessManager.user.removeListener(UserEvent.CARD_DEACTIVATE, this.onCardChanged, this);
    ProcessManager.user.removeListener(UserEvent.CARD_EXP_CHANGE, this.expChange, this);
    ProcessManager.user.removeListener(UserEvent.LEVEL, this.onUserLevel, this);
  }
  async clearCurrent() {
    await this.deactivate();
    this.removeChildren();
    this.removeListeners();
    this.card.destroy().catch((error) => {
      Logger.warn(error);
    });
    delete this.card;
    this.button.destroy();
    delete this.button;
    if (this.cardExp) {
      this.cardExp.destroy();
      delete this.cardExp;
    }
  }
  static SIZES = new Point(250, 350);
}
