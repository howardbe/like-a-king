import { Logger } from "../../../utils/Logger.js";
import { ConnectionEvent } from "./ConnectionEvent.js";
const EventEmitter = PIXI.utils.EventEmitter;
export class Connection extends EventEmitter {
  constructor() {
    super();
    this.actions = new ActionFactory();
  }
  init(unnamed, unnamed2, pingMax, pingDelay) {
    this.url = unnamed + ":" + unnamed2 + "/";
    this.pingMax = pingMax;
    this.pingDelay = pingDelay;
    this.queue = [];
    this.pingValue = 0;
  }
  connect(unnamed, unnamed2, unnamed3) {
    if (this.isReady()) {
      Logger.warn("Connect is already exist " + this.url);
      return;
    }
    Logger.log("Connect... " + this.url);
    let value = this.url + "?id=" + unnamed + "&action=" + unnamed2 + "&data=" + JSON.stringify(unnamed3);
    this.connection = new WebSocket(value);
    this.connection.onmessage = this.receive.bind(this);
    this.connection.onclose = this.closed.bind(this);
    this.connection.onerror = this.error.bind(this);
    this.connection.onopen = this.opened.bind(this);
  }
  async opened() {
    Logger.log("Connection success! URL:", this.url);
    this.isAlive = true;
    await this.clearQueue();
    this.getPingTimer();
    this.emit(ConnectionEvent.CONNECT);
  }
  async clearQueue() {
    if (!this.isReady()) {
      return;
    }
    let queue = this.queue;
    this.queue = [];
    let queueItem;
    for (let index = 0; index < queue.length; index++) {
      queueItem = queue[index];
      await this.send(queueItem.action, queueItem.data).catch((error) => {
        Logger.warn("Send queue action [", queueItem.action, "] error:", error);
      });
    }
  }
  async send(action, data) {
    if (!this.isReady()) {
      this.queue.push({
        action: action,
        data: data,
      });
      this.emit(ConnectionEvent.ERROR);
      return;
    }
    if (this.queue.length) {
      await this.clearQueue();
    }
    let unnamed = this.actions.make(action, data);
    await unnamed
      .prepare()
      .then(() => {
        let json = JSON.stringify({
          action: action,
          data: data,
        });
        Logger.log(">>>", json);
        this.connection.send(json);
      })
      .catch((error) => {
        Logger.warn("Prepare action [", action, "] error:", error);
      });
  }
  async receive(unnamed) {
    let data = unnamed.data;
    if (data == Connection.INIT_MESSAGE) {
      this.isInit = true;
      await this.clearQueue();
    } else if (data != Connection.PING_MESSAGE) {
      if (this.queue.length) {
        await this.clearQueue();
      }
      Logger.log("<<< " + unnamed.data);
      let unnamed2 = JSON.parse(data);
      let unnamed3 = this.actions.make(unnamed2.action, unnamed2.data);
      unnamed3.receive().catch((error) => {
        Logger.warn("Receive action [", unnamed2.action, "] error:", error);
      });
    } else {
      this.heartbeat();
    }
  }
  close(unnamed = 0, unnamed2 = false) {
    if (this.isReady()) {
      clearTimeout(this.timer);
      if (unnamed2) {
        this.connection.onmessage = this.connection.onclose = this.connection.onerror = this.connection.onopen = null;
        this.queue = [];
      }
      this.isInit = false;
      this.connection.close(unnamed);
    }
  }
  closed(unnamed) {
    Logger.log("Connection to [" + this.url + "] closed with code:", unnamed.code);
    this.connection.onmessage = this.connection.onclose = this.connection.onerror = this.connection.onopen = null;
    clearTimeout(this.timer);
    delete this.connection;
    this.isInit = false;
    this.emit(ConnectionEvent.DISCONNECT, unnamed.code);
  }
  error() {
    Logger.warn("Connection rejected with error");
    this.isInit = false;
    this.emit(ConnectionEvent.ERROR);
  }
  isReady() {
    return this.connection && this.connection.readyState == WebSocket.OPEN && !this.isSlow && this.isInit;
  }
  registerAction(unnamed, unnamed2) {
    this.actions.register(unnamed, unnamed2);
  }
  ping() {
    this.checkTime = Date.now();
    if (this.connection && this.connection.readyState == WebSocket.OPEN) {
      if (!this.isAlive) {
        this.isSlow = true;
        this.emit(ConnectionEvent.SLOW);
      }
      this.isAlive = false;
      this.connection.send(Connection.PING_MESSAGE);
    }
    this.getPingTimer();
  }
  heartbeat() {
    this.isAlive = true;
    this.pingValue = Date.now() - this.checkTime;
    if (this.pingValue > this.pingMax) {
      this.isSlow = true;
      this.emit(ConnectionEvent.SLOW, this.pingValue);
    } else {
      this.isSlow = false;
      this.emit(ConnectionEvent.HEARTBEAT, this.pingValue);
    }
  }
  getPingTimer() {
    this.timer = setTimeout(this.ping.bind(this), this.pingDelay);
  }
  static PING_MESSAGE = ".";
  static INIT_MESSAGE = "ok";
}
export class ActionFactory {
  constructor() {
    this.map = [];
  }
  register(unnamed, unnamed2) {
    this.map[unnamed] = unnamed2;
  }
  make(action, data) {
    if (!action || !this.map[action]) {
      throw new Error("Client action is undefined");
    }
    return new this.map[action](data);
  }
}
