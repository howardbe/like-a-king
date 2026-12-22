export class UserResourcesEvent extends Event {
  constructor(e, t) {
    super(e, t);
  }
  static REFRESH = "refresh";
}
