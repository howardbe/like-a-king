export class UserStatus {
  static ONLINE = 1;
  static IN_GAME = 2;
  static OFFLINE = 3;
}
export class UserStates {
  static async refresh(info) {
    for (let infoItemKey in info) {
      this.list[infoItemKey] = info[infoItemKey];
    }
  }
  static getUser(uid) {
    let listItem = this.list[uid];
    if (listItem) {
      return listItem;
    } else {
      return UserStatus.OFFLINE;
    }
  }
  static list = {};
}
