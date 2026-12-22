import { NotifyItem } from "./NotifyItem.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { TextButton } from "../../../../../code/com/valsap/ui/TextButton.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
import { GameMode } from "../../../main/GameMode.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { UserEvent } from "../../../collections/user/UserEvent.js";
const Container = PIXI.Container;
const BitmapText = PIXI.extras.BitmapText;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
export class NewQuestNotifyItem extends NotifyItem {
  constructor(mode, data) {
    super(mode, data);
    this.content = new Container();
    let quest = data.quest;
    this.questId = quest.id;
    let sprite = new Sprite(Texture.fromImage(quest.qType.icon));
    sprite.scale.set(0.9);
    sprite.anchor.set(0.5);
    sprite.position.set(175, 90);
    this.content.addChild(sprite);
    let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.NEW_QUEST_NOTIFY_TITLE), Fonts.NEW_QUEST_NOTIFY_TITLE);
    bitmapText.y = 40;
    bitmapText.x = sprite.x + sprite.width / 2 + 15;
    this.content.addChild(bitmapText);
    bitmapText = new BitmapText(quest.desc, Fonts.NEW_QUEST_NOTIFY_DESC);
    bitmapText.y = 90;
    bitmapText.x = sprite.x + sprite.width / 2 + 15;
    this.content.addChild(bitmapText);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("greenButton.png"), 20, 20, 20, 20);
    nineSlicePlane.width = 195;
    nineSlicePlane.height = 86;
    this.applyButton = new TextButton(nineSlicePlane);
    this.applyButton.label = Locale.getByKey(LocaleMap.NEW_QUEST_NOTIFY_BTN);
    this.applyButton.view.position.set(this.applyButton.view.width / 2 + bitmapText.textWidth + bitmapText.x + 20, 90);
    this.content.addChild(this.applyButton.view);
    this.notifyWidth = this.content.width + 210;
  }
  async onConfirm() {
    await ProcessManager.setMode(GameMode.WORLD_MAP).catch((error) => {
      Logger.warn(error);
    });
    ProcessManager.instance.map.focusQuest(this.questId);
    this.hide();
  }
  onCompleteQuest(unnamed) {
    if (unnamed.id == this.questId) {
      this.onClose();
    }
  }
  show(unnamed) {
    super.show(unnamed);
    ProcessManager.user.addListener(UserEvent.REMOVE_QUEST, this.onCompleteQuest, this);
    if (!ProcessManager.user.quests.getByID(this.questId)) {
      this.onClose();
    }
  }
  showComplete() {
    super.showComplete();
    this.content.alpha = 0;
    this.addChild(this.content);
    TweenLite.to(this.content, 0.2, {
      alpha: 1,
    });
    this.applyButton.addListener(UIComEvent.TAP, this.onConfirm.bind(this));
  }
  hide() {
    super.hide();
    TweenLite.to(this.content, 0.2, {
      alpha: 0,
    });
    this.applyButton.removeListener(UIComEvent.TAP, this.onConfirm.bind(this));
    ProcessManager.user.removeListener(UserEvent.REMOVE_QUEST, this.onCompleteQuest, this);
  }
  hideTemporary() {
    super.hideTemporary();
    this.content.alpha = 0;
    this.applyButton.removeListener(UIComEvent.TAP, this.onConfirm.bind(this));
    ProcessManager.user.removeListener(UserEvent.REMOVE_QUEST, this.onCompleteQuest, this);
  }
}
