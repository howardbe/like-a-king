export class SocReqQueueItem {
  constructor(method, data, callback) {
    this.method = method;
    this.callback = callback;
    this.data = data;
  }
  call(callback) {
    function unnamed(unnamed2) {
      callback();
      this.callback(unnamed2);
    }
    if (this.data) {
      this.method(this.data, unnamed.bind(this));
    } else {
      this.method(unnamed.bind(this));
    }
  }
}
