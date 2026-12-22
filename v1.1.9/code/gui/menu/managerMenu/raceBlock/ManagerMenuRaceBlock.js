import { Collections } from "../../../../collections/Collections.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { GameMode } from "../../../../main/GameMode.js";
import { UIComEvent } from "../../../../../../code/com/valsap/ui/UIComEvent.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
import { GlobalScene } from "../../../../main/scene/GlobalScene.js";
import { Button } from "../../../../com/valsap/ui/Button.js";
import { WarnIcon } from "../../../../../../code/gui/assets/WarnIcon.js";
const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
export class ManagerMenuRaceBlock extends Container {
  constructor() {
    super();
    this.back = new NineSlicePlane(Texture.fromImage("managerMenuBack_asset1.png"), 2, 2, 20, 2);
    this.addChild(this.back);
    this.container = new Container();
    this.container.addChild(new Sprite(Texture.fromImage("managerMenu_deckSelectBtn.png")));
    this.btn = new Button(this.container);
    this.btn.attachSound("snd_clickBase");
    this.addChild(this.btn.view);
    this.nameField = new BitmapText("", Fonts.MANAGER_MENU_RACE_NAME);
    this.nameField.position.set(160, 10);
    this.container.addChild(this.nameField);
    let bitmapText = new BitmapText(Locale.getByKey(LocaleMap.MANAGER_MENU_DECKS_TITLE), Fonts.MANAGER_MENU_RACE_DESC);
    bitmapText.position.set(this.nameField.x, this.nameField.y + this.nameField.textHeight);
    this.container.addChild(bitmapText);
    this.warnIcon = new WarnIcon(this.container);
    this.warnIcon.skin.position.set(350, 20);
    this.warnIcon.show();
  }
  async init(id) {
    if (this.structure && this.structure.id == id) {
      return;
    }
    this.structure = Collections.races.getById(id);
    this.nameField.text = Locale.getByKey(this.structure.name);
    if (this.icon) {
      this.container.removeChild(this.icon);
    }
    this.icon = new Sprite(Texture.fromImage(this.structure.cIcon));
    this.icon.scale.set(1.1);
    this.icon.anchor.set(0.5, 0.5);
    this.icon.position.set(70, 60);
    this.container.addChild(this.icon);
  }
  refreshWarnIcon() {
    let flag;
    let deck;
    for (let listItemKey in ProcessManager.user.decks.list) {
      if (this.structure.id != listItemKey) {
        deck = ProcessManager.user.decks.getDeckByRace(listItemKey);
        deck.checkUpdates();
        if (deck.changed) {
          flag = true;
          break;
        }
      }
    }
    if (flag) {
      this.warnIcon.show();
    } else {
      this.warnIcon.hide();
    }
  }
  static selectRace() {
    ProcessManager.setMode(GameMode.MENU_RACES).catch((error) => {
      Logger.warn(error);
    });
  }
  activate() {
    this.refreshWarnIcon();
    this.btn.addListener(UIComEvent.TAP, ManagerMenuRaceBlock.selectRace, this);
  }
  deactivate() {
    this.btn.removeListener(UIComEvent.TAP, ManagerMenuRaceBlock.selectRace, this);
  }
  onResize() {
    const value = 455;
    this.back.width = value;
    this.back.height = GlobalScene.fsHeight;
    this.btn.view.position.set(value / 2, 200);
  }
}
