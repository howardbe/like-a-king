const Container = PIXI.Container;
const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class WaitingMenuUsersBlock extends Container {
  async create(unnamed) {
    const value = 340;
    let sprite;
    this.icons = [];
    let sprite2;
    for (let index = 0; index < unnamed; index++) {
      sprite = new Sprite(Texture.fromImage("game_info_crownEmpty.png"));
      sprite.anchor.set(0.5, 0.5);
      sprite.position.set(index * value - (unnamed * value) / 2 + value / 2, 100);
      this.addChild(sprite);
      sprite2 = new Sprite(Texture.fromImage(WaitingMenuUsersBlock.ICONS_INSTANCES[index]));
      sprite2.anchor.set(0.5, 0.5);
      sprite2.position.set(sprite.x, sprite.y);
      sprite2.alpha = 0;
      this.addChild(sprite2);
      this.icons.push(sprite2);
    }
  }
  update(length) {
    for (let index = 0; index < this.icons.length; index++) {
      this.icons[index].alpha = index == 0 || index < length ? 1 : 0;
    }
  }
  destroy() {
    this.removeChildren();
    delete this.icons;
  }
  static ICONS_INSTANCES = [
    "game_info_crown_0.png",
    "game_info_crown_1.png",
    "game_info_crown_1.png",
    "game_info_crown_1.png",
  ];
}
