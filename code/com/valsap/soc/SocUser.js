export class SocUser {
  constructor(id, t) {
    this.id = id;
    this.fName = t.fName ? t.fName : "";
    this.lName = t.lName ? t.lName : "";
    this.link = t.link;
    this.img = t.img;
    this.imgBig = t.imgBig;
    this.imgSmall = t.imgSmall;
    this.name = t.name ? t.name : SocUser.parseName(this.fName, this.lName);
  }
  static parseName(fName, lName) {
    let list = "";
    if (fName.length) {
      list += fName.length ? fName[0].toUpperCase() : "";
    }
    if (lName.length) {
      list += lName.length ? lName[0].toUpperCase() : "";
      let value = 11 - list.length;
      if (value) {
        list += lName.slice(1, lName.length > value ? value : lName.length);
      }
    }
    return list;
  }
}
export class SocUserGender {
  static MALE = "M";
  static FEMALE = "F";
}
