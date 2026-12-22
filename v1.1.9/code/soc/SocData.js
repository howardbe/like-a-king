import { SocUserData } from "./SocUserData.js";
import { SocProvider } from "./SocProvider.js";
export class SocData {
  constructor() {
    this.friendsIds = [];
    this.inGameFriends = [];
    this.inviteableFriends = [];
    this.userGroups = [];
    this.data = [];
  }
  init(callback) {
    SocProvider.queue.push(getFriendsID, null, (friendsIds) => {
      this.friendsIds = friendsIds;
      SocProvider.queue.push(getFriendsInAppID, null, (inGameFriends) => {
        this.inGameFriends = inGameFriends;
        this.inviteableFriends = [];
        let friendsId;
        for (let index = 0; index < this.friendsIds.length; index++) {
          friendsId = this.friendsIds[index];
          if (this.inGameFriends.indexOf(friendsId) == -1) {
            this.inviteableFriends.push(friendsId);
          }
        }
        this.getUsers([SocProvider.uid].concat(this.friendsIds), () => {
          this.isInit = !!this.data[SocProvider.uid];
          callback();
        });
      });
    });
  }
  getUsers(list, callback) {
    for (let lastIndex = list.length - 1; lastIndex >= 0; lastIndex--) {
      if (this.data[list[lastIndex]]) {
        list.splice(lastIndex, 1);
      }
    }
    if (!list.length) {
      callback(this.data);
      return;
    }
    let count = 0;
    let list2 = [];
    let count2 = 0;
    for (let index = 0; index < list.length; index++) {
      list2.push(list[index]);
      count++;
      if (count >= SocData.limitUsers || index == list.length - 1) {
        count2++;
        SocProvider.queue.push(getUsersInfo, list2, (unnamed) => {
          count2--;
          for (let unnamed2 in unnamed) {
            this.data[unnamed2] = new SocUserData(unnamed[unnamed2]);
          }
          if (!count2) {
            callback(this.data);
          }
        });
        list2 = [];
        count = 0;
      }
    }
  }
  getInGameUsers(callback) {
    SocProvider.queue.push(getFriendsInAppID, null, (inGameFriends) => {
      this.inGameFriends = inGameFriends;
      this.inviteableFriends = [];
      let friendsId;
      for (let index = 0; index < this.friendsIds.length; index++) {
        friendsId = this.friendsIds[index];
        if (this.inGameFriends.indexOf(friendsId) == -1) {
          this.inviteableFriends.push(friendsId);
        }
      }
      callback(this.inGameFriends);
    });
  }
  getUserGroups(callback) {
    SocProvider.queue.push(getOwnerGroups, null, (userGroups) => {
      this.userGroups = userGroups;
      callback(userGroups);
    });
  }
  static limitUsers = 100;
}
