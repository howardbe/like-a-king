import { SocProvider } from "../../../soc/SocProvider.js";
export class ExternalAnalytics {
  static send(unnamed, unnamed2, male) {
    try {
      if (male) {
        let dataItem = SocProvider.data.data[SocProvider.uid];
        if (dataItem && dataItem.gender != male) {
          return;
        }
      }
      callAnalytics(unnamed, unnamed2);
    } catch (error) {}
  }
}
