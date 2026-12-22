export class SocPlatform {
  constructor(key, prefix, icon, name, limitUsers, limitRequests, achievements) {
    this.key = key;
    this.prefix = prefix;
    this.icon = icon;
    this.name = name;
    this.limitUsers = limitUsers;
    this.limitRequests = limitRequests;
    this.achievements = achievements;
    SocPlatform.list[key] = this;
  }
  static add(key, prefix, icon, name, limitUsers, limitRequests, achievements) {
    new SocPlatform(key, prefix, icon, name, limitUsers, limitRequests, achievements);
  }
  static getByKey(platform) {
    return this.list[platform];
  }
  static list = {};
}
