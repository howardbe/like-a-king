import { TutorialStep } from "../TutorialStep.js";
import { TutorialCursor } from "../../assets/TutorialCursor.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { ControlsData } from "../../../../../code/game/controls/ControlsData.js";
import { GameActionMode } from "../../../game/manage/GameActionMode.js";
import { Collections } from "../../../collections/Collections.js";
import { CardType } from "../../../collections/world/cards/CardType.js";
import { SceneEvent } from "../../../../../code/game/events/SceneEvent.js";
import { Locale } from "../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
const Point = PIXI.Point;
export class TutorialStep1_5 extends TutorialStep {
  constructor(data) {
    super(data);
    this.tile = data.tile;
    this.makeShelter();
    this.makeText(Locale.getByKey(LocaleMap.T_1_5), 300);
    this.cursor = new TutorialCursor(this.container);
  }
  async show() {
    await super.show();
    let game = ProcessManager.game;
    let player = game.getPlayer(ProcessManager.user.uid);
    let card;
    for (let deckItemKey in player.deck) {
      card = Collections.cards.getById(deckItemKey, player.deck[deckItemKey]);
      if (card.cardType.equals(CardType.MELEE)) {
        break;
      }
    }
    let build = ControlsData.createBuild(GameActionMode.BUILD, this.tile, card);
    game.controlsManager.emit(SceneEvent.SHOW_ACTIONS_MENU, player, [build], this.tile);
    this.trigger = ProcessManager.instance.appMenu.actionsMenu.getDisplay();
    this.selectObject(this.trigger);
    let point = game.scene.container.toGlobal(new Point(this.tile.cartX, this.tile.cartY));
    point = this.container.toLocal(point);
    this.cursor.showClickTop(new Point(point.x + 110, point.y - 80));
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
    this.cursor.destroy();
    return super.hideComplete();
  }
}
