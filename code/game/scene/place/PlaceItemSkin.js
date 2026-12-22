const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
export class PlaceItemSkin {
  constructor(target, structure, color) {
    this.target = target;
    this.textures = structure.place;
    this.color = color;
  }
  refreshGraph(list) {
    let border = PlaceItemSkin.BORDERS[this.color];
    let overlay = PlaceItemSkin.OVERLAYS[this.color];
    if (list.length) {
      if ((list[1] && list[6]) || (list[4] && list[3])) {
        if (this.parseFragment(this.textures.full[this.cellIndex], overlay[8], border[12], [1, 6], [3, 4], list)) {
          return;
        }
        if (this.parseFragment(this.textures.full[this.cellIndex], overlay[8], border[13], [3, 4], [1, 6], list)) {
          return;
        }
        if (this.parseFragment(this.textures.full[this.cellIndex], overlay[8], border[8], [3, 4], [6], list)) {
          return;
        }
        if (this.parseFragment(this.textures.full[this.cellIndex], overlay[8], border[9], [3, 4], [1], list)) {
          return;
        }
        if (this.parseFragment(this.textures.full[this.cellIndex], overlay[8], border[10], [1, 6], [3], list)) {
          return;
        }
        if (this.parseFragment(this.textures.full[this.cellIndex], overlay[8], border[11], [1, 6], [4], list)) {
          return;
        }
        this.addFragment(this.textures.full[this.cellIndex], overlay[8], null, overlay[9]);
      } else if (list[1] || list[6] || list[4] || list[3]) {
        if (this.parseFragment(this.textures.border[0], overlay[0], border[0], [4, 6], [1, 3], list)) {
          return;
        }
        if (this.parseFragment(this.textures.border[1], overlay[1], border[1], [3, 6], [1, 4], list)) {
          return;
        }
        if (this.parseFragment(this.textures.border[2], overlay[2], border[2], [1, 3], [4, 6], list)) {
          return;
        }
        if (this.parseFragment(this.textures.border[3], overlay[3], border[3], [1, 4], [3, 6], list)) {
          return;
        }
        if (this.parseFragment(this.textures.border[4], overlay[4], border[4], [6], [1, 3, 4], list)) {
          return;
        }
        if (this.parseFragment(this.textures.border[5], overlay[5], border[5], [3], [1, 4, 6], list)) {
          return;
        }
        if (this.parseFragment(this.textures.border[6], overlay[6], border[6], [1], [3, 6, 4], list)) {
          return;
        }
        if (this.parseFragment(this.textures.border[7], overlay[7], border[7], [4], [1, 3, 6], list)) {
          return;
        }
      } else {
        this.addFragment(this.textures.full[this.cellIndex], overlay[8], null, overlay[9]);
      }
    }
  }
  initCell() {
    let value =
      this.target.guide.x +
      1 -
      Math.floor((this.target.guide.x + 1) / PlaceItemSkin.GRID_SIZE) * PlaceItemSkin.GRID_SIZE;
    let value2 =
      this.target.guide.y +
      1 -
      Math.floor((this.target.guide.y + 1) / PlaceItemSkin.GRID_SIZE) * PlaceItemSkin.GRID_SIZE;
    if (value2) {
      if (value2 == 1) {
        if (value) {
          if (value == 1) {
            this.cellIndex = 3;
          } else if (value == 2) {
            this.cellIndex = 0;
          } else if (value == 3) {
            this.cellIndex = 1;
          }
        } else {
          this.cellIndex = 2;
        }
      } else if (value2 == 2) {
        if (value) {
          if (value == 1) {
            this.cellIndex = 1;
          } else if (value == 2) {
            this.cellIndex = 3;
          } else if (value == 3) {
            this.cellIndex = 2;
          }
        } else {
          this.cellIndex = 0;
        }
      } else if (value2 == 3) {
        if (value) {
          if (value == 1) {
            this.cellIndex = 2;
          } else if (value == 2) {
            this.cellIndex = 0;
          } else if (value == 3) {
            this.cellIndex = 1;
          }
        } else {
          this.cellIndex = 3;
        }
      }
    } else if (value) {
      if (value == 1) {
        this.cellIndex = 1;
      } else if (value == 2) {
        this.cellIndex = 2;
      } else if (value == 3) {
        this.cellIndex = 3;
      }
    } else {
      this.cellIndex = 0;
    }
  }
  parseFragment(borderItem, overlayItem, borderItem2, list, list2, list3) {
    for (let index = 0; index < list3.length; index++) {
      if (!list3[index] && list.indexOf(index) != -1) {
        return false;
      }
      if (list3[index] && list2.indexOf(index) != -1) {
        return false;
      }
    }
    this.addFragment(borderItem, overlayItem, borderItem2);
    return true;
  }
  addFragment(fullItem, overlayItem, a, overlayItem2) {
    let r = Texture.fromImage(fullItem);
    if (this.skin) {
      this.skin.texture = r;
    } else {
      this.skin = new Sprite(r);
      this.skin.anchor.set(0.5, 0.5);
      this.target.addChild(this.skin);
    }
    r = Texture.fromImage(overlayItem);
    if (this.overlay) {
      this.overlay.texture = r;
    } else {
      this.overlay = new Sprite(r);
      this.overlay.anchor.set(0.5, 0.5);
      this.target.addChild(this.overlay);
    }
    if (a) {
      if (!this.borders) {
        this.borders = new Sprite(r);
        this.borders.anchor.set(0.5, 0.5);
        this.target.addChild(this.borders);
      }
      this.borders.visible = true;
      r = Texture.fromImage(a);
      this.borders.texture = r;
    } else if (this.borders) {
      this.borders.texture = PIXI.Texture.EMPTY;
      this.borders.visible = false;
    }
  }
  clearCurrent() {
    this.target.removeChildren();
  }
  destroy() {
    this.clearCurrent();
    delete this.target;
  }
  static OVERLAYS = {
    0: [
      "landscapeColorOverlay_0_1.png",
      "landscapeColorOverlay_0_2.png",
      "landscapeColorOverlay_0_3.png",
      "landscapeColorOverlay_0_4.png",
      "landscapeColorOverlay_0_5.png",
      "landscapeColorOverlay_0_6.png",
      "landscapeColorOverlay_0_7.png",
      "landscapeColorOverlay_0_8.png",
      "landscapeColorOverlay_0_9.png",
    ],
    1: [
      "landscapeColorOverlay_1_1.png",
      "landscapeColorOverlay_1_2.png",
      "landscapeColorOverlay_1_3.png",
      "landscapeColorOverlay_1_4.png",
      "landscapeColorOverlay_1_5.png",
      "landscapeColorOverlay_1_6.png",
      "landscapeColorOverlay_1_7.png",
      "landscapeColorOverlay_1_8.png",
      "landscapeColorOverlay_1_9.png",
    ],
    2: [
      "landscapeColorOverlay_2_1.png",
      "landscapeColorOverlay_2_2.png",
      "landscapeColorOverlay_2_3.png",
      "landscapeColorOverlay_2_4.png",
      "landscapeColorOverlay_2_5.png",
      "landscapeColorOverlay_2_6.png",
      "landscapeColorOverlay_2_7.png",
      "landscapeColorOverlay_2_8.png",
      "landscapeColorOverlay_2_9.png",
    ],
    3: [
      "landscapeColorOverlay_3_1.png",
      "landscapeColorOverlay_3_2.png",
      "landscapeColorOverlay_3_3.png",
      "landscapeColorOverlay_3_4.png",
      "landscapeColorOverlay_3_5.png",
      "landscapeColorOverlay_3_6.png",
      "landscapeColorOverlay_3_7.png",
      "landscapeColorOverlay_3_8.png",
      "landscapeColorOverlay_3_9.png",
    ],
  };
  static BORDERS = {
    0: [
      "cellBorder_0_1.png",
      "cellBorder_0_2.png",
      "cellBorder_0_3.png",
      "cellBorder_0_4.png",
      "cellBorder_0_5.png",
      "cellBorder_0_6.png",
      "cellBorder_0_7.png",
      "cellBorder_0_8.png",
      "cellBorder_0_9.png",
      "cellBorder_0_10.png",
      "cellBorder_0_11.png",
      "cellBorder_0_12.png",
      "cellBorder_0_13.png",
      "cellBorder_0_14.png",
    ],
    1: [
      "cellBorder_1_1.png",
      "cellBorder_1_2.png",
      "cellBorder_1_3.png",
      "cellBorder_1_4.png",
      "cellBorder_1_5.png",
      "cellBorder_1_6.png",
      "cellBorder_1_7.png",
      "cellBorder_1_8.png",
      "cellBorder_1_9.png",
      "cellBorder_1_10.png",
      "cellBorder_1_11.png",
      "cellBorder_1_12.png",
      "cellBorder_1_13.png",
      "cellBorder_1_14.png",
    ],
    2: [
      "cellBorder_2_1.png",
      "cellBorder_2_2.png",
      "cellBorder_2_3.png",
      "cellBorder_2_4.png",
      "cellBorder_2_5.png",
      "cellBorder_2_6.png",
      "cellBorder_2_7.png",
      "cellBorder_2_8.png",
      "cellBorder_2_9.png",
      "cellBorder_2_10.png",
      "cellBorder_2_11.png",
      "cellBorder_2_12.png",
      "cellBorder_2_13.png",
      "cellBorder_2_14.png",
    ],
    3: [
      "cellBorder_3_1.png",
      "cellBorder_3_2.png",
      "cellBorder_3_3.png",
      "cellBorder_3_4.png",
      "cellBorder_3_5.png",
      "cellBorder_3_6.png",
      "cellBorder_3_7.png",
      "cellBorder_3_8.png",
      "cellBorder_3_9.png",
      "cellBorder_3_10.png",
      "cellBorder_3_11.png",
      "cellBorder_3_12.png",
      "cellBorder_3_13.png",
      "cellBorder_3_14.png",
    ],
  };
  static GRID_SIZE = 4;
}
