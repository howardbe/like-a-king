export class BaseAction {
  constructor(data) {
    this.data = data;
  }
  async prepare() {}
  async receive() {}
}
