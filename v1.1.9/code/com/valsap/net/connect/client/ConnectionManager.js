import { Connection } from "./Connection.js";
import { ConnectionEvent } from "./ConnectionEvent.js";
import { Logger } from "../../../utils/Logger.js";
export class ConnectionManager {
  constructor() {
    this.connection = new Connection();
  }
  init(unnamed, unnamed2, unnamed3, unnamed4) {
    this.connection.init(unnamed, unnamed2, unnamed3, unnamed4);
    this.attempt = 0;
  }
  start(id, unnamed, unnamed2) {
    if (this.connection.isReady()) {
      throw new Error("Start connection error!");
    }
    this.addListeners();
    this.id = id;
    this.connection.connect(id, unnamed, unnamed2);
  }
  reconnect(unnamed, unnamed2) {
    if (this.connection.isReady()) {
      Logger.warn("Client tried to reconnect with available connection");
      return;
    }
    this.attempt++;
    this.start(this.id, unnamed, unnamed2);
  }
  stop(unnamed, unnamed2 = false) {
    if (unnamed2) {
      this.removeListeners();
    }
    this.connection.close(unnamed, unnamed2);
  }
  connected() {
    this.attempt = 0;
  }
  send(action, unnamed) {
    this.connection.send(action, unnamed).catch((error) => {
      Logger.warn("Send action error:", error);
    });
  }
  disconnected(unnamed) {
    this.removeListeners();
  }
  addListeners() {
    this.connection.on(ConnectionEvent.CONNECT, this.connected.bind(this));
    this.connection.on(ConnectionEvent.DISCONNECT, this.disconnected.bind(this));
  }
  removeListeners() {
    this.connection.removeAllListeners();
  }
  registerAction(unnamed, unnamed2) {
    this.connection.registerAction(unnamed, unnamed2);
  }
  isReady() {
    return this.connection.isReady();
  }
}
