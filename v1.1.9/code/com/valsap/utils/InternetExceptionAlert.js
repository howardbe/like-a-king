import { Locale } from "../../../collections/locale/Locale.js";
import { ProcessManager } from "../../../main/ProcessManager.js";
import { PopupsManager } from "../../../gui/popups/PopupsManager.js";
import { MessagePopup } from "../../../gui/popups/templates/MessagePopup.js";
import { PopupMode } from "../../../../../code/gui/popups/PopupMode.js";
import { LocaleMap } from "../../../collections/locale/LocaleMap.js";
import { GameMode } from "../../../main/GameMode.js";
export class InternetExceptionAlert {
  static show(error) {
    if (!error) {
      error = this.getMessage();
    }
    if (ProcessManager.instance.isInit && !ProcessManager.instance.gameMode.equals(GameMode.UNDEFINED)) {
      PopupsManager.addPopup(MessagePopup, PopupMode.POPUP, {
        title: Locale.getByKey(LocaleMap.WARNING),
        message: error,
        button: Locale.getByKey(LocaleMap.RECONNECT_BUTTON),
        onCancel: ProcessManager.onReload,
        onConfirm: ProcessManager.onReload,
      });
    } else {
      alert(error);
      location.reload();
    }
  }
  static getMessage() {
    let message = InternetExceptionAlert.MESSAGES[Locale.instance.userLang];
    if (!message) {
      message = InternetExceptionAlert.MESSAGES[InternetExceptionAlert.DEFAULT_LANG];
    }
    return message;
  }
  static DEFAULT_LANG = "en";
  static MESSAGES = {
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
}
