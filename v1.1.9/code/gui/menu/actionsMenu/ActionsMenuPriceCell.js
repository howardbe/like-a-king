import { ActionsMenuCell } from "./ActionsMenuCell.js";
import { Fonts } from "../../../collections/fonts/Fonts.js";
import { PlayerEvent } from "../../../../../code/game/events/PlayerEvent.js";
import { MathUtils } from "../../../com/valsap/utils/MathUtils.js";
import { Logger } from "../../../com/valsap/utils/Logger.js";
const BitmapText = PIXI.extras.BitmapText;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class ActionsMenuPriceCell extends ActionsMenuCell {
  constructor(playerData, config, targetTile, onAction) {
    super(playerData, config, targetTile, onAction);
    let sprite = new Sprite(Texture.fromImage("gameActionsMenuPriceBack.png"));
    sprite.anchor.set(0.5, 0.5);
    sprite.x = 66;
    sprite.y = 130;
    this.container.addChild(sprite);
    let sprite2 = new Sprite(Texture.fromImage("cardPriceBack.png"));
    sprite2.width = 30;
    sprite2.scale.y = sprite2.scale.x;
    sprite2.anchor.set(0.5, 0.5);
    sprite2.position.set(sprite2.width / 2 + 20, 130);
    this.container.addChild(sprite2);
    this.priceField = new BitmapText("", Fonts.GAME_MENU_PRICE);
    this.priceField.position.set(sprite2.x + sprite2.width / 2 + 5, sprite2.y - this.priceField.textHeight / 2 - 2);
    this.container.addChild(this.priceField);
    this.refresh().catch((error) => {
      Logger.warn("Init game actions price cell error:", error);
    });
  }
  async refresh() {
    let price = await this.config.getPrice(true);
    this.priceField.text = (price > 0 ? price : "+" + MathUtils.nbrToStr(Math.abs(price))).toString();
    if (price < 0) {
      this.priceField.tint = ActionsMenuPriceCell.RETURN_COLOR;
    } else {
      this.priceField.tint =
        this.playerData.getCoins() < price ? ActionsMenuPriceCell.NOT_ENOUGH_COLOR : ActionsMenuPriceCell.ENOUGH_COLOR;
    }
  }
  addListeners() {
    super.addListeners();
    this.playerData.addListener(PlayerEvent.REFRESH_COINS, this.refresh, this);
  }
  removeListeners() {
    super.removeListeners();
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
