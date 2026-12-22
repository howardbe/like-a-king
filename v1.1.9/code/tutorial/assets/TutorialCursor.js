const Sprite = PIXI.Sprite;
const Texture = PIXI.Texture;
const TweenLite = gsap.TweenLite;
export class TutorialCursor {
  constructor(container) {
    this.container = container;
    this.skin = new Sprite(Texture.fromImage("tutorialHand.png"));
    this.skin.anchor.set(0.5, 0.1);
    this.skin.alpha = 0;
  }
  showClickBottom(point) {
    this.showClick(point);
    this.skin.y += 100;
    this.animatePressBottom();
  }
  showClickTop(point) {
    this.skin.rotation = Math.PI;
    this.showClick(point);
    this.skin.y -= 100;
    this.animatePressTop();
  }
  showClick(position) {
    this.position = position;
    this.skin.position.set(position.x, position.y);
    this.show();
  }
  animatePressTop() {
    TweenLite.to(this.skin.scale, TutorialCursor.TIME_TO_PRESS, {
      bezier: {
        values: [
          {
            x: 1.1,
            y: 0.9,
          },
          {
            x: 1,
            y: 1,
          },
        ],
      },
      onComplete: this.animatePressTop.bind(this),
    });
    TweenLite.to(this.skin, TutorialCursor.TIME_TO_PRESS, {
      bezier: {
        values: [
          {
            y: this.position.y,
          },
          {
            y: this.position.y - 40,
          },
        ],
      },
    });
  }
  animatePressBottom() {
    TweenLite.to(this.skin.scale, TutorialCursor.TIME_TO_PRESS, {
      bezier: {
        values: [
          {
            x: 1.1,
            y: 0.9,
          },
          {
            x: 1,
            y: 1,
          },
        ],
      },
      onComplete: this.animatePressBottom.bind(this),
    });
    TweenLite.to(this.skin, TutorialCursor.TIME_TO_PRESS, {
      bezier: {
        values: [
          {
            y: this.position.y,
          },
          {
            y: this.position.y + 40,
          },
        ],
      },
    });
  }
  showMove(point, point2) {
    let dx = point2.x - point.x;
    let dy = point2.y - point.y;
    if (!this.line) {
      this.line = new Sprite(Texture.fromImage("tutorialLine.png"));
      this.line.rotation = Math.atan2(dy, dx);
      this.line.position.set(point.x, point.y);
    }
    this.skin.position.set(point.x, point.y + 100);
    this.skin.alpha = this.line.alpha = 0;
    this.line.width = 1;
    this.show();
    TweenLite.to(this.skin, TutorialCursor.TIME_TO_PRESS / 4, {
      y: point.y,
    });
    let unnamed = TutorialCursor.TIME_TO_PRESS / 4;
    TweenLite.to(this.skin.scale, TutorialCursor.TIME_TO_PRESS / 2, {
      delay: unnamed,
      bezier: {
        values: [
          {
            x: 1.1,
            y: 0.9,
          },
          {
            x: 1,
            y: 1,
          },
        ],
      },
    });
    unnamed += TutorialCursor.TIME_TO_PRESS;
    let distance = Math.sqrt(dx * dx + dy * dy);
    let value = (TutorialCursor.MOVE_TIME * distance) / 100;
    TweenLite.to(this.skin, value, {
      delay: unnamed,
      x: point2.x,
      y: point2.y,
    });
    TweenLite.to(this.line, value, {
      delay: unnamed,
      alpha: 1,
      width: distance,
    });
    unnamed += value;
    TweenLite.to(this.line, TutorialCursor.TIME_TO_PRESS / 2, {
      delay: unnamed,
      alpha: 0,
    });
    TweenLite.to(this.skin.scale, TutorialCursor.TIME_TO_PRESS / 2, {
      delay: unnamed,
      bezier: {
        values: [
          {
            x: 1.1,
            y: 0.9,
          },
          {
            x: 1,
            y: 1,
          },
        ],
      },
    });
    unnamed += TutorialCursor.TIME_TO_PRESS / 2;
    TweenLite.to(this.skin, TutorialCursor.TIME_TO_PRESS / 4, {
      delay: unnamed,
      y: point2.y + 100,
      alpha: 0,
    });
    unnamed += 3;
    this.timer = setTimeout(this.showMove.bind(this), unnamed * 1000, point, point2);
  }
  show() {
    this.isShow = true;
    if (this.line) {
      this.container.addChild(this.line);
    }
    this.container.addChild(this.skin);
    TweenLite.to(this.skin, TutorialCursor.TIME_TO_SHOW, {
      alpha: 1,
    });
  }
  hide() {
    if (!this.isShow) {
      return;
    }
    this.isShow = false;
    if (this.line) {
      this.container.removeChild(this.line);
    }
    this.container.removeChild(this.skin);
  }
  destroy() {
    if (this.destroyed) {
      return;
    }
    this.destroyed = true;
    this.hide();
    clearTimeout(this.timer);
    TweenLite.killTweensOf(this);
    TweenLite.killTweensOf(this.skin);
    TweenLite.killTweensOf(this.skin.scale);
    this.skin.destroy();
    if (this.line) {
      TweenLite.killTweensOf(this.line);
      this.line.destroy();
    }
  }
  static MOVE_TIME = 0.3;
  static TIME_TO_SHOW = 0.2;
  static TIME_TO_PRESS = 0.6;
}
