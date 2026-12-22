import { SocUser } from "./SocUser.js";
import { SocProvider } from "./SocProvider.js";
import { Logger } from "../utils/Logger.js";
export class SocData {
  constructor() {
    this.data = {};
  }
  async init() {
    if (!SocProvider.isSecure()) {
      this.friendsToInvite = [];
      this.friendsInApp = [];
      this.friends = [];
      this.data[SocProvider.NOT_SECURE_USER_ID] = new SocUser(SocProvider.NOT_SECURE_USER_ID, {});
      return;
    }
    await new Promise((resolve) => {
      getFriends((friends) => {
        this.friends = friends;
        resolve();
      });
    });
    await new Promise((resolve2) => {
      getFriendsInApp((friendsInApp) => {
        this.friendsInApp = friendsInApp;
        resolve2();
      });
    });
    this.friendsToInvite = [];
    for (let friend of this.friends) {
      if (this.friendsInApp.indexOf(friend) == -1) {
        this.friendsToInvite.push(friend);
      }
    }
    let e = this.friends.concat([SocProvider.id]);
    await this.getUsers(e);
  }
  async getUsers(list) {
    return new Promise((resolve) => {
      for (let lastIndex = list.length - 1; lastIndex >= 0; lastIndex--) {
        if (this.data[list[lastIndex]]) {
          list.splice(lastIndex, 1);
        }
      }
      if (!list.length) {
        resolve(this.data);
        return;
      }
      let count = 0;
      let list2 = [];
      let count2 = 0;
      for (let index = 0; index < list.length; index++) {
        list2.push(list[index]);
        count++;
        if (count >= SocProvider.platform.limitUsers || index == list.length - 1) {
          count2++;
          SocProvider.queue.push(getUsersInfo, list2, (e) => {
            count2--;
            for (let t in e) {
              this.data[t] = new SocUser(t, e[t]);
            }
            if (!count2) {
              resolve(this.data);
            }
          });
          list2 = [];
          count = 0;
        }
      }
    });
  }
  async getOwner() {
    if (this.owner) {
      return this.owner;
    }
    let user = await this.getUser(SocProvider.id);
    this.owner = user;
    return user;
  }
  async getUser(id) {
    return (
      this.data[id] ||
      (await this.getUsers([id]).catch((error) => Logger.warn("Error getting user by id:", id, error)), this.data[id])
    );
  }
}
