import { Popup } from "../../Popup.js";
import { Button } from "../../../../com/valsap/ui/Button.js";
import { PopupTitle } from "../../../../../../code/gui/popups/PopupTitle.js";
import { Collections } from "../../../../collections/Collections.js";
import { UIComEvent } from "../../../../../../code/com/valsap/ui/UIComEvent.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { InvitePopupCell } from "./InvitePopupCell.js";
import { InvitePopupFriendsCell } from "./InvitePopupFriendsCell.js";
import { InvitePopupGroupCell } from "./InvitePopupGroupCell.js";
import { InvitePopupFavoriteCell } from "./InvitePopupFavoriteCell.js";
import { ChestBase } from "../../../assets/chest/ChestBase.js";
import { LootPane } from "../../../assets/loot/LootPane.js";
import { ChestState } from "../../../assets/chest/ChestState.js";
import { SocProvider } from "../../../../soc/SocProvider.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { TextButton } from "../../../../../../code/com/valsap/ui/TextButton.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { MainConnection } from "../../../../connect/MainConnection.js";
import { ActionMode } from "../../../../connect/ActionMode.js";
import { GlobalTimer } from "../../../../main/time/GlobalTimer.js";
import { TimerEvent } from "../../../../../../code/main/time/TimerEvent.js";
import { QuestType } from "../../../../collections/quests/QuestType.js";
import { UserEvent } from "../../../../collections/user/UserEvent.js";
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
const BitmapText = PIXI.extras.BitmapText;
export class InvitePopup extends Popup {
  constructor(container) {
    super(container);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("blackPopupBack.png"), 95, 95, 95, 95);
    nineSlicePlane.interactive = true;
    nineSlicePlane.width = InvitePopup.POPUP_WIDTH;
    nineSlicePlane.height = InvitePopup.POPUP_HEIGHT;
    nineSlicePlane.pivot.x = nineSlicePlane.width / 2;
    nineSlicePlane.pivot.y = nineSlicePlane.height / 2;
    let popupTitle = new PopupTitle(nineSlicePlane.width + 10);
    popupTitle.setTitle(Locale.getByKey(LocaleMap.Q_VIR_SOC));
    popupTitle.position.set(0, -nineSlicePlane.height / 2 + 30);
    let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.Q_VIR_DESC), Fonts.INVITE_POPUP_DESC);
    bitmapText.anchor = 0.5;
    bitmapText.y = -330;
    this.closeButton = new Button(new Sprite(Texture.fromImage("closeButton.png")));
    this.closeButton.attachSound("snd_clickBase");
    this.closeButton.view.position.set(
      nineSlicePlane.width / 2 - this.closeButton.view.width / 2 - 10,
      popupTitle.y - 4,
    );
    this.timerField = new BitmapText("", Fonts.INVITE_POPUP_TIMER);
    this.timerField.anchor = 0.5;
    let nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("greenButton.png"), 25, 25, 25, 25);
    nineSlicePlane2.width = 300;
    nineSlicePlane2.height = 100;
    this.doneButton = new TextButton(nineSlicePlane2, null, Fonts.INVITE_POPUP_INVITE_BTN);
    this.doneButton.attachSound("snd_clickBase");
    this.doneButton.label = Locale.getByKey(LocaleMap.GET);
    this.addChild(nineSlicePlane, popupTitle, bitmapText, this.closeButton.view, this.doneButton.view);
  }
  async makeContent() {
    if (this.isInit) {
      return;
    }
    this.isInit = true;
    let list = ProcessManager.user.quests.getByType(QuestType.VIRAL);
    if (!list.length) {
      await this.close();
      return;
    }
    this.userQuest = list[0];
    let loot = Collections.loots.getById(this.userQuest.structure.prize);
    this.chest = new ChestBase(loot);
    this.chest.position.set(-380, -10);
    this.chest.setState(ChestState.POPUP);
    let lootPane = new LootPane(
      loot.loot.resources,
      loot.loot.cards,
      "lootsPopup_lootBack.png",
      720,
      138,
      LootPane.ALIGN_CENTER,
    );
    lootPane.container.position.set(190, -280);
    this.cells = [];
    let invitePopupFavoriteCell;
    if (SocProvider.operator.isFavoriteAble()) {
      invitePopupFavoriteCell = new InvitePopupFavoriteCell(this.userQuest.structure);
      this.cells.push(invitePopupFavoriteCell);
    }
    invitePopupFavoriteCell = new InvitePopupFriendsCell(this.userQuest.structure);
    this.cells.push(invitePopupFavoriteCell);
    if (SocProvider.instance.communityID) {
      invitePopupFavoriteCell = new InvitePopupGroupCell(this.userQuest.structure);
      this.cells.push(invitePopupFavoriteCell);
    }
    for (let index = 0; index < this.cells.length; index++) {
      invitePopupFavoriteCell = this.cells[index];
      invitePopupFavoriteCell.y =
        index * InvitePopupCell.HEIGHT - (this.cells.length * InvitePopupCell.HEIGHT) / 2 + 220;
      this.addChild(invitePopupFavoriteCell);
    }
    this.addChild(lootPane.container, this.chest);
    this.timerField.position = this.chest.position;
    this.addChild(this.timerField);
    this.doneButton.view.position.set(this.chest.x, this.chest.y - 30);
    this.addChild(this.doneButton.view);
  }
  refreshTime() {
    let unnamed = this.userQuest.structure.time - (GlobalTimer.sTime - this.userQuest.time);
    unnamed = unnamed < 0 ? 0 : Math.ceil(unnamed / 1000);
    if (unnamed >= 86400) {
      this.timerField.text = Locale.getTimeStr(unnamed, true, true, false, false);
    } else {
      this.timerField.text = Locale.getTimeStr(unnamed, false, true, true, unnamed < 60);
    }
  }
  refresh() {
    let flag = true;
    let count = 0;
    this.doneButton.view.visible = false;
    for (let cell of this.cells) {
      cell.activate();
      cell.actualize((unnamed) => {
        count++;
        if (!unnamed) {
          flag = false;
        }
        if (this.cells.length == count) {
          this.doneButton.view.visible = flag;
          this.timerField.visible = !flag;
        }
      });
    }
  }
  async getLoot() {
    await this.close();
    MainConnection.instance.send(ActionMode.COMPLETE_MANUAL_QUEST, {
      quest: this.userQuest.id,
    });
  }
  async checkQuest(unnamed) {
    if (unnamed.id != this.userQuest.id) {
      return;
    }
    await this.close();
  }
  async open() {
    await super.open();
    await this.makeContent();
    this.chest.play();
    this.refreshTime();
    this.refresh();
    ProcessManager.user.addListener(UserEvent.COMPLETE_QUEST, this.checkQuest, this);
    ProcessManager.user.addListener(UserEvent.REMOVE_QUEST, this.checkQuest, this);
  }
  async openComplete() {
    GlobalTimer.instance.addListener(TimerEvent.TICK, this.refreshTime, this);
    this.closeButton.addListener(UIComEvent.TAP, this.close, this);
    this.doneButton.addListener(UIComEvent.TAP, this.getLoot, this);
    return super.openComplete();
  }
  async close(...unnamed) {
    GlobalTimer.instance.removeListener(TimerEvent.TICK, this.refreshTime, this);
    this.closeButton.removeListener(UIComEvent.TAP, this.getLoot, this);
    this.doneButton.removeListener(UIComEvent.TAP, this.getLoot, this);
    ProcessManager.user.removeListener(UserEvent.COMPLETE_QUEST, this.checkQuest, this);
    ProcessManager.user.removeListener(UserEvent.REMOVE_QUEST, this.checkQuest, this);
    this.chest.pause();
    for (let cell of this.cells) {
      cell.deactivate();
    }
    return super.close(unnamed);
  }
  static POPUP_WIDTH = 1180;
  static POPUP_HEIGHT = 890;
}
