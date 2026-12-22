import { Fonts } from "../../../collections/fonts/Fonts.js";
import { RacesCollection } from "../../../collections/world/races/RacesCollection.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { GameMode } from "../../../main/GameMode.js";
import * as sprintf from "sprintf";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { MessagePopup } from "../../popups/templates/MessagePopup.js";
import { PopupMode } from "../../../../../code/gui/popups/PopupMode.js";
import { PopupsManager } from "../../popups/PopupsManager.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
const Container = PIXI.Container;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const TweenLite = gsap.TweenLite;
const Back = gsap.Back;
export class RacesMenuCell extends Container {
  async init(structure) {
    this.structure = structure;
    let racesAsset = RacesCollection.RACES_ASSETS[structure.id];
    this.backAnim = new NineSlicePlane(Texture.fromImage(racesAsset.menuBack), 1, 80, 1, 277);
    this.backAnim.x = -153.5;
    this.addChild(this.backAnim);
    this.infoContainer = new Container();
    this.addChild(this.infoContainer);
    let sprite = new Sprite(Texture.fromImage(structure.mIcon));
    sprite.position.set(-153.5, 15);
    this.infoContainer.addChild(sprite);
    this.deselectedTitle = new Sprite(Texture.fromImage("raceIcon_deselectedTitle.png"));
    this.deselectedTitle.anchor.set(0.5);
    this.deselectedTitle.y = 300;
    this.infoContainer.addChild(this.deselectedTitle);
    this.selectedTitle = new Sprite(Texture.fromImage("raceIcon_selectedTitle.png"));
    this.selectedTitle.anchor.set(0.5);
    this.selectedTitle.y = 300;
    this.infoContainer.addChild(this.selectedTitle);
    let bitmapText = new BitmapText(Locale.getByKey(structure.name), Fonts.RACES_MENU_CELL_TITLE);
    bitmapText.anchor = 0.5;
    bitmapText.position.set(0, 295);
    this.infoContainer.addChild(bitmapText);
    this.statesField = new BitmapText("", Fonts.RACES_MENU_CELL_STATES);
    this.statesField.anchor = 0.5;
    this.statesField.position.set(0, 410);
    this.infoContainer.addChild(this.statesField);
    this.statusField = new BitmapText("", Fonts.RACES_MENU_CELL_STATUS);
    this.statusField.anchor = 0.5;
    this.statusField.y = 580;
    this.infoContainer.addChild(this.statusField);
    let sprite2 = new Sprite(Texture.fromImage("racesMenu_uncheck.png"));
    sprite2.anchor.set(0.5);
    this.check = new Sprite(Texture.fromImage("racesMenu_check.png"));
    this.check.anchor.set(0.5);
    this.check.visible = false;
    sprite2.y = this.check.y = 510;
    this.infoContainer.addChild(sprite2, this.check);
    this.upgradeAvailableIcon = new Sprite(Texture.fromImage("cardNewLevelIcon.png"));
    this.upgradeAvailableIcon.anchor.set(0.5);
    this.upgradeAvailableIcon.scale.set(1.3);
    this.upgradeAvailableIcon.position.set(120, 320);
    this.infoContainer.addChild(this.upgradeAvailableIcon);
  }
  async changeContent(unnamed = 0) {
    TweenLite.killTweensOf(this.infoContainer);
    this.infoContainer.visible = true;
    this.infoContainer.alpha = 0;
    TweenLite.to(this.infoContainer, RacesMenuCell.TIME_TO_CHANGE_INFO, {
      alpha: 1,
      delay: unnamed,
    });
  }
  onSelect() {
    if (this.structure.isClosed) {
      PopupsManager.addPopup(MessagePopup, PopupMode.POPUP, {
        title: Locale.getByKey(LocaleMap.DISABLED_MENU_TITLE),
        message: Locale.getByKey(LocaleMap.DISABLED_MENU_MESSAGE),
      });
    } else {
      ProcessManager.user.decks.setActiveDeck(this.structure.id);
      ProcessManager.setMode(GameMode.MENU_MANAGER).catch((error) => {
        Logger.warn(error);
      });
    }
  }
  async show() {
    this.upgradeAvailableIcon.visible = false;
    if (!this.structure.isClosed) {
      let count = 0;
      let card;
      for (let card2 of this.structure.cards) {
        card = ProcessManager.user.cards.getById(card2);
        if (card) {
          count++;
        }
      }
      let deck = ProcessManager.user.decks.getDeckByRace(this.structure.id);
      deck.checkUpdates();
      this.upgradeAvailableIcon.visible = deck.changed;
      let unnamed = deck.wins ? Math.floor((deck.wins / (deck.wins + deck.loses)) * 100) : 0;
      this.statesField.text =
        sprintf.sprintf(Locale.getByKey(LocaleMap.RACES_MENU_WINS), unnamed + "%") +
        "\n" +
        sprintf.sprintf(Locale.getByKey(LocaleMap.RACES_MENU_DECK), count, this.structure.cards.length);
      let value2 = ProcessManager.user.decks.getActiveDeck().race == this.structure.id;
      this.selectedTitle.visible = this.check.visible = value2;
      this.deselectedTitle.visible = !this.selectedTitle.visible;
      this.statusField.text = !value2
        ? Locale.getByKey(LocaleMap.RACES_MENU_SELECT)
        : Locale.getByKey(LocaleMap.RACES_MENU_SELECTED);
    } else {
      this.statesField.text = Locale.getByKey(LocaleMap.RACES_MENU_SOON);
      this.selectedTitle.visible = false;
    }
    this.infoContainer.visible = false;
    this.backAnim.height = 400;
    let value = RacesMenuCell.DELAY_TO_OPEN * Math.random();
    TweenLite.to(this.backAnim, RacesMenuCell.TIME_TO_OPEN, {
      ease: Back.easeOut.config(3),
      height: ProcessManager.user.decks.getActiveDeck().race == this.structure.id ? 880 : 810,
      delay: value,
    });
    await this.changeContent(value);
    this.backAnim.interactive = true;
    this.backAnim.addListener("pointertap", this.onSelect, this);
  }
  async hide() {
    this.backAnim.removeListener("pointertap", this.onSelect, this);
    this.backAnim.interactive = false;
    TweenLite.killTweensOf(this.backAnim);
    TweenLite.killTweensOf(this.infoContainer);
  }
  static TIME_TO_OPEN = 0.5;
  static DELAY_TO_OPEN = 0.2;
  static TIME_TO_CHANGE_INFO = 0.2;
}
