import { Popup } from "../../Popup.js";
import { TextBlock } from "../../../../com/valsap/ui/TextBlock.js";
import { Button } from "../../../../com/valsap/ui/Button.js";
import { PopupTitle } from "../../../../../../code/gui/popups/PopupTitle.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { Config } from "../../../../collections/Config.js";
import { GlobalScene } from "../../../../main/scene/GlobalScene.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { TextButton } from "../../../../../../code/com/valsap/ui/TextButton.js";
import { ArrayUtils } from "../../../../com/valsap/utils/ArrayUtils.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { UIComEvent } from "../../../../../../code/com/valsap/ui/UIComEvent.js";
import { PopupsManager } from "../../PopupsManager.js";
import { PopupMode } from "../../../../../../code/gui/popups/PopupMode.js";
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
const Sprite = PIXI.Sprite;
export class SetNamePopup extends Popup {
  constructor(container) {
    super(container);
    const value = 800;
    const value2 = 400;
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("basePopupBack.png"), 95, 95, 95, 95);
    nineSlicePlane.interactive = true;
    nineSlicePlane.width = value;
    nineSlicePlane.height = value2;
    nineSlicePlane.pivot.x = nineSlicePlane.width / 2;
    nineSlicePlane.pivot.y = nineSlicePlane.height / 2;
    this.addChild(nineSlicePlane);
    let popupTitle = new PopupTitle(nineSlicePlane.width + 10);
    popupTitle.setTitle(Locale.getByKey(LocaleMap.SET_NAME_POPUP_TITLE));
    popupTitle.position.set(0, -value2 / 2 + 30);
    this.addChild(popupTitle);
    this.closeButton = new Button(new Sprite(Texture.fromImage("closeButton.png")));
    this.closeButton.attachSound("snd_clickBase");
    this.closeButton.view.position.set(
      nineSlicePlane.width / 2 - this.closeButton.view.width / 2 - 10,
      popupTitle.y - 4,
    );
    this.addChild(this.closeButton.view);
    let bitmapText = new BitmapText("Тут рандом", Fonts.SET_NAME_BLOCK);
    bitmapText.anchor = 0.5;
    let nineSlicePlane2 = new NineSlicePlane(Texture.fromImage("inputBack_base.png"), 14, 14, 14, 14);
    nineSlicePlane2.width = 600;
    nineSlicePlane2.height = 100;
    nineSlicePlane2.pivot.set(nineSlicePlane2.width / 2, nineSlicePlane2.height / 2);
    let nineSlicePlane3 = new NineSlicePlane(Texture.fromImage("inputBack_input.png"), 14, 14, 14, 14);
    nineSlicePlane3.width = nineSlicePlane2.width;
    nineSlicePlane3.height = nineSlicePlane2.height;
    nineSlicePlane3.pivot.set(nineSlicePlane3.width / 2, nineSlicePlane3.height / 2);
    this.nameBlock = new TextBlock(
      bitmapText,
      nineSlicePlane2,
      nineSlicePlane3,
      Config.USER_NAME_FILTER,
      Config.USER_NAME_MAX,
      true,
    );
    this.addChild(this.nameBlock.view);
    bitmapText = new BitmapText(Locale.getByKey(LocaleMap.SET_NAME_POPUP_DESC), Fonts.SET_NAME_TITLE);
    bitmapText.position.set(-300, -110);
    this.addChild(bitmapText);
    this.nameBlock
      .makeMobile(
        Fonts.MOBILE_TEXT_INPUT,
        Fonts.MOBILE_TEXT_INPUT_DESC,
        "mobileAssetWriteBack.png",
        GlobalScene.instance.globalContainer,
        Locale.getByKey(LocaleMap.NAME_INPUT_DESC),
      )
      .catch((error) => {
        Logger.warn("Make mobile text input error:", error);
      });
    let nineSlicePlane4 = new NineSlicePlane(Texture.fromImage("greenButton.png"), 20, 20, 20, 20);
    nineSlicePlane4.width = 350;
    nineSlicePlane4.height = 100;
    this.applyBtn = new TextButton(nineSlicePlane4, null, Fonts.SET_NAME_BTN);
    this.applyBtn.attachSound("snd_clickBase");
    this.applyBtn.label = Locale.getByKey(LocaleMap.OK);
    this.applyBtn.view.y = 120;
    this.addChild(this.applyBtn.view);
  }
  static show() {
    if (ProcessManager.user.trophy >= Config.SET_NAME_TROPHY) {
      if (!ProcessManager.user.userName || !ProcessManager.user.userName.length) {
        PopupsManager.addPopup(SetNamePopup, PopupMode.QUEUE_PUSH, {});
      }
    }
  }
  async init(data) {
    "" + this.nameBlock.setDefault(ArrayUtils.getRandom(SetNamePopup.DEFAULT_NAMES));
    return super.init(data);
  }
  async onApply() {
    let unnamed = ProcessManager.user.changeName(this.nameBlock.getValue());
    if (unnamed) {
      await this.close();
    }
  }
  async openComplete() {
    this.nameBlock.activate();
    this.applyBtn.addListener(UIComEvent.TAP, this.onApply, this);
    this.closeButton.addListener(UIComEvent.TAP, this.close, this);
    return super.openComplete();
  }
  async close(...unnamed) {
    this.nameBlock.deactivate();
    this.applyBtn.removeListener(UIComEvent.TAP, this.onApply, this);
    this.closeButton.removeListener(UIComEvent.TAP, this.close, this);
    SetNamePopup.show();
    return super.close(unnamed);
  }
  closeComplete() {
    super.closeComplete();
  }
  static DEFAULT_NAMES = [
    "Peon",
    "Archer",
    "Footman",
    "Mage",
    "Bomber",
    "Knight",
    "Assassin",
    "Rifleman",
    "Dwarf",
    "Paladin",
    "Warlock",
    "Conjurer",
    "Agent",
    "Marksman",
    "Crossbowman",
    "Mortardwarf",
    "Spellmaster",
    "Guardian",
    "Grunt",
    "Goblin",
    "Axethrower",
    "Berserk",
    "Huntress",
    "Warlord",
    "Shaman",
    "Vodoohunter",
    "Wolfrider",
    "Hogrider",
    "Minotaur",
    "Stormcaller",
    "Marauder",
    "Spinehide",
    "Warmonger",
    "Direwolf",
    "Trickster",
    "Skeleton",
    "Zombie",
    "Spider",
    "Lich",
    "Ghoul",
    "Deathknight",
    "PlagueDoc",
    "Wraith",
    "Nightmare",
    "Butcher",
    "Abomination",
    "Ravager",
    "Witchlord",
    "Patches",
    "Crawler",
    "Boneknight",
    "Ranger",
    "SwordDancer",
    "Druid",
    "Wisp",
    "TreeSpirit",
    "Beorn",
    "Nightguard",
    "Keeper",
    "Dryad",
    "Satyr",
    "Avenger",
    "Pathfinder",
    "Grooveguard",
    "RavenDruid",
    "Jailer",
    "Moonpriest",
    "Hyppogriff",
  ];
}
