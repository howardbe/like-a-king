import { ActionsMenuCell } from "./ActionsMenuCell.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { PlayerEvent } from "../../../game/events/PlayerEvent.js";
import { MathUtils } from "../../../com/valsap/utils/MathUtils.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { SceneEvent } from "../../../game/events/SceneEvent.js";
const BitmapText = PIXI.extras.BitmapText;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class ActionsMenuPriceCell extends ActionsMenuCell {
  constructor(playerData, config, targetTile, onAction) {
    super(playerData, config, targetTile, onAction);
    let sprite = new Sprite(Texture.fromImage("gameActionsMenuPriceBack.png"));
    sprite.position.set((this.container.width - sprite.width) / 2, 175);
    this.container.addChild(sprite);
    let sprite2 = new Sprite(Texture.fromImage("cardPriceBack.png"));
    sprite2.width = 40;
    sprite2.scale.y = sprite2.scale.x;
    sprite2.position.set(sprite.x + 5, sprite.y + (sprite.height - sprite2.height) / 2);
    this.container.addChild(sprite2);
    this.priceField = new BitmapText("", Fonts.GAME_MENU_PRICE);
    this.priceField.anchor = 0.5;
    this.priceField.position.set(sprite.x + sprite.width / 2 + 15, sprite.y + sprite.height / 2 - 3);
    this.container.addChild(this.priceField);
    this.refresh().catch((error) => {
      Logger.warn("Init game actions price cell error:", error);
    });
    this.icon.y -= 20;
  }
  async refresh() {
    let price = await this.config.getPrice(true);
    this.priceField.text = (price > 0 ? price : "+" + MathUtils.nbrToStr(Math.abs(price))).toString();
    this.priceField.tint =
      price < 0
        ? ActionsMenuPriceCell.RETURN_COLOR
        : this.playerData.getCoins() < price
          ? ActionsMenuPriceCell.NOT_ENOUGH_COLOR
          : ActionsMenuPriceCell.ENOUGH_COLOR;
  }
  addListeners() {
    super.addListeners();
    ProcessManager.game.addListener(SceneEvent.REFRESH_SCENE, this.refresh, this);
    this.playerData.addListener(PlayerEvent.REFRESH_COINS, this.refresh, this);
  }
  removeListeners() {
    super.removeListeners();
    ProcessManager.game.removeListener(SceneEvent.REFRESH_SCENE, this.refresh, this);
    this.playerData.removeListener(PlayerEvent.REFRESH_COINS, this.refresh, this);
  }
  destroy() {
    super.destroy();
    this.priceField.destroy();
  }
  static RETURN_COLOR = 10419968;
  static ENOUGH_COLOR = 16569395;
  static NOT_ENOUGH_COLOR = 16528179;
}
