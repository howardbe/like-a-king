import { Locale } from "../locale/Locale.js";
export class SaleStructure {
  constructor(listItem) {
    this.id = listItem.id;
    this.name = listItem.name ? listItem.name[Locale.instance.userLang] : "";
    this.desc = listItem.desc ? listItem.desc[Locale.instance.userLang] : "";
    this.start = listItem.start;
    this.expire = listItem.expire;
    this.sales = listItem.products.sales;
    this.base = listItem.products.base;
    this.products = this.sales.concat(this.base);
  }
}
