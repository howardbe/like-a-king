import { Locale } from "../collections/locale/Locale.js";
export class SocUserData {
  constructor(unnamed) {
    this.uid = unnamed.uid;
    this.fName = unnamed.fName ? unnamed.fName : "";
    this.lName = unnamed.lName ? unnamed.lName : "";
    this.link = unnamed.link;
    this.img = unnamed.img;
    this.imgBig = unnamed.imgBig;
    this.imgSmall = unnamed.imgSmall;
    this.age = unnamed.age;
    this.gender = unnamed.gender;
    this.currency = unnamed.currency;
    this.name = unnamed.name ? unnamed.name : Locale.parseName(this.fName, this.lName);
    if (!this.name.length) {
      this.name = this.uid;
    } else {
      0;
    }
  }
  static MALE = "M";
  static FEMALE = "F";
}
export class SocUserGender {
  static MALE = "M";
  static FEMALE = "F";
}
