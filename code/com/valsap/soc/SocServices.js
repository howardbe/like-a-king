export class SocServices {
  async connect() {
    this._isActive = isActiveServices();
    return (
      !!this._isActive &&
      new Promise((resolve) => {
        connectServices((t) => {
          if (t) {
            this._userData = new SocServicesUser(t);
            resolve(true);
          } else {
            this._isActive = false;
            resolve(false);
          }
        });
      })
    );
  }
  async disconnect() {
    return (
      !!this._isActive &&
      new Promise((resolve) => {
        disconnectServices(resolve);
      })
    );
  }
  async unlockAchievement(e) {
    return (
      !!this._isActive &&
      new Promise((resolve) => {
        unlockAchievement(e, resolve);
      })
    );
  }
  async incrementAchievement(e, t) {
    return (
      !!this._isActive &&
      new Promise((resolve) => {
        incrementAchievement(e, t, resolve);
      })
    );
  }
  async showAchievements() {
    return (
      !!this._isActive &&
      new Promise((resolve) => {
        showAchievements(resolve);
      })
    );
  }
  async submitScore(e, t) {
    return (
      !!this._isActive &&
      new Promise((resolve) => {
        submitScore(e, t, resolve);
      })
    );
  }
  async getScore(e) {
    if (this._isActive) {
      return new Promise((resolve) => {
        getScore(e, resolve);
      });
    } else {
      return 0;
    }
  }
  async showLeaderBoard(e) {
    return (
      !!this._isActive &&
      new Promise((resolve) => {
        showLeaderBoard(e, resolve);
      })
    );
  }
  get userData() {
    return this._userData;
  }
  get isActive() {
    return this._isActive;
  }
}
export class SocServicesUser {
  constructor(e) {
    this._id = e.id;
    this._name = e.name;
    this._title = e.title;
    this._iconSmall = e.iconSmall;
    this._iconLarge = e.iconLarge;
  }
  get id() {
    return this._id;
  }
  get name() {
    return this._name;
  }
  get title() {
    return this._title;
  }
  get iconSmall() {
    return this._iconSmall;
  }
  get iconLarge() {
    return this._iconLarge;
  }
}
