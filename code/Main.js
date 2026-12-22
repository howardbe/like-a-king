import { Logger, LoggerMode } from "./com/valsap/utils/Logger.js";
import { Config } from "./collections/Config.js";
import { InitManager } from "./main/InitManager.js";
import { AppScene } from "./main/scene/AppScene.js";
import { SocPlatform } from "./com/valsap/soc/SocPlatform.js";
import { SocProvider } from "./com/valsap/soc/SocProvider.js";
export class Main {
  async init(e, container, baseConfig) {
    Logger.init(LoggerMode.WARN, "Client");
    Logger.log("application has created");
    SocPlatform.add("local", "loc", "vk_login_icon", "local", 100, 3, false);
    SocPlatform.add("yandex", "ya", "", "Yandex", 100, 3, false);
    SocPlatform.add("poki", "poki", "", "Poki", 100, 3, false);
    await SocProvider.init(baseConfig);
    await Config.init(baseConfig);
    await AppScene.instance.init(container);
    await new InitManager().start(e);
  }
}
