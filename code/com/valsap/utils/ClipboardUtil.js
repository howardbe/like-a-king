import { Logger } from "./Logger.js";
export class ClipboardUtil {
  static async copy(e) {
    let element = document.createElement("textarea");
    element.value = e;
    element.style.top = "0";
    element.style.left = "0";
    element.style.position = "fixed";
    document.body.appendChild(element);
    element.focus();
    element.select();
    try {
      let e = document.execCommand("copy") ? "successful" : "unsuccessful";
      Logger.log("Fallback: Copying text command was " + e);
    } catch (error) {
      Logger.warn("Fallback: Oops, unable to copy", error);
    }
    document.body.removeChild(element);
  }
}
