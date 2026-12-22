import { StaticStore } from "../com/valsap/net/sources/StaticStore.js";
export class QuestLootsUtility {
  static do() {
    let data = StaticStore.getResource("conf_tmp").data;
    let dataItem;
    let dataItem2;
    let value;
    let unnamed;
    let count = 0;
    let map = {};
    let map2 = {};
    let unnamed2;
    for (let dataItemKey in StaticStore.getResource("conf_quests").data) {
      dataItem = StaticStore.getResource("conf_quests").data[dataItemKey];
      if (dataItem.type == "vir") {
        continue;
      }
      if (!dataItem.league) {
        continue;
      }
      value = "q." + dataItem.league + "." + dataItem.dif + ".1";
      dataItem2 = data[value];
      if (!dataItem2) {
        continue;
      }
      unnamed = JSON.parse(JSON.stringify(dataItem2));
      unnamed.from = {
        quest: dataItemKey,
      };
      map["q_" + dataItemKey] = unnamed;
      dataItem.prize = unnamed.id;
      delete dataItem.id;
      map2[dataItemKey] = dataItem;
      count++;
    }
  }
}
