import { BaseAction } from "../../../../com/valsap/net/connect/client/BaseAction.js";
import { ScreenLocker } from "../../../../gui/assets/ScreenLocker.js";
import { ProcessManager } from "../../../../main/ProcessManager.js";
import { LocalStorage } from "../../../../com/valsap/utils/LocalStorage.js";
export class GetMergeKeyAction extends BaseAction {
  async prepare() {
    ScreenLocker.instance.show();
    return super.prepare();
  }
  async receive() {
    LocalStorage.add(
      "login",
      {
        key: this.data.toPlatform,
        mergeData: this.data,
      },
      false,
    );
    ProcessManager.onReload();
    ScreenLocker.instance.hide();
  }
}
