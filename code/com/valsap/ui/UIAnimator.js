const TweenLite = gsap.TweenLite;
export class UIAnimator {
  constructor(showDelay, animDelay, animTime) {
    this.items = [];
    this.showDelay = showDelay;
    this.animDelay = animDelay;
    this.animTime = animTime;
  }
  add(list) {
    let list2 = [];
    for (let i of list) {
      list2.push(new UIAnimatorItem(i));
    }
    this.items.push(list2);
  }
  remove(list) {
    let itemItem;
    let item;
    for (let length = this.items.length; length >= 0; length--) {
      item = this.items[length];
      for (let length2 = item.length; length2 >= 0; length2--) {
        itemItem = item[length2];
        if (list.indexOf(itemItem.item)) {
          itemItem.setDefault();
          item.splice(length2, 1);
        }
      }
      if (!item.length) {
        this.items.splice(length, 1);
      }
    }
  }
  play(e) {
    let item;
    let showDelay = this.showDelay;
    for (let index = 0; index < this.items.length; index++) {
      item = this.items[index];
      for (let itemItem of item) {
        itemItem.showAnim(showDelay, this.animTime);
      }
      if (index != this.items.length - 1) {
        showDelay += this.animDelay;
      }
    }
    if (e) {
      this.completeTimer = setTimeout(e, (showDelay + this.animTime) * 1000);
    }
  }
  stop() {
    for (let item of this.items) {
      for (let itemItem of item) {
        itemItem.setDefault();
      }
    }
    clearTimeout(this.completeTimer);
  }
}
export class UIAnimatorItem {
  constructor(item) {
    this.item = item;
  }
  init() {
    this.scaleX = this.item.scale.x;
    this.scaleY = this.item.scale.y;
    this.alpha = this.item.alpha;
    this.x = this.item.x;
    this.y = this.item.y;
  }
  showAnim(e, animTime) {
    this.init();
    this.item.alpha = 0;
    TweenLite.to(this.item.scale, animTime, {
      delay: e,
      bezier: [
        {
          x: 1,
          y: 1,
        },
        {
          x: 1.1,
          y: 1.1,
        },
        {
          x: 1,
          y: 1,
        },
      ],
    });
    TweenLite.to(this.item, animTime, {
      delay: e,
      alpha: this.alpha,
    });
    TweenLite.to(this.item, animTime, {
      delay: e,
      bezier: [
        {
          y: this.y - 20,
        },
        {
          y: this.y,
        },
      ],
    });
  }
  setDefault() {
    TweenLite.killTweensOf(this.item);
    TweenLite.killTweensOf(this.item.scale);
    this.item.scale.set(this.scaleX, this.scaleY);
    this.item.position.set(this.x, this.y);
    this.item.alpha = this.alpha;
  }
}
