export class MathUtils {
  static sinD(e) {
    return Math.sin(e * (Math.PI / 180));
  }
  static asinD(e) {
    return Math.sin(e * (Math.PI / 180));
  }
  static cosD(e) {
    return Math.cos(e * (Math.PI / 180));
  }
  static acosD(e) {
    return Math.acos(e) * (180 / Math.PI);
  }
  static tanD(e) {
    return Math.tan(e * (Math.PI / 180));
  }
  static atan2D(dy, dx) {
    return Math.atan2(dy, dx) * (180 / Math.PI);
  }
  static angleOfLine(e, t, i, s) {
    return this.atan2D(s - t, i - e);
  }
  static fraction(e) {
    if (e > 0) {
      return e - Math.floor(e);
    } else {
      return Math.ceil(e) - e;
    }
  }
  static clip(e, t, i) {
    return Math.min(Math.max(e, t), i);
  }
  static roundTo(e, t) {
    let i = Math.pow(10, t);
    return Math.round(e / i) * i;
  }
  static random(e, t) {
    return Math.floor(Math.random() * (t - e + 1)) + e;
  }
  static dAngleRadian(e, t) {
    let value = e - t;
    if (value > Math.PI) {
      value = -Math.PI * 2 + value;
    } else if (value < -Math.PI) {
      value = Math.PI * 2 + value;
    }
    return value;
  }
  static dAngleDegree(e, t) {
    let value = e - t;
    if (value > 180) {
      value = -360 + value;
    } else if (value < -180) {
      value = 360 + value;
    }
    return value;
  }
  static normalizeRadian(e) {
    if (e > Math.PI) {
      e = -Math.PI;
    } else if (e < -Math.PI) {
      e = Math.PI;
    }
    return e;
  }
  static toDegree(e) {
    return (e / Math.PI) * 180;
  }
  static toRadian(e) {
    return (e / 180) * Math.PI;
  }
  static bitIsAvailable(e, t) {
    return Boolean(t & (1 << e));
  }
  static nbrToStr(e, t = false) {
    let i = "";
    let list = Math.abs(e).toString();
    let text = "";
    if (t) {
      let e = 0;
      for (let length = list.length; length > 0 && list[length] == "0"; length--) {
        e++;
      }
      e = Math.floor(e / 3);
      if (e == 1) {
        text = "K";
      } else if (e == 2) {
        text = "M";
      } else if (e == 3) {
        text = "B";
      }
      list = list.slice(0, list.length - 1 - e * 3);
    }
    let index = list.indexOf(".");
    let r = index != -1 ? list.slice(index, list.length) : "";
    list = index != -1 ? list.slice(0, index) : list;
    let count = 0;
    for (let lastIndex = list.length - 1; lastIndex >= 0; lastIndex--) {
      if (count == 2 && lastIndex != 0) {
        count = 0;
        i = "," + list[lastIndex] + i;
      } else {
        i = list[lastIndex] + i;
        count++;
      }
    }
    return (e < 0 ? "-" : "") + i + r + text;
  }
  static convertRectToScale(point, t) {
    point.x *= t;
    point.y *= t;
    point.width *= t;
    point.height *= t;
  }
}
