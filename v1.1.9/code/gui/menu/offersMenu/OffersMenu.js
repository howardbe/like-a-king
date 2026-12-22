import { BaseMenu } from "../BaseMenu.js";
import { OfferMenuCell } from "./OfferMenuCell.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { AppMenu } from "../AppMenu.js";
import { GlobalScene } from "../../../main/scene/GlobalScene.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { UserEvent } from "../../../collections/user/UserEvent.js";
import { OfferType } from "../../../collections/offers/OfferStructure.js";
import { InviteButton } from "../../assets/inviteButton/InviteButton.js";
export class OffersMenu extends BaseMenu {
  async init() {
    await super.init();
    this.current = [];
  }
  async actualize() {
    let currentItem;
    let list = [];
    for (let lastIndex = this.current.length - 1; lastIndex >= 0; lastIndex--) {
      currentItem = this.current[lastIndex];
      if (!currentItem.isActual()) {
        this.current.splice(lastIndex, 1);
        currentItem.destroy().catch((error) => {
          Logger.warn("Offer cell destroy error:", error);
        });
      } else {
        list.push(currentItem.offer);
      }
    }
    for (let activeItem of ProcessManager.user.shop.getActive()) {
      if (activeItem.structure.type == OfferType.PERSONAL && list.indexOf(activeItem) == -1) {
        currentItem = new OfferMenuCell();
        await currentItem.init(activeItem, this.container);
        this.current.push(currentItem);
        if (this.isShow) {
          currentItem.show();
        }
      }
    }
    await this.onResize();
  }
  updateInviteQuest() {
    if (!this.inviteButton && InviteButton.isAvailableForMain()) {
      this.inviteButton = new InviteButton(this.container);
    } else if (this.inviteButton && !InviteButton.isAvailableForMain()) {
      this.inviteButton.hide();
      delete this.inviteButton;
    }
  }
  async show(unnamed) {
    await super.show(GlobalScene.frontMenuContainer);
    this.actualize().catch((error) => {
      Logger.warn("Actualize offer menu error:", error);
    });
    for (let currentItem of this.current) {
      currentItem.show();
    }
    ProcessManager.user.addListener(UserEvent.PERSONAL_OFFER_EXPIRED, this.actualize, this);
    ProcessManager.user.addListener(UserEvent.REMOVE_PERSONAL_OFFER, this.actualize, this);
    ProcessManager.user.addListener(UserEvent.NEW_PERSONAL_OFFER, this.actualize, this);
    ProcessManager.user.addListener(UserEvent.NEW_QUEST, this.updateInviteQuest, this);
    this.updateInviteQuest();
    if (this.inviteButton && InviteButton.isAvailableForMain()) {
      this.inviteButton.show();
      ProcessManager.user.addListener(UserEvent.COMPLETE_QUEST, this.updateInviteQuest, this);
      ProcessManager.user.addListener(UserEvent.REMOVE_QUEST, this.updateInviteQuest, this);
    }
  }
  async hide() {
    await super.hide();
    for (let currentItem of this.current) {
      currentItem.hide();
    }
    ProcessManager.user.removeListener(UserEvent.PERSONAL_OFFER_EXPIRED, this.actualize, this);
    ProcessManager.user.removeListener(UserEvent.REMOVE_PERSONAL_OFFER, this.actualize, this);
    ProcessManager.user.removeListener(UserEvent.NEW_PERSONAL_OFFER, this.actualize, this);
    ProcessManager.user.addListener(UserEvent.NEW_QUEST, this.updateInviteQuest, this);
    if (this.inviteButton) {
      this.inviteButton.hide();
      ProcessManager.user.removeListener(UserEvent.COMPLETE_QUEST, this.updateInviteQuest, this);
      ProcessManager.user.removeListener(UserEvent.REMOVE_QUEST, this.updateInviteQuest, this);
    }
  }
  async onResize() {
    await super.onResize();
    let unnamed = 100;
    let display;
    for (let currentItem of this.current) {
      display = currentItem.getDisplay();
      display.position.set(
        GlobalScene.centerX - display.width / 2 - AppMenu.BORDER.width,
        -GlobalScene.centerY + display.height / 2 + unnamed,
      );
      unnamed += display.height;
    }
    if (this.inviteButton) {
      this.inviteButton.display.position.set(
        GlobalScene.centerX - this.inviteButton.display.width / 2 - AppMenu.BORDER.width,
        -GlobalScene.centerY + this.inviteButton.display.height / 2 + unnamed,
      );
    }
  }
}
