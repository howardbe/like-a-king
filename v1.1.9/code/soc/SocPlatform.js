export class SocPlatform {
  constructor(key, prefix, icon, name, secure = true) {
    this.key = key;
    this.prefix = prefix;
    this.icon = icon;
    this.name = name;
    this.secure = secure;
    SocPlatform.LIST[key] = this;
  }
  static getByKey(key) {
    return this.LIST[key];
  }
  static LIST = {};
  static LOCAL = new SocPlatform("local", "local", "vk_login_icon.png", "local", false);
  static VK = new SocPlatform("vk", "vk", "vk_login_icon.png", "ВКонтакте");
  static VK_TEST = new SocPlatform("vk_test", "vk", "vk_login_icon.png", "ВКонтакте");
  static VK_GLOBAL = new SocPlatform("vk_global", "vk", "vk_login_icon.png", "ВКонтакте");
  static VK_MOBILE = new SocPlatform("vk_mobile", "vk", "vk_login_icon.png", "ВКонтакте");
  static FB = new SocPlatform("fb", "fb", "fb_login_icon.png", "Facebook");
  static FB_MOBILE = new SocPlatform("fb_mobile", "fb", "fb_login_icon.png", "Facebook");
  static FB_TEST = new SocPlatform("fb_test", "fb", "fb_login_icon.png", "Facebook");
  static OK = new SocPlatform("ok", "ok", "ok_login_icon.png", "Одноклассники");
  static OK_TEST = new SocPlatform("ok_test", "ok", "ok_login_icon.png", "Одноклассники");
  static ANDROID = new SocPlatform("android", "a", "", "Android", false);
  static GOOGLE_PLAY = new SocPlatform("gp", "gp", "gp_login_icon.png", "Google Play");
  static GAME_CENTER = new SocPlatform("gc", "gc", "gc_login_icon.png", "Game Center");
}
