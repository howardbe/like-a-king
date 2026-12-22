export class ArrayUtils {
  static getRandom(list, t = false) {
    if (list.length == 0) {
      return null;
    }
    let i = Math.floor(Math.random() * list.length);
    if (i == list.length) {
      i--;
    }
    let result = list[i];
    if (t) {
      list.splice(i, 1);
    }
    return result;
  }
  static remove(list, t) {
    let index = list.indexOf(t);
    return index != -1 && (list.splice(index, 1), true);
  }
  static shuffle(list) {
    let random;
    for (let lastIndex = list.length - 1; lastIndex >= 0; lastIndex--) {
      random = ArrayUtils.getRandom(list);
      list.splice(list.indexOf(random), 1);
      list.push(random);
    }
  }
}
