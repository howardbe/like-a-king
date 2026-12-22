export class ArrayUtils {
  static getRandom(list) {
    if (list.length == 0) {
      return null;
    }
    let unnamed = Math.floor(Math.random() * list.length);
    if (unnamed == list.length) {
      unnamed--;
    }
    return list[unnamed];
  }
  static remove(list, unnamed) {
    let index = list.indexOf(unnamed);
    if (index == -1) {
      return false;
    }
    list.splice(index, 1);
    return true;
  }
  static swapAll(list) {
    let random;
    for (let lastIndex = list.length - 1; lastIndex >= 0; lastIndex--) {
      random = ArrayUtils.getRandom(list);
      list.splice(list.indexOf(random), 1);
      list.push(random);
    }
  }
}
