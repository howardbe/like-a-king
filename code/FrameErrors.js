export class FrameErrors {
  static getBase() {
    let language = getLanguage();
    if (!this.CONNECT_ERROR[language]) {
      language = this.DEFAULT_LANG;
    }
    return this.CONNECT_ERROR[language];
  }
  static DEFAULT_LANG = "en";
  static CONNECT_ERROR = {
    en: "Error loading the game. Please, check your internet connection.",
    ru: "Упс... Ошибка загрузки. Проверьте подключение к сети.",
    de: "Fehler beim Laden des Spiels. Bitte überprüfe deine Internetverbindung.",
    pt: "Erro ao carregar o jogo. Por favor, verifique sua conexão à internet.",
    is: "Error al cargar el juego. Por favor revise su conexion a internet.",
    es: "Errore durante il caricamento del gioco. Per favore controlla la tua connessione Internet.",
    ja: "ゲームの読み込みエラーインターネット接続を確認してください。",
    ko: "게임을로드하는 중 오류가 발생했습니다. 인터넷 연결을 확인하십시오.",
    fr: "Erreur lors du chargement du jeu. S'il vous plait, vérifiez votre connexion internet.",
  };
}
