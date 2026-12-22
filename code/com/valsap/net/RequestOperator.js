import { Logger } from "../utils/Logger.js";
import { Md5 } from "../crypto/src/md5.js";
export class RequestOperator {
  constructor(link, method, data, token) {
    this.link = link;
    this.method = method;
    this.data = data;
    this.token = token;
  }
  async send(link) {
    let link2 = "";
    for (let dataItemKey in this.data) {
      link2 += (link2 == "" ? dataItemKey : "&" + dataItemKey) + "=" + this.data[dataItemKey];
    }
    if (this.token) {
      this.data.sig = Md5.hashStr(link2 + this.token);
    }
    const xmlHttpRequest = new XMLHttpRequest();
    xmlHttpRequest.open(this.method, this.link + "?" + link2, true);
    xmlHttpRequest.timeout = RequestOperator.BASE_TIMEOUT;
    xmlHttpRequest.onload = (t) => {
      if (link) {
        link(JSON.parse(xmlHttpRequest.responseText));
      }
    };
    xmlHttpRequest.onerror = (t) => {
      if (link) {
        link({
          error: "Request error",
        });
      }
    };
    xmlHttpRequest.ontimeout = (t) => {
      if (link) {
        link({
          error: "Request took longer than expected",
        });
      }
    };
    xmlHttpRequest.send(link2);
  }
  static send(link, get, data, token, link2) {
    new RequestOperator(link, get, data, token).send(link2).catch((error) => {
      Logger.warn("Request operator error: " + error);
    });
  }
  static GET = "get";
  static POST = "post";
  static BASE_TIMEOUT = 3000;
}
