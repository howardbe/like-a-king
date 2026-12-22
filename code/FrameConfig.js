import * as sprintf from "sprintf";
export class FrameConfig {
  constructor() {
    if (FrameConfig.instance) {
      throw new Error("FrameConfig is singleton");
    }
  }
  static init() {
    return new Promise((resolve) => {
      getConfig((unnamed) => {
        this.instance.config = unnamed;
        resolve();
      });
    });
  }
  static isVersionsLoaded() {
    return !!getAppVersions(this.VER_SCRIPT_KEY);
  }
  static getVersion(verSourceKey) {
    return getAppVersions(verSourceKey);
  }
  static getURLS(sizeKey) {
    let list = this.FONTS_LINKS.concat(this.LOADER_LINKS);
    if (!this.isInit) {
      for (let unnamed of list) {
        unnamed.url = sprintf.sprintf(unnamed.url, sizeKey);
      }
    }
    return list;
  }
  static ERROR_MESSAGES = {
    ru: "Упс... Ошибка загрузки. Проверьте подключение к сети.",
    en: "Error loading the game. Please, check your internet connection.",
    de: "Fehler beim Laden des Spiels. Bitte überprüfe deine Internetverbindung.",
    pt: "Erro ao carregar o jogo. Por favor, verifique sua conexão à internet.",
    is: "Error al cargar el juego. Por favor revise su conexion a internet.",
    es: "Errore durante il caricamento del gioco. Per favore controlla la tua connessione Internet.",
    ja: "ゲームの読み込みエラーインターネット接続を確認してください。",
    ko: "게임을로드하는 중 오류가 발생했습니다. 인터넷 연결을 확인하십시오.",
    fr: "Erreur lors du chargement du jeu. S'il vous plait, vérifiez votre connexion internet.",
  };
  static LOADER_LINKS = [
    {
      name: "loaderScreen",
      url: "loader/loader-v%s.json",
    },
    {
      name: "loaderBack_0",
      url: "loader/loaderBack_0-v%s.jpg",
    },
    {
      name: "loaderBack_1",
      url: "loader/loaderBack_1-v%s.jpg",
    },
  ];
  static FONTS_LINKS = [
    {
      name: "yanone",
      url: "fonts/yanone.fnt",
    },
    {
      name: "yanone-stroke",
      url: "fonts/yanone-stroke.fnt",
    },
  ];
  static instance = new FrameConfig();
  static VER_SCRIPT_KEY = "scr";
  static VER_SOURCE_KEY = "src";
  static VER_CONFIG_KEY = "cnf";
  static VER_SOUND_KEY = "snd";
  static VER_ANDROID_KEY = "and";
}
