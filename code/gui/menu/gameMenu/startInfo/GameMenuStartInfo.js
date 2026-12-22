import { AppScene } from "../../../../main/scene/AppScene.js";
import { Fonts } from "../../../../collections/fonts/Fonts.js";
import { AppMenu } from "../../AppMenu.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { GameMenuStartInfoCard } from "./GameMenuStartInfoCard.js";
import { GameMenuSplashTimer } from "../GameMenuSplashTimer.js";
import { GlobalTimer } from "../../../../main/time/GlobalTimer.js";
import { Locale } from "../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../collections/locale/LocaleMap.js";
import { Logger } from "../../../../com/valsap/utils/Logger.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
const BitmapText = PIXI.extras.BitmapText;
export class GameMenuStartInfo {
  constructor(container) {
    this.container = container;
    this.shelter = new Sprite(Texture.fromImage("shelter.png"));
    this.shelter.anchor.set(0.5, 0.5);
    this.descField = new BitmapText(Locale.getByKey(LocaleMap.GAME_MENU_START_TITLE), Fonts.GAME_START_INFO_TITLE);
    this.descField.anchor = 0.5;
    this.timer = new GameMenuSplashTimer(this.container, GameMenuSplashTimer.START_SKIN, 250);
  }
  async show() {
    if (this.isShow) {
      return;
    }
    this.isShow = true;
    this.shelter.alpha = 0;
    this.shelter.interactive = true;
    TweenLite.to(this.shelter, 0.5, {
      alpha: 1,
    });
    this.container.addChild(this.shelter);
    this.descField.alpha = 0;
    TweenLite.to(this.descField, 0.5, {
      alpha: 1,
    });
    this.container.addChild(this.descField);
    this.cards = [];
    let gameMenuStartInfoCard;
    let player = ProcessManager.game.getPlayer(ProcessManager.user.uid);
    for (let deckItemKey in player.deck) {
      gameMenuStartInfoCard = new GameMenuStartInfoCard();
      await gameMenuStartInfoCard.init(this.container, deckItemKey, player.deck[deckItemKey]).catch((error) => {
        Logger.warn("Error init card:", error);
      });
      this.cards.push(gameMenuStartInfoCard);
    }
    const value = (-this.cards.length * 250) / 2;
    for (let index = 0; index < this.cards.length; index++) {
      gameMenuStartInfoCard = this.cards[index];
      gameMenuStartInfoCard.position.set(value + index * 250, -250);
      gameMenuStartInfoCard.show(index);
    }
    this.timer.show(ProcessManager.game.getStartTime());
    setTimeout(this.hide.bind(this), ProcessManager.game.getStartTime() - GlobalTimer.sTime);
  }
  hide() {
    if (this.isShow) {
      this.isShow = false;
      this.shelter.interactive = false;
      this.container.removeChild(this.shelter);
      this.container.removeChild(this.descField);
      for (let card of this.cards) {
        card.hide();
      }
      delete this.cards;
      this.timer.clear();
    }
  }
  onResize() {
    this.shelter.width = AppScene.fsWidth;
    this.shelter.height = AppScene.fsHeight;
    this.descField.y = -AppScene.centerY + AppMenu.BORDER.y + 200;
  }
}
