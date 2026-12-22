import { Fonts } from "../../../../../collections/fonts/Fonts.js";
import { PlayerEvent } from "../../../../events/PlayerEvent.js";
import { GameItemAsset } from "../GameItemAsset.js";
import { MathUtils } from "../../../../../com/valsap/utils/MathUtils.js";
const BitmapText = PIXI.extras.BitmapText;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const Container = PIXI.Container;
export class GameItemCoinsPane extends GameItemAsset {
  async init() {
    this.playerData = this.item.owner;
    this.container = new Container();
    let sprite = new Sprite(Texture.fromImage("gameUICastleCoinsBack.png"));
    sprite.anchor.set(0.5, 0.5);
    this.container.addChild(sprite);
    this.icon = new Sprite(Texture.fromImage("cardPriceBack.png"));
    this.icon.anchor.set(0.5, 0.5);
    this.icon.width = 36;
    this.icon.scale.y = this.icon.scale.x;
    this.icon.x = -sprite.width / 2 + 10;
    this.icon.y = 0;
    this.container.addChild(this.icon);
    this.resourceField = new BitmapText("0", Fonts.GAME_UI_CASTLE_GOLD);
    this.resourceField.x = this.icon.x + this.icon.width / 2 + 5;
    this.resourceField.y = -this.resourceField.textHeight / 2 - 5;
    this.container.addChild(this.resourceField);
    this.item.addChild(this.container);
    this.container.y = -48;
    this.playerData.addListener(PlayerEvent.REFRESH_COINS, this.refresh, this);
    await this.refresh();
  }
  async refresh() {
    this.resourceField.text = MathUtils.nbrToStr(this.playerData.getCoins());
  }
  destroy() {
    this.playerData.removeListener(PlayerEvent.REFRESH_COINS, this.refresh, this);
    this.item.removeChild(this.container);
    super.destroy();
  }
}
