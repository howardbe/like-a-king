import { Locale } from "../locale/Locale.js";
export class ResourceStructure {
  constructor(id, listItem) {
    this.id = id;
    this.icon = listItem.icon;
    this.iconBig = listItem.icon_big;
    this.names = [
      Locale.getByKey(listItem.names[0]),
      Locale.getByKey(listItem.names[1]),
      Locale.getByKey(listItem.names[2]),
      Locale.getByKey(listItem.names[3]),
    ];
    this.description = Locale.getByKey(listItem.description);
  }
}
