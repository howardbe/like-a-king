import { GlobalScene } from "../../main/scene/GlobalScene.js";
const Container = PIXI.Container;
const TilingSprite = PIXI.extras.TilingSprite;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
export class TilingBackground extends Container {
  async init(unnamed) {
    await this.clear();
    this.backBorders = new NineSlicePlane(Texture.fromImage(unnamed.border), 16, 16, 16, 16);
    this.addChild(this.backBorders);
    this.backPattern = new TilingSprite(Texture.fromImage(unnamed.back));
    this.backPattern.anchor.set(0.5, 0.5);
    this.addChild(this.backPattern);
    await this.onResize();
  }
  async onResize() {
    if (this.backBorders) {
      this.backBorders.width = GlobalScene.fsWidth;
      this.backBorders.height = GlobalScene.fsHeight;
      this.backBorders.pivot.set(this.backBorders.width / 2, this.backBorders.height / 2);
      this.backPattern.width = GlobalScene.fsWidth - 29;
      this.backPattern.height = GlobalScene.fsHeight - 29;
    }
  }
  async clear() {
    if (this.backBorders) {
      this.removeChild(this.backBorders);
      this.removeChild(this.backPattern);
      delete this.backBorders;
      delete this.backPattern;
    }
  }
  static GREEN = {
    back: "tilingBack_green_backAsset3.png",
    border: "tilingBack_green_backAsset2.png",
    line: "tilingBack_green_backAsset4.png",
    color: 10218779,
  };
  static BLUE = {
    back: "tilingBack_blue_backAsset3.png",
    border: "tilingBack_blue_backAsset2.png",
    line: "tilingBack_blue_backAsset4.png",
    color: 2923519,
  };
  static VIOLET = {
    back: "tilingBack_violet_backAsset3.png",
    border: "tilingBack_violet_backAsset2.png",
    line: "tilingBack_violet_backAsset4.png",
    color: 13785343,
  };
  static WAITING = {
    back: "game_info_blueBack.png",
    border: "tilingBack_blue_backAsset2.png",
    line: "tilingBack_blue_backAsset4.png",
    color: 2923519,
  };
}
