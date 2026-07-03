var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
define("gui/FrameScene", ["require", "exports"], function (require, exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var Container = PIXI.Container;
    var Application = PIXI.Application;
    var EventEmitter = PIXI.utils.EventEmitter;
    var skipHello = PIXI.utils.skipHello;
    class FrameScene extends EventEmitter {
        init() {
            return __awaiter(this, void 0, void 0, function* () {
                this.update = this.update.bind(this);
                skipHello();
                PIXI.settings.GC_MAX_CHECK_COUNT = 600;
                PIXI.settings.GC_MAX_IDLE = 6200;
                this.appElement = document.getElementById("root");
                let dpr = window.devicePixelRatio || 1;
                this.app = new Application({
                    width: this.appElement.clientWidth,
                    height: this.appElement.clientHeight,
                    autoStart: false,
                    backgroundColor: 0x000000,
                    antialias: false,
                    transparent: false,
                    resolution: dpr,
                    forceCanvas: false,
                    clearBeforeRender: true
                });
                this.app.renderer.autoResize = true;
                this.app.ticker.autoStart = false;
                this.app.ticker.stop();
                this.container = new Container();
                this.container.interactive = true;
                this.app.stage.addChild(this.container);
                window.onresize = this.onResize.bind(this);
                yield this.onResize();
                this.start();
            });
        }
        show() {
            this.appElement.appendChild(this.app.renderer.view);
            let elem = document.getElementById("waiter");
            elem.parentNode.removeChild(elem);
        }
        update() {
            this.app.renderer.render(this.container);
            this.getUpdate();
        }
        getUpdate() {
            this.updateRequest = requestAnimationFrame(this.update);
        }
        prepare(content, callback) {
            this.app.renderer.plugins.prepare.upload(content, callback);
        }
        onFS() {
            if (this._isFS) {
                if (document.exitFullscreen) {
                    document.exitFullscreen();
                }
                else if (document["mozCancelFullScreen"]) {
                    document["mozCancelFullScreen"]();
                }
                else if (document["msExitFullscreen"]) {
                    document["msExitFullscreen"]();
                }
            }
            else {
                let elem = document.getElementById("root");
                if (elem.requestFullscreen) {
                    elem.requestFullscreen();
                }
                else if (elem["mozRequestFullScreen"]) {
                    elem["mozRequestFullScreen"]();
                }
                else if (elem["msRequestFullscreen"]) {
                    elem["msRequestFullscreen"]();
                }
            }
        }
        isFS() {
            return this._isFS;
        }
        onResize() {
            return __awaiter(this, void 0, void 0, function* () {
                this.stop();
                let elem = document.getElementById("root");
                this._isFS = (document.fullscreenElement && document.fullscreenElement !== null) ||
                    (document["mozFullScreenElement"] && document["mozFullScreenElement"] !== null) ||
                    (document["msFullscreenElement"] && document["msFullscreenElement"] !== null);
                this.app.renderer.resolution = window.devicePixelRatio || 1;
                let width = elem.clientWidth;
                let height = elem.clientHeight;
                this.app.renderer.resize(width, height);
                let scale = height / FrameScene.TARGET_HEIGHT;
                this.container.scale.set(scale);
                this._fsHeight = height / scale;
                if (width > FrameScene.TARGET_WIDTH * scale) {
                    this._fsWidth = FrameScene.TARGET_WIDTH;
                    this.container.x = width / 2;
                }
                else {
                    this._fsWidth = width / scale;
                    this.container.x = this._fsWidth / 2 * scale;
                }
                this._centerX = this._fsWidth / 2;
                this._centerY = this._fsHeight / 2;
                this.container.y = this._centerY * scale;
                if (!this.isInit) {
                    this.isInit = true;
                    if (height < FrameScene.TARGET_HEIGHT) {
                        this.sizeKey = FrameScene.SIZE_07;
                    }
                    else {
                        this.sizeKey = FrameScene.SIZE_1;
                    }
                }
                this.emit("resize");
                this.start();
            });
        }
        stop() {
            if (!this.started) {
                return;
            }
            this.started = false;
            cancelAnimationFrame(this.updateRequest);
        }
        start() {
            if (this.started) {
                return;
            }
            this.started = true;
            this.getUpdate();
        }
        getContainer() {
            return this.container;
        }
        getCenterX() {
            return this._centerX;
        }
        getCenterY() {
            return this._centerY;
        }
        getFSWidth() {
            return this._fsWidth;
        }
        getFSHeight() {
            return this._fsHeight;
        }
        getSizeKey() {
            return this.sizeKey;
        }
        getSize() {
            return FrameScene.SIZES_COEF[this.sizeKey];
        }
    }
    exports.FrameScene = FrameScene;
    FrameScene.TARGET_HEIGHT = 1080;
    FrameScene.TARGET_WIDTH = 2300;
    FrameScene.SIZE_1 = "1";
    FrameScene.SIZE_07 = "07";
    FrameScene.SIZES_COEF = {
        "1": 1,
        "07": .7
    };
});
define("FrameConfig", ["require", "exports", "sprintf"], function (require, exports, sprintf_1) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    class FrameConfig {
        constructor() {
            if (FrameConfig.instance) {
                throw new Error("FrameConfig is singleton");
            }
        }
        static init() {
            return new Promise((resolve) => {
                getConfig((config) => {
                    this.instance.config = config;
                    resolve();
                });
            });
        }
        static isVersionsLoaded() {
            return !!getAppVersions(this.VER_SCRIPT_KEY);
        }
        static getVersion(key) {
            return getAppVersions(key);
        }
        static getURLS(size) {
            let result = this.FONTS_LINKS.concat(this.LOADER_LINKS);
            if (!this.isInit) {
                for (let item of result) {
                    item["url"] = sprintf_1.sprintf(item["url"], size);
                }
            }
            return result;
        }
    }
    exports.FrameConfig = FrameConfig;
    FrameConfig.ERROR_MESSAGES = {
        "ru": "Упс... Ошибка загрузки. Проверьте подключение к сети.",
        "en": "Error loading the game. Please, check your internet connection.",
        "de": "Fehler beim Laden des Spiels. Bitte überprüfe deine Internetverbindung.",
        "pt": "Erro ao carregar o jogo. Por favor, verifique sua conexão à internet.",
        "is": "Error al cargar el juego. Por favor revise su conexion a internet.",
        "es": "Errore durante il caricamento del gioco. Per favore controlla la tua connessione Internet.",
        "ja": "ゲームの読み込みエラーインターネット接続を確認してください。",
        "ko": "게임을로드하는 중 오류가 발생했습니다. 인터넷 연결을 확인하십시오.",
        "fr": "Erreur lors du chargement du jeu. S'il vous plait, vérifiez votre connexion internet."
    };
    FrameConfig.LOADER_LINKS = [
        { "name": "loaderScreen", "url": "loader/loader-v%s.json" },
        { "name": "loaderBack_0", "url": "loader/loaderBack_0-v%s.jpg" },
        { "name": "loaderBack_1", "url": "loader/loaderBack_1-v%s.jpg" }
    ];
    FrameConfig.FONTS_LINKS = [
        { "name": "yanone", "url": "fonts/yanone.fnt" },
        { "name": "yanone-stroke", "url": "fonts/yanone-stroke.fnt" }
    ];
    FrameConfig.instance = new FrameConfig();
    FrameConfig.VER_SCRIPT_KEY = "scr";
    FrameConfig.VER_SOURCE_KEY = "src";
    FrameConfig.VER_CONFIG_KEY = "cnf";
    FrameConfig.VER_SOUND_KEY = "snd";
    FrameConfig.VER_ANDROID_KEY = "and";
});
define("gui/LoaderBtn", ["require", "exports"], function (require, exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var Container = PIXI.Container;
    var NineSlicePlane = PIXI.mesh.NineSlicePlane;
    var Texture = PIXI.Texture;
    var BitmapText = PIXI.extras.BitmapText;
    var TweenLite = gsap.TweenLite;
    class LoaderBtn extends Container {
        constructor(text, font, link) {
            super();
            let btnBack = new NineSlicePlane(Texture.fromImage("preloaderButton.png"), 29, 29, 29, 29);
            btnBack.width = 350;
            btnBack.height = 120;
            btnBack.pivot.set(btnBack.width / 2, btnBack.height / 2);
            this.addChild(btnBack);
            let field = new BitmapText(text, font);
            field.anchor = .5;
            field.y = -3;
            this.addChild(field);
            this.interactive = true;
            this.addListener("pointerdown", () => {
                TweenLite.to(this.scale, .3, {
                    x: .9,
                    y: .9
                });
            });
            this.addListener("pointertap", () => {
                if (link) {
                    window.location.href = link;
                }
                else {
                    location.reload();
                }
            });
        }
    }
    exports.LoaderBtn = LoaderBtn;
});
define("gui/LoaderProgressBar", ["require", "exports"], function (require, exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var Container = PIXI.Container;
    class LoaderProgressBar extends Container {
        constructor(frontSkin, backSkin, minWidth = 0) {
            super();
            this.frontSkin = frontSkin;
            this.frontSkin.position.set(-this.frontSkin.width / 2, -this.frontSkin.height / 2);
            this.fullWidth = frontSkin.width;
            this.minWidth = minWidth;
            if (backSkin) {
                this.backSkin = backSkin;
                this.backSkin.position.set(-this.backSkin.width / 2, -this.backSkin.height / 2);
                this.addChild(this.backSkin);
            }
            this.addChild(this.frontSkin);
            this.value = 0;
        }
        set value(value) {
            value = value < 1 ? 1 : value;
            value = value > 100 ? 100 : value;
            this._value = value;
            let percent = value / 100;
            let resultWidth = this.fullWidth * percent;
            if (resultWidth) {
                resultWidth = resultWidth < this.minWidth ? this.minWidth : resultWidth;
                this.frontSkin.width = resultWidth;
            }
        }
        get value() {
            return this._value;
        }
    }
    exports.LoaderProgressBar = LoaderProgressBar;
});
define("FrameErrors", ["require", "exports"], function (require, exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    class FrameErrors {
        static getBase() {
            let lang = getLanguage();
            if (!this.CONNECT_ERROR[lang]) {
                lang = this.DEFAULT_LANG;
            }
            return this.CONNECT_ERROR[lang];
        }
    }
    exports.FrameErrors = FrameErrors;
    FrameErrors.DEFAULT_LANG = "en";
    FrameErrors.CONNECT_ERROR = {
        "en": "Error loading the game. Please, check your internet connection.",
        "ru": "Упс... Ошибка загрузки. Проверьте подключение к сети.",
        "de": "Fehler beim Laden des Spiels. Bitte überprüfe deine Internetverbindung.",
        "pt": "Erro ao carregar o jogo. Por favor, verifique sua conexão à internet.",
        "is": "Error al cargar el juego. Por favor revise su conexion a internet.",
        "es": "Errore durante il caricamento del gioco. Per favore controlla la tua connessione Internet.",
        "ja": "ゲームの読み込みエラーインターネット接続を確認してください。",
        "ko": "게임을로드하는 중 오류가 발생했습니다. 인터넷 연결을 확인하십시오.",
        "fr": "Erreur lors du chargement du jeu. S'il vous plait, vérifiez votre connexion internet."
    };
});
define("gui/LoaderScreen", ["require", "exports", "gui/LoaderBtn", "gui/LoaderProgressBar", "FrameErrors"], function (require, exports, LoaderBtn_1, LoaderProgressBar_1, FrameErrors_1) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var Container = PIXI.Container;
    var Sprite = PIXI.Sprite;
    var Texture = PIXI.Texture;
    var NineSlicePlane = PIXI.mesh.NineSlicePlane;
    var TweenLite = gsap.TweenLite;
    var BitmapText = PIXI.extras.BitmapText;
    class LoaderScreen extends Container {
        init(container, scale) {
            return __awaiter(this, void 0, void 0, function* () {
                this.container = container;
                let shift = 0;
                this.back = new Container();
                let backPart;
                for (let partKey of LoaderScreen.PROGRESS_CONF) {
                    backPart = new Sprite(Texture.fromImage(partKey));
                    backPart.scale.set(1 + (1 - scale) / scale);
                    backPart.position.set(shift, 0);
                    this.back.addChild(backPart);
                    shift += backPart.width;
                }
                this.back.pivot.set(shift / 2, backPart.height / 2);
                let progressBack = new NineSlicePlane(Texture.fromImage("preloaderProgressBack.png"), 65, 40, 65, 40);
                progressBack.width = 697;
                let progressFront = new NineSlicePlane(Texture.fromImage("preloaderProgressFront.png"), 37, 5, 37, 5);
                progressFront.width = 643;
                this.progressBar = new LoaderProgressBar_1.LoaderProgressBar(progressFront, progressBack, 85);
                this.progressField = new BitmapText("0%", LoaderScreen.PERCENT_FONT);
                this.progressField.anchor = .5;
                this.descField = new BitmapText("", LoaderScreen.DESC_FONT);
                this.descField.anchor = .5;
                this.progressBar.y = 285;
                this.progressField.y = 275;
                this.descField.y = 370;
                this.addChild(this.back);
                this.addChild(this.progressBar);
                this.addChild(this.descField, this.progressField);
            });
        }
        initDescriptions(list) {
            this.descConfig = list;
            this.showDescription = this.showDescription.bind(this);
            this.showDescription();
        }
        showDescription() {
            if (!this.descConfig || !this.descConfig.length) {
                return;
            }
            if (!this.descToShow || !this.descToShow.length) {
                this.descToShow = this.descConfig.concat();
            }
            let index = Math.floor(Math.random() * this.descToShow.length);
            if (index == this.descToShow.length) {
                index--;
            }
            this.descField.alpha = 1;
            this.descField.text = this.descToShow[index];
            TweenLite.to(this.descField, .3, {
                "delay": LoaderScreen.DESC_DELAY,
                "alpha": 0,
                "onComplete": this.showDescription
            });
            this.descToShow.splice(index, 1);
        }
        showPercent(value) {
            this.progressBar.value = value;
            this.progressField.text = Math.floor(this.progressBar.value) + "%";
        }
        showMessage(message) {
            this.progressBar.visible = true;
            this.progressField.visible = true;
            this.progressField.text = message;
        }
        showAlert(message, btn, link) {
            message = message ? message : FrameErrors_1.FrameErrors.getBase();
            TweenLite.killTweensOf(this.descField);
            this.progressBar.visible = this.progressField.visible = this.descField.visible = false;
            TweenLite.to(this.back, .3, { "alpha": .2 });
            let field = new BitmapText(message, LoaderScreen.ALERT_FONT);
            field.maxWidth = 1200;
            field.anchor = .5;
            field.y = -80;
            this.addChild(field);
            let btnBack = new NineSlicePlane(Texture.fromImage("preloaderButton.png"), 29, 29, 29, 29);
            btnBack.width = 350;
            btnBack.height = 120;
            this.alertBtn = new LoaderBtn_1.LoaderBtn(btn ? btn : "OK", LoaderScreen.BTN_FONT, link);
            this.alertBtn.y = field.y + field.textHeight / 2 + 120;
            this.addChild(this.alertBtn);
        }
        hideInfo() {
            this.progressBar.visible = false;
            this.progressField.visible = false;
            this.descField.visible = false;
            TweenLite.killTweensOf(this.descField);
        }
        show() {
            if (this.isShow) {
                return;
            }
            this.isShow = true;
            this.container.addChild(this);
        }
        destroy() {
            if (!this.isShow) {
                return;
            }
            TweenLite.killTweensOf(this.descField);
            this.isShow = false;
            this.container.removeChild(this);
            super.destroy();
        }
    }
    exports.LoaderScreen = LoaderScreen;
    LoaderScreen.PERCENT_FONT = { font: "70px yanone", align: "center", tint: 0xFFFFFF };
    LoaderScreen.ALERT_FONT = { font: "70px yanone", align: "center", tint: 0xFFFFFF };
    LoaderScreen.DESC_FONT = { font: "60px yanone-stroke", align: "center", tint: 0xFFFFFF };
    LoaderScreen.BTN_FONT = { font: "50px yanone", align: "center", tint: 0xFFFFFF };
    LoaderScreen.PROGRESS_CONF = [
        "loaderBack_0", "loaderBack_1"
    ];
    LoaderScreen.DESC_DELAY = 4;
});
define("Frame", ["require", "exports", "gui/FrameScene", "FrameConfig", "gui/LoaderScreen", "FrameErrors"], function (require, exports, FrameScene_1, FrameConfig_1, LoaderScreen_1, FrameErrors_2) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var Loader = PIXI.loaders.Loader;
    class Frame {
        constructor() {
            FrameConfig_1.FrameConfig.init()
                .then(() => {
                if (!FrameConfig_1.FrameConfig.isVersionsLoaded() && !PIXI.utils.isMobile.any) {
                    this.showExtraAlert();
                }
                else {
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
            let links = FrameConfig_1.FrameConfig.getURLS(this.scene.getSizeKey());
            let linkBase = FrameConfig_1.FrameConfig.instance.config["ldrURL"];
            for (let data of links) {
                this.loader.add(data["name"], linkBase + data["url"] + "?v=" + FrameConfig_1.FrameConfig.getVersion(FrameConfig_1.FrameConfig.VER_SOURCE_KEY));
            }
            this.loader.load();
        }
        onLoadComplete(loader, content) {
            return __awaiter(this, void 0, void 0, function* () {
                this.resetLoader();
                this.scene.show();
                this.screen = new LoaderScreen_1.LoaderScreen();
                yield this.screen.init(this.scene.container, this.scene.getSize());
                yield this.screen.show();
                this.screen.showPercent(1);
                if (!FrameConfig_1.FrameConfig.isVersionsLoaded()) {
                    this.screen.showAlert(FrameErrors_2.FrameErrors.getBase());
                }
                else {
                    requirejs.config({
                        baseUrl: FrameConfig_1.FrameConfig.instance.config["scrURL"],
                        paths: { "Main": "main" }
                    });
                    requirejs(["Main"], (instance) => {
                        let app = new instance.Main();
                        app.init(this.screen, this.scene, FrameConfig_1.FrameConfig.instance.config)
                            .catch(() => {
                            this.screen.showAlert(FrameErrors_2.FrameErrors.getBase());
                        });
                    }, () => {
                        this.screen.showAlert(FrameErrors_2.FrameErrors.getBase());
                    });
                }
            });
        }
        makeScene() {
            return __awaiter(this, void 0, void 0, function* () {
                this.scene = new FrameScene_1.FrameScene();
                return this.scene.init();
            });
        }
        showExtraAlert() {
            alert(FrameErrors_2.FrameErrors.getBase());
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
    new Frame();
});
