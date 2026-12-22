import { Button } from "../../../com/valsap/ui/Button.js";
import { UIComEvent } from "../../../../../code/com/valsap/ui/UIComEvent.js";
import { GameActionMode } from "../../../game/manage/GameActionMode.js";
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const Container = PIXI.Container;
export class ActionsMenuCell extends Container {
  constructor(playerData, config, targetTile, callback) {
    super();
    this.playerData = playerData;
    this.config = config;
    this.targetTile = targetTile;
    this.callback = callback;
    this.container = new Container();
    if (config.action.equals(GameActionMode.BUILD) && config.structure.unit) {
      this.container.addChild(new Sprite(Texture.fromImage("gameActionsMenuCellAttack.png")));
    } else {
      this.container.addChild(new Sprite(Texture.fromImage("gameActionsMenuCellBase.png")));
    }
    this.icon = new Sprite(Texture.fromImage(this.config.getIcon()));
    this.icon.anchor.set(0.5, 0.5);
    this.icon.position.set(this.container.width / 2, this.container.height / 2);
    this.container.addChild(this.icon);
    this.button = new Button(this.container);
    this.button.attachSound("snd_clickBase");
    this.addChild(this.button.view);
    this.addListeners();
  }
  addListeners() {
    this.button.addListener(UIComEvent.TAP, this.onTap, this);
  }
  removeListeners() {
    this.button.removeListener(UIComEvent.TAP, this.onTap, this);
  }
  onTap() {
    this.callback(this.config, this.targetTile);
  }
  destroy() {
    this.removeListeners();
    this.button.destroy();
    delete this.button;
    delete this.callback;
    delete this.playerData;
  }
}
