import { StaticStore } from "../com/valsap/net/sources/StaticStore.js";
export class QuestLootsUtility {
  static do() {
    let dataItem;
    let dataItem2;
    let value;
    let a;
    let data = StaticStore.getResource("conf_tmp").data;
    let map = {};
    let map2 = {};
    for (let dataItemKey in StaticStore.getResource("conf_quests").data) {
      dataItem = StaticStore.getResource("conf_quests").data[dataItemKey];
      if (dataItem.type != "vir" && dataItem.league) {
        value = "q." + dataItem.league + "." + dataItem.dif + ".1";
        dataItem2 = data[value];
        if (dataItem2) {
          a = JSON.parse(JSON.stringify(dataItem2));
          a.from = {
            quest: dataItemKey,
          };
          map["q_" + dataItemKey] = a;
          dataItem.prize = a.id;
          delete dataItem.id;
          map2[dataItemKey] = dataItem;
        }
      }
    }
  }
}
