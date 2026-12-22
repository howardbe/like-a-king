import { FrameScene } from "./gui/FrameScene.js";
import { FrameConfig } from "./FrameConfig.js";
import { LoaderScreen } from "./gui/LoaderScreen.js";
import { FrameErrors } from "./FrameErrors.js";
const Loader = PIXI.loaders.Loader;
class FrameInternal {
  constructor() {
    FrameConfig.init().then(() => {
      if (!FrameConfig.isVersionsLoaded() && !PIXI.utils.isMobile.any) {
        this.showExtraAlert();
      } else {
        this.makeScene()
          .then(() => {
            this.loadScreen();
          })
          .catch(() => {
            console.log("Error making scene...");
            this.showExtraAlert();
          });
      }
    });
  }
  loadScreen() {
    this.loader = new Loader();
    this.addListeners();
    let urls = FrameConfig.getURLS(this.scene.getSizeKey());
    let ldrURL = FrameConfig.instance.config.ldrURL;
    for (let url of urls) {
      this.loader.add(url.name, ldrURL + url.url + "?v=" + FrameConfig.getVersion(FrameConfig.VER_SOURCE_KEY));
    }
    this.loader.load();
  }
  async onLoadComplete(unnamed, unnamed2) {
    this.resetLoader();
    this.scene.show();
    this.screen = new LoaderScreen();
    await this.screen.init(this.scene.container, this.scene.getSize());
    await this.screen.show();
    this.screen.showPercent(1);
    if (!FrameConfig.isVersionsLoaded()) {
      this.screen.showAlert(FrameErrors.getBase());
    } else {
      requirejs.config({
        baseUrl: FrameConfig.instance.config.scrURL,
        paths: {
          Main: "main",
        },
      });
      requirejs(
        ["Main"],
        (unnamed3) => {
          let main = new unnamed3.Main();
          main.init(this.screen, this.scene, FrameConfig.instance.config).catch(() => {
            this.screen.showAlert(FrameErrors.getBase());
          });
        },
        () => {
          this.screen.showAlert(FrameErrors.getBase());
        },
      );
    }
  }
  async makeScene() {
    this.scene = new FrameScene();
    return this.scene.init();
  }
  showExtraAlert() {
    alert(FrameErrors.getBase());
    location.reload();
  }
  resetLoader() {
    this.removeListeners();
    this.loader.reset();
  }
  addListeners() {
    this.loader.addListener("complete", this.onLoadComplete, this);
    this.loader.addListener("error", this.showExtraAlert, this);
  }
  removeListeners() {
    this.loader.removeListener("complete", this.onLoadComplete, this);
    this.loader.removeListener("error", this.showExtraAlert, this);
  }
}
new FrameInternal();
