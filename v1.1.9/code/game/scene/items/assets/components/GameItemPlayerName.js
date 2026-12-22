import { GameItemAsset } from "../../../../../../../code/game/scene/items/assets/GameItemAsset.js";
import { Fonts } from "../../../../../collections/fonts/Fonts.js";
import { GameItemAssetType } from "../GameItemAssetType.js";
import { Locale } from "../../../../../collections/locale/Locale.js";
import { LocaleMap } from "../../../../../collections/locale/LocaleMap.js";
import { ProcessManager } from "../../../../../main/ProcessManager.js";
import { LocationMode } from "../../../../../collections/world/locations/LocationMode.js";
const BitmapText = PIXI.extras.BitmapText;
const TweenLite = gsap.TweenLite;
export class GameItemPlayerName extends GameItemAsset {
  constructor(type, item, callback) {
    super(type, item);
    this.callback = callback;
  }
  async init() {
    if (this.item.owner.isOwner) {
      this.field = new BitmapText(Locale.getByKey(LocaleMap.YOU), Fonts.GAME_MENU_OWNER_NAME);
    } else {
      if (
        ProcessManager.game.structure.mode.equals(LocationMode.TRAINING) ||
        ProcessManager.game.structure.mode.equals(LocationMode.TUTORIAL1) ||
        ProcessManager.game.structure.mode.equals(LocationMode.TUTORIAL2) ||
        ProcessManager.game.structure.mode.equals(LocationMode.TUTORIAL3) ||
        ProcessManager.game.structure.mode.equals(LocationMode.TUTORIAL4)
      ) {
        this.item.owner.playerName = Locale.getByKey(this.item.owner.playerName);
      }
      this.field = new BitmapText(this.item.owner.playerName, Fonts.GAME_MENU_PLAYER_NAME);
    }
    this.field.anchor = 0.5;
    this.field.y = -110;
    this.item.addChild(this.field);
    this.field.alpha = 0;
    TweenLite.to(this.field, GameItemPlayerName.TIME_TO_SHOW, {
      alpha: 1,
    });
    TweenLite.to(this.field, GameItemPlayerName.TIME_TO_SHOW, {
      delay: GameItemPlayerName.SHOW_DELAY,
      alpha: 0,
      onComplete: this.callback,
      onCompleteParams: [GameItemAssetType.NAME],
    });
  }
  destroy() {
    TweenLite.killTweensOf(this.field);
    super.destroy();
  }
  static TIME_TO_SHOW = 0.3;
  static SHOW_DELAY = 15;
}
