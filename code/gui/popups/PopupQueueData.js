export class PopupQueueData {
  constructor(instance, mode, data) {
    this.instance = instance;
    this.mode = mode;
    this.data = data;
  }
  static convert(instance, mode, data) {
    return new PopupQueueData(instance, mode, data);
  }
}
