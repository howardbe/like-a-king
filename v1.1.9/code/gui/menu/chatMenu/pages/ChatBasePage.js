import { ChatComponent } from "../ChatComponent.js";
export class ChatBasePage extends ChatComponent {
  constructor(key, container) {
    super(container);
    this.key = key;
  }
  async setPageData(data) {}
}
