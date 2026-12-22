import { Logger, LoggerMode } from "./com/valsap/utils/Logger.js";
import { InitManager } from "./main/InitManager.js";
class MainInternal {
  constructor() {
    Logger.init(LoggerMode.WARN, "Client");
    new InitManager().start().catch();
  }
}
new MainInternal();
