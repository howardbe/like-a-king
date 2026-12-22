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
  static log(...e) {
    if (Logger.mode == LoggerMode.DEBUG) {
      Logger.make(e)
        .then((e) => console.info(e))
        .catch((error) => {
          console.error("Logger error:", error);
        });
    }
  }
  static warn(...e) {
    if (Logger.mode != LoggerMode.INACTIVE) {
      Logger.make(e)
        .then((e) => console.error(e))
        .catch((error) => {
          console.error("Logger error:", error);
        });
    }
  }
  static async make(...structure) {
    let value = this.prefix + " :";
    for (let structureItemItem of structure[0]) {
      if (structureItemItem) {
        value += " " + structureItemItem.toString();
      }
    }
    return value;
  }
  static mode = LoggerMode.INACTIVE;
}
