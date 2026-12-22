const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class DisplayUtils {
  static async makeMappedContainer(list, size) {
    let sprite;
    let container = new Container();
    let o = 0;
    for (let i of list) {
      sprite = new Sprite(Texture.fromImage(i));
      sprite.x = o;
      sprite.scale.set(1 + (1 - size) / size);
      o += sprite.width;
      container.addChild(sprite);
    }
    return container;
  }
}
