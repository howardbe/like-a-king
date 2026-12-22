export class SocReqQueueItem {
  constructor(method, data, callback) {
    this.method = method;
    this.callback = callback;
    this.data = data;
  }
  call(callback) {
    if (this.data) {
      this.method(this.data, (t) => {
        callback();
        this.callback(t);
      });
    } else {
      this.method((t) => {
        callback();
        this.callback(t);
      });
    }
  }
}
