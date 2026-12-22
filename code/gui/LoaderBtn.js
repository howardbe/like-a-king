const Container = PIXI.Container;
const NineSlicePlane = PIXI.mesh.NineSlicePlane;
const Texture = PIXI.Texture;
const BitmapText = PIXI.extras.BitmapText;
const TweenLite = gsap.TweenLite;
export class LoaderBtn extends Container {
  constructor(unnamed, btnFont, unnamed2) {
    super();
    let nineSlicePlane = new NineSlicePlane(Texture.fromImage("preloaderButton.png"), 29, 29, 29, 29);
    nineSlicePlane.width = 350;
    nineSlicePlane.height = 120;
    nineSlicePlane.pivot.set(nineSlicePlane.width / 2, nineSlicePlane.height / 2);
    this.addChild(nineSlicePlane);
    let bitmapText = new BitmapText(unnamed, btnFont);
    bitmapText.anchor = 0.5;
    bitmapText.y = -3;
    this.addChild(bitmapText);
    this.interactive = true;
    this.addListener("pointerdown", () => {
      TweenLite.to(this.scale, 0.3, {
        x: 0.9,
        y: 0.9,
      });
    });
    this.addListener("pointertap", () => {
      if (unnamed2) {
        window.location.href = unnamed2;
      } else {
        location.reload();
      }
    });
  }
}
