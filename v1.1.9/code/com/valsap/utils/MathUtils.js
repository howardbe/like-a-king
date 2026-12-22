export class MathUtils {
  static sinD(unnamed) {
    return Math.sin(unnamed * (Math.PI / 180));
  }
  static asinD(unnamed) {
    return Math.sin(unnamed * (Math.PI / 180));
  }
  static cosD(unnamed) {
    return Math.cos(unnamed * (Math.PI / 180));
  }
  static acosD(unnamed) {
    return Math.acos(unnamed) * (180 / Math.PI);
  }
  static tanD(unnamed) {
    return Math.tan(unnamed * (Math.PI / 180));
  }
  static atan2D(dy, dx) {
    return Math.atan2(dy, dx) * (180 / Math.PI);
  }
  static angleOfLine(unnamed, unnamed2, unnamed3, unnamed4) {
    return this.atan2D(unnamed4 - unnamed2, unnamed3 - unnamed);
  }
  static fraction(unnamed) {
    if (unnamed > 0) {
      return unnamed - Math.floor(unnamed);
    } else {
      return Math.ceil(unnamed) - unnamed;
    }
  }
  static clip(unnamed, unnamed2, unnamed3) {
    return Math.min(Math.max(unnamed, unnamed2), unnamed3);
  }
  static roundTo(unnamed, unnamed2) {
    let unnamed3 = Math.pow(10, unnamed2);
    return Math.round(unnamed / unnamed3) * unnamed3;
  }
  static random(unnamed, unnamed2) {
    return Math.floor(Math.random() * (unnamed2 - unnamed + 1)) + unnamed;
  }
  static dAngleRadian(unnamed, unnamed2) {
    let value = unnamed - unnamed2;
    if (value > Math.PI) {
      value = -Math.PI * 2 + value;
    } else if (value < -Math.PI) {
      value = Math.PI * 2 + value;
    }
    return value;
  }
  static dAngleDegree(unnamed, unnamed2) {
    let value = unnamed - unnamed2;
    if (value > 180) {
      value = -360 + value;
    } else if (value < -180) {
      value = 360 + value;
    }
    return value;
  }
  static normalizeRadian(unnamed) {
    if (unnamed > Math.PI) {
      unnamed = -Math.PI;
    } else if (unnamed < -Math.PI) {
      unnamed = Math.PI;
    }
    return unnamed;
  }
  static toDegree(unnamed) {
    return (unnamed / Math.PI) * 180;
  }
  static toRadian(unnamed) {
    return (unnamed / 180) * Math.PI;
  }
  static bitIsAvailable(unnamed, unnamed2) {
    return Boolean(unnamed2 & (1 << unnamed));
  }
  static nbrToStr(unnamed) {
    let unnamed2 = "";
    let list = unnamed.toString();
    let index = list.indexOf(".");
    let unnamed3 = index != -1 ? list.slice(index, list.length) : "";
    list = index != -1 ? list.slice(0, index) : list;
    let count = 0;
    for (let lastIndex = list.length - 1; lastIndex >= 0; lastIndex--) {
      if (count == 2 && lastIndex != 0) {
        count = 0;
        unnamed2 = "," + list[lastIndex] + unnamed2;
      } else {
        unnamed2 = list[lastIndex] + unnamed2;
        count++;
      }
    }
    return unnamed2 + unnamed3;
  }
  static convertRectToScale(point, unnamed) {
    point.x *= unnamed;
    point.y *= unnamed;
    point.width *= unnamed;
    point.height *= unnamed;
  }
}
