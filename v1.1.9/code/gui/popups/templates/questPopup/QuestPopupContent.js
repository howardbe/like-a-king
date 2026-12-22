import { ProgressBar } from "../../../../com/valsap/ui/ProgressBar.js";
import { TextButton } from "../../../../../../code/com/valsap/ui/TextButton.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { ChestBase } from "../../../assets/chest/ChestBase.js";
import { Collections } from "../../../../collections/Collections.js";
import { ChestState } from "../../../assets/chest/ChestState.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { GlobalTimer } from "../../../../main/time/GlobalTimer.js";
import { TimerEvent } from "../../../../../../code/main/time/TimerEvent.js";
import { UIComEvent } from "../../../../../../code/com/valsap/ui/UIComEvent.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { QuestType } from "../../../../collections/quests/QuestType.js";
import { CardInfoMenu } from "../../../menu/cardInfoMenu/CardInfoMenu.js";
const Container = PIXI.Container;
const Texture = PIXI.Texture;
const Sprite = PIXI.Sprite;
const BitmapText = PIXI.extras.BitmapText;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
export class QuestPopupContent extends Container {
  constructor(gameCallback, closeCallback, colorScheme) {
    super();
    this.colorScheme = colorScheme;
    this.gameCallback = gameCallback;
    this.closeCallback = closeCallback;
    this.lootContainer = new Container();
    this.addChild(this.lootContainer);
    let sprite = new Sprite(Texture.fromImage("timeIcon.png"));
    sprite.scale.set(0.85);
    sprite.position.set(130, 100);
    this.addChild(sprite);
    let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.QUEST_POPUP_TIMER), this.colorScheme.timeDescTxt);
    bitmapText.position.set(sprite.x + sprite.width + 20, sprite.y + sprite.height - bitmapText.textHeight);
    this.addChild(bitmapText);
    this.timerField = new BitmapText("", this.colorScheme.timeTxt);
    this.timerField.position.set(bitmapText.x, bitmapText.y - this.timerField.textHeight + 5);
    this.addChild(this.timerField);
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("greenButton.png"), 25, 20, 25, 20);
    nineSlicePlane.width = 357;
    nineSlicePlane.height = 110;
    this.greenButton = new TextButton(nineSlicePlane, null, Fonts.QUEST_POPUP_BTN);
    this.greenButton.attachSound("snd_clickBase");
    this.greenButton.view.position.set(320, 270);
    this.addChild(this.greenButton.view);
    nineSlicePlane = new NineSlicePlane(Texture.fromImage("blueButton.png"), 25, 20, 25, 20);
    nineSlicePlane.width = 357;
    nineSlicePlane.height = 110;
    this.blueButton = new TextButton(nineSlicePlane, null, Fonts.QUEST_POPUP_BTN);
    this.blueButton.attachSound("snd_clickBase");
    this.blueButton.view.position.set(320, 270);
    this.addChild(this.blueButton.view);
    const value = 1000;
    let sprite2 = new Sprite(Texture.fromImage(colorScheme.progressBack));
    sprite2.width = value;
    this.progress = new ProgressBar(new Sprite(Texture.fromImage(colorScheme.progressLine)), sprite2);
    this.progress.resizeBar(value);
    this.progress.y = 10;
    this.addChild(this.progress);
    this.progressField = new BitmapText("", Fonts.QUEST_POPUP_PROGRESS);
    this.progressField.anchor = 0.5;
    this.progressField.y = 5;
    this.addChild(this.progressField);
  }
  init(userQuest) {
    this.userQuest = userQuest;
    this.progress.value = (userQuest.value / userQuest.structure.value) * 100;
    let loot = Collections.loots.getById(userQuest.structure.prize);
    this.box = new ChestBase(loot);
    this.box.setState(ChestState.TAP_ME);
    this.box.position.set(-360, 300);
    this.addChild(this.box);
    this.makeBoxContent(loot);
    switch (userQuest.structure.qType) {
      case QuestType.BUILD_TYPE_PER_GAME:
        this.progressField.text = "0/1";
        this.blueButton.view.visible = false;
        this.greenButton.view.visible = true;
        this.greenButton.label = Locale.getByKey(LocaleMap.QUEST_POPUP_TO_BATTLE);
        break;
      case QuestType.UPGRADE:
        this.progressField.text = userQuest.value + "/" + userQuest.structure.value;
        this.greenButton.view.visible = false;
        this.blueButton.view.visible = true;
        this.blueButton.label = Locale.getByKey(LocaleMap.QUEST_POPUP_TO_MANAGER);
        break;
      default:
        this.progressField.text = userQuest.value + "/" + userQuest.structure.value;
        this.blueButton.view.visible = false;
        this.greenButton.view.visible = true;
        this.greenButton.label = Locale.getByKey(LocaleMap.QUEST_POPUP_TO_BATTLE);
        break;
    }
  }
  makeBoxContent(loot2) {
    let container = new Container();
    let resource;
    let map = {};
    let category;
    let loot = loot2.loot;
    if (loot.cards) {
      for (let card of loot.cards) {
        category = card.category;
        if (!map[category]) {
          map[category] = card.count;
        } else {
          map[category] += card.count;
        }
      }
      let cardCategorye;
      for (let unnamed in map) {
        cardCategorye = Collections.cardCategoryes.getById(Number.parseInt(unnamed));
        this.makeContentItem(
          container,
          cardCategorye.colorIcon,
          Locale.getByKey(cardCategorye.name) + ": " + map[unnamed],
          this.colorScheme.lootTxt,
        );
      }
    }
    if (loot.resources) {
      for (let resourceKey in loot.resources) {
        resource = Collections.resources.getById(resourceKey);
        this.makeContentItem(
          container,
          resource.icon,
          Locale.getNumerableMessage(
            loot.resources[resourceKey][0],
            resource.names[1],
            resource.names[2],
            resource.names[3],
            false,
          ),
          this.colorScheme.lootTxt,
        );
      }
    }
    container.position.set(-180, 200 - container.height / 2);
    this.lootContainer.addChild(container);
  }
  makeContentItem(container, unnamed, unnamed2, lootTxt) {
    const value = 10;
    const value2 = 7;
    let bitmapText = new BitmapText(unnamed2, lootTxt);
    let sprite = new Sprite(Texture.fromImage(unnamed));
    let height = container.height;
    sprite.height = bitmapText.textHeight * 0.8;
    sprite.scale.x = sprite.scale.y;
    sprite.y = height + (height ? value2 : 0);
    container.addChild(sprite);
    bitmapText.position.set(sprite.width + value, sprite.y + sprite.height / 2 - bitmapText.textHeight / 2 - 3);
    container.addChild(bitmapText);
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
  onAction() {
    switch (this.userQuest.structure.qType) {
      case QuestType.UPGRADE:
        CardInfoMenu.show(this.userQuest.structure.card);
        break;
      default:
        this.gameCallback();
        break;
    }
    this.closeCallback();
  }
  activate() {
    this.refreshTime();
    GlobalTimer.instance.addListener(TimerEvent.TICK, this.refreshTime, this);
    this.greenButton.addListener(UIComEvent.TAP, this.onAction, this);
    this.blueButton.addListener(UIComEvent.TAP, this.onAction, this);
  }
  deactivate() {
    GlobalTimer.instance.removeListener(TimerEvent.TICK, this.refreshTime, this);
    this.greenButton.removeListener(UIComEvent.TAP, this.onAction, this);
    this.blueButton.removeListener(UIComEvent.TAP, this.onAction, this);
  }
  async clear() {
    this.lootContainer.removeChildren();
    this.removeChild(this.box);
    await this.box.destroy();
    delete this.box;
  }
  static BASE_SKIN = {
    progressLine: "questPopupProgressFront.png",
    progressBack: "questPopupProgressBack.png",
    lootTxt: Fonts.QUEST_POPUP_BOX_CONTENT,
    timeTxt: Fonts.QUEST_POPUP_TIME,
    timeDescTxt: Fonts.QUEST_POPUP_TIME_DESC,
  };
  static COLOR_SKIN = {
    progressLine: "questPopupProgressColorFront.png",
    progressBack: "questPopupProgressColorBack.png",
    lootTxt: Fonts.QUEST_POPUP_BOX_WHITE_CONTENT,
    timeTxt: Fonts.QUEST_POPUP_WHITE_TIME,
    timeDescTxt: Fonts.QUEST_POPUP_WHITE_TIME_DESC,
  };
}
