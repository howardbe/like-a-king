export class LoggerMode {
  static DEBUG = 1;
  static WARN = 2;
  static INACTIVE = 3;
}
export class Logger {
  static init(mode, prefix) {
    this.mode = mode;
    this.prefix = prefix;
  }
  static log(...unnamed) {
    if (Logger.mode == LoggerMode.DEBUG) {
      Logger.make(unnamed).catch((error) => {
        console.error("Logger error:", error);
      });
    }
  }
  static warn(...unnamed) {
    if (Logger.mode != LoggerMode.INACTIVE) {
      Logger.make(unnamed).catch((error) => {
        console.error("Logger error:", error);
      });
    }
  }
  static async make(...action) {
    let value = this.prefix + " :";
    for (let actionItemItem of action[0]) {
      if (!actionItemItem) {
        continue;
      }
      value += " " + actionItemItem.toString();
    }
    console.log(value);
  }
  static mode = LoggerMode.INACTIVE;
}
