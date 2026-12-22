import { TutorialStep } from "../TutorialStep.js";
import { TutorialCursor } from "../../assets/TutorialCursor.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { ControlsData } from "../../../game/controls/ControlsData.js";
import { GameActionMode } from "../../../game/manage/GameActionMode.js";
import { Collections } from "../../../collections/Collections.js";
import { CardType } from "../../../collections/world/cards/CardType.js";
import { SceneEvent } from "../../../game/events/SceneEvent.js";
import { TutorialManager } from "../../TutorialManager.js";
import { TutorialConf } from "../../TutorialConf.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
const Point = PIXI.Point;
export class TutorialStep1_3 extends TutorialStep {
  constructor(data) {
    super(data);
    this.tile = data.tile;
    this.makeShelter();
    this.makeText(Locale.getByKey(LocaleMap.T_1_3), 300);
    this.cursor = new TutorialCursor(this.container);
  }
  async show() {
    await super.show();
    let card;
    let game = ProcessManager.game;
    let player = game.getPlayer(ProcessManager.user.uid);
    for (let deckItemKey in player.deck) {
      card = Collections.cards.getById(deckItemKey, player.deck[CardType.MINE.key]);
      if (card.cardType.equals(CardType.MINE)) {
        break;
      }
    }
    let build = ControlsData.createBuild(GameActionMode.BUILD, this.tile, card);
    game.controlsManager.emit(SceneEvent.SHOW_ACTIONS_MENU, player, [build], this.tile);
    this.trigger = ProcessManager.instance.appMenu.actionsMenu.getDisplay();
    await this.selectObject(this.trigger);
    let point = game.scene.container.toGlobal(new Point(this.tile.cartX, this.tile.cartY));
    point = this.container.toLocal(point);
    this.cursor.showClickTop(new Point(point.x, point.y - 300));
  }
  async showComplete() {
    await super.showComplete();
    ProcessManager.game.controlsManager.addListener(SceneEvent.HIDE_ACTIONS_MENU, this.hide, this);
  }
  async hide() {
    await super.hide();
    ProcessManager.game.controlsManager.removeListener(SceneEvent.HIDE_ACTIONS_MENU, this.hide, this);
    ProcessManager.game.controlsManager.activate();
    this.cursor.hide();
  }
  async hideComplete() {
    ProcessManager.game.controlsManager.removeListener(SceneEvent.HIDE_ACTIONS_MENU, this.hide, this);
    if (!this.isGloballyHided) {
      await TutorialManager.trigger(TutorialConf.TUTORIAL_1, TutorialConf.T1_4);
    }
    this.cursor.destroy();
    return super.hideComplete();
  }
}
