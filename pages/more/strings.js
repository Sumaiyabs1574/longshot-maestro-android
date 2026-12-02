// Every text of the More page, the "Select Language" sheet, the Enable Camera Audio and Transfer Legacy Media
// dialogs (audioHint = the microphone line before the "Longshot Support" link, which is not translated) and the Gallery
// filter tabs, in the 9 app languages (app 5.4.7 (112), SM-A135F, 2026-11-20).
// env LANG = en | esMX | esES | vi | zh | ko | de | fr | it   (default en)
// Sets:
//   output.lang    = { code, name, rowY, rowTop, frameY }   name = regex of the language's own name in the
//                    sheet, rowY / rowTop = its row centre / top edge in the sheet (px, SM-A135F)
//   output.more    = { key: regex }  the text in LANG, as a regex that matches it as a whole line of a label
//                    (the five Preferences rows share ONE label "Language\nEnglish\nExport Measurement Data...")
//   output.moreEn  = { key: regex }  the English text, for "English is gone" checks. When LANG is English, or the
//                    translation is the same word as the English one (de "Version:", "Video"), it is a regex
//                    that never matches, so the check passes.
//   output.camEn   = { key: regex }  English texts of the Camera tab (absence checks only, its texts depend on
//                    the Wi-Fi state)

var T = {
  en: {
    audioTitle: "Enable Camera Audio?", audioBody: "Please note that enabling audio may affect the stream's latency.",
    audioHint: "Not all cameras include a microphone. If you're unsure, contact",
    name: 'English',
    preferences: 'Preferences', language: 'Language', exportData: 'Export Measurement Data',
    cameraAudio: 'Enable Camera Audio', streamStats: 'Stream Stats', legacyMedia: 'Transfer Legacy Media',
    importBtn: 'Import', others: 'Others', advisorPortal: 'Longshot Advisor Portal',
    requestTranslation: 'Request Translation', reportBug: 'Report a Bug', version: 'Version: ',
    sheetTitle: 'Select Language',
    transferTitle: 'Transfer Legacy Media?',
    transferBody: 'Legacy media from the last app version can be transferred into this app. Continue?',
    cancel: 'Cancel', confirm: 'Confirm',
    noMediaTitle: 'No Legacy Media', noMediaBody: 'No legacy media found to transfer.', dismiss: 'Dismiss',
    galleryAll: 'All', galleryImage: 'Image', galleryVideo: 'Video', galleryFavorites: 'Favorites'
  },
  esMX: {
    audioTitle: "¿Activar audio de la cámara?", audioBody: "Ten en cuenta que activar el audio puede afectar la latencia de la transmisión.",
    audioHint: "No todas las cámaras incluyen micrófono. Si no estás seguro, contacta a",
    name: 'Español (México)',
    preferences: 'Preferencias', language: 'Idioma', exportData: 'Exportar datos de medición',
    cameraAudio: 'Activar audio de la cámara', streamStats: 'Estadísticas del Stream',
    legacyMedia: 'Transferir medios heredados', importBtn: 'Importar', others: 'Otros',
    advisorPortal: 'Portal de asesores Longshot', requestTranslation: 'Solicitar traducción',
    reportBug: 'Reportar un error', version: 'Versión: ',
    sheetTitle: 'Seleccionar idioma',
    transferTitle: '¿Transferir medios heredados?',
    transferBody: 'Los medios heredados de la versión anterior de la app se pueden transferir a esta app. ¿Continuar?',
    cancel: 'Cancelar', confirm: 'Confirmar',
    noMediaTitle: 'No hay medios heredados', noMediaBody: 'No se encontraron medios heredados para transferir.',
    dismiss: 'Descartar',
    galleryAll: 'Todos', galleryImage: 'Imagen', galleryVideo: 'Video', galleryFavorites: 'Favoritos'
  },
  esES: {
    audioTitle: "¿Activar audio de la cámara?", audioBody: "Ten en cuenta que activar el audio puede afectar la latencia de la transmisión.",
    audioHint: "No todas las cámaras incluyen micrófono. Si no estás seguro, contacta a",
    name: 'Español (España)',
    preferences: 'Preferencias', language: 'Idioma', exportData: 'Exportar datos de medición',
    cameraAudio: 'Activar audio de la cámara', streamStats: 'Estadísticas del Stream',
    legacyMedia: 'Transferir medios heredados', importBtn: 'Importar', others: 'Otros',
    advisorPortal: 'Portal de asesores Longshot', requestTranslation: 'Solicitar traducción',
    reportBug: 'Reportar un error', version: 'Versión: ',
    sheetTitle: 'Seleccionar idioma',
    transferTitle: '¿Transferir medios heredados?',
    transferBody: 'Los medios heredados de la versión anterior de la app se pueden transferir a esta app. ¿Continuar?',
    cancel: 'Cancelar', confirm: 'Confirmar',
    noMediaTitle: 'No hay medios heredados', noMediaBody: 'No se encontraron medios heredados para transferir.',
    dismiss: 'Descartar',
    galleryAll: 'Todos', galleryImage: 'Imagen', galleryVideo: 'Vídeo', galleryFavorites: 'Favoritos'
  },
  vi: {
    audioTitle: "Bật âm thanh camera?", audioBody: "Lưu ý rằng việc bật âm thanh có thể ảnh hưởng đến độ trễ của luồng phát.",
    audioHint: "Không phải camera nào cũng có micro. Nếu không chắc chắn, hãy liên hệ",
    name: 'Tiếng Việt',
    preferences: 'Tùy chọn', language: 'Ngôn ngữ', exportData: 'Xuất dữ liệu đo',
    cameraAudio: 'Bật âm thanh camera', streamStats: 'Thống kê Stream',
    legacyMedia: 'Chuyển phương tiện legacy', importBtn: 'Nhập', others: 'Khác',
    advisorPortal: 'Cổng thông tin cố vấn Longshot', requestTranslation: 'Yêu cầu dịch thuật',
    reportBug: 'Báo cáo lỗi', version: 'Phiên bản: ',
    sheetTitle: 'Chọn ngôn ngữ',
    transferTitle: 'Chuyển phương tiện legacy?',
    transferBody: 'Phương tiện legacy từ phiên bản ứng dụng trước có thể được chuyển vào ứng dụng này. Tiếp tục?',
    cancel: 'Hủy', confirm: 'Xác nhận',
    noMediaTitle: 'Không có phương tiện legacy', noMediaBody: 'Không tìm thấy phương tiện legacy để chuyển.',
    dismiss: 'Bỏ qua',
    galleryAll: 'Tất cả', galleryImage: 'Ảnh', galleryVideo: 'Video', galleryFavorites: 'Yêu thích'
  },
  zh: {
    audioTitle: "启用摄像头音频？", audioBody: "请注意，启用音频可能会影响串流的延迟。",
    audioHint: "并非所有摄像头都配备麦克风。如果不确定，请联系",
    name: '简体中文',
    preferences: '偏好设置', language: '语言', exportData: '导出测量数据', cameraAudio: '启用摄像头音频',
    streamStats: '串流统计', legacyMedia: '转移旧版媒体', importBtn: '导入', others: '其他',
    advisorPortal: 'Longshot 顾问门户', requestTranslation: '请求翻译', reportBug: '报告错误', version: '版本：',
    sheetTitle: '选择语言',
    transferTitle: '转移旧版媒体？',
    transferBody: '可将上一版本应用中的旧版媒体转移到当前应用。是否继续？',
    cancel: '取消', confirm: '确认',
    noMediaTitle: '无旧版媒体', noMediaBody: '未找到可转移的旧版媒体。', dismiss: '忽略',
    galleryAll: '全部', galleryImage: '图片', galleryVideo: '视频', galleryFavorites: '收藏'
  },
  ko: {
    audioTitle: "카메라 오디오를 활성화하시겠습니까?", audioBody: "오디오를 활성화하면 스트림 지연 시간에 영향을 줄 수 있으니 참고하시기 바랍니다.",
    audioHint: "모든 카메라에 마이크가 있는 것은 아닙니다. 확실하지 않다면",
    name: '한국어',
    preferences: '환경설정', language: '언어', exportData: '측정 데이터 내보내기', cameraAudio: '카메라 오디오 활성화',
    streamStats: '스트림 통계', legacyMedia: '레거시 미디어 가져오기', importBtn: '가져오기', others: '기타',
    advisorPortal: 'Longshot 어드바이저 포털', requestTranslation: '번역 요청', reportBug: '버그 신고',
    version: '버전: ',
    sheetTitle: '언어 선택',
    transferTitle: '레거시 미디어를 가져오시겠습니까?',
    transferBody: '이전 앱 버전의 레거시 미디어를 현재 앱으로 가져올 수 있습니다. 계속하시겠습니까?',
    cancel: '취소', confirm: '확인',
    noMediaTitle: '레거시 미디어 없음', noMediaBody: '가져올 레거시 미디어가 없습니다.', dismiss: '닫기',
    galleryAll: '전체', galleryImage: '사진', galleryVideo: '동영상', galleryFavorites: '즐겨찾기'
  },
  de: {
    audioTitle: "Kamera-Audio aktivieren?", audioBody: "Bitte beachten Sie, dass die Aktivierung von Audio die Latenz des Streams beeinträchtigen kann.",
    audioHint: "Nicht alle Kameras verfügen über ein Mikrofon. Falls Sie unsicher sind, wenden Sie sich an",
    name: 'Deutsch',
    preferences: 'Einstellungen', language: 'Sprache', exportData: 'Messdaten exportieren',
    cameraAudio: 'Kamera-Audio aktivieren', streamStats: 'Stream-Statistiken',
    legacyMedia: 'Legacy-Medien übertragen', importBtn: 'Importieren', others: 'Weitere',
    advisorPortal: 'Longshot-Beraterportal', requestTranslation: 'Übersetzung anfordern',
    reportBug: 'Einen Fehler melden', version: 'Version: ',
    sheetTitle: 'Sprache auswählen',
    transferTitle: 'Legacy-Medien übertragen?',
    transferBody: 'Legacy-Medien aus der vorherigen App-Version können in diese App übertragen werden. Fortfahren?',
    cancel: 'Abbrechen', confirm: 'Bestätigen',
    noMediaTitle: 'Keine Legacy-Medien', noMediaBody: 'Keine Legacy-Medien zum Übertragen gefunden.',
    dismiss: 'Verwerfen',
    galleryAll: 'Alle', galleryImage: 'Bild', galleryVideo: 'Video', galleryFavorites: 'Favoriten'
  },
  fr: {
    audioTitle: "Activer l'audio de la caméra ?", audioBody: "Veuillez noter que l'activation de l'audio peut affecter la latence du flux.",
    audioHint: "Toutes les caméras ne sont pas équipées d'un microphone. En cas de doute, contactez",
    name: 'Français',
    preferences: 'Préférences', language: 'Langue', exportData: 'Exporter les données de mesure',
    cameraAudio: "Activer l'audio de la caméra", streamStats: 'Statistiques du Stream',
    legacyMedia: 'Transférer les médias hérités', importBtn: 'Importer', others: 'Autres',
    advisorPortal: 'Portail des conseillers Longshot', requestTranslation: 'Demander une traduction',
    reportBug: 'Signaler un bug', version: 'Version : ',
    sheetTitle: 'Choisir la langue',
    transferTitle: 'Transférer les médias hérités ?',
    transferBody: "Les médias hérités de la version précédente de l'application peuvent être transférés dans cette application. Continuer ?",
    cancel: 'Annuler', confirm: 'Confirmer',
    noMediaTitle: 'Aucun média hérité', noMediaBody: 'Aucun média hérité à transférer.', dismiss: 'Ignorer',
    galleryAll: 'Tous', galleryImage: 'Image', galleryVideo: 'Vidéo', galleryFavorites: 'Favoris'
  },
  it: {
    audioTitle: "Attivare l'audio della fotocamera?", audioBody: "Tieni presente che l'attivazione dell'audio potrebbe influire sulla latenza dello stream.",
    audioHint: "Non tutte le fotocamere sono dotate di microfono. In caso di dubbio, contatta",
    name: 'Italiano',
    preferences: 'Preferenze', language: 'Lingua', exportData: 'Esporta dati di misurazione',
    cameraAudio: 'Attiva audio della fotocamera', streamStats: 'Statistiche dello Stream',
    legacyMedia: 'Trasferisci i media legacy', importBtn: 'Importa', others: 'Altro',
    advisorPortal: 'Portale consulenti Longshot', requestTranslation: 'Richiedi traduzione',
    reportBug: 'Segnala un bug', version: 'Versione: ',
    sheetTitle: 'Seleziona la lingua',
    transferTitle: 'Trasferire i media legacy?',
    transferBody: "I media legacy della versione precedente dell'app possono essere trasferiti in questa app. Continuare?",
    cancel: 'Annulla', confirm: 'Conferma',
    noMediaTitle: 'Nessun media legacy', noMediaBody: 'Nessun media legacy da trasferire.', dismiss: 'Ignora',
    galleryAll: 'Tutti', galleryImage: 'Immagine', galleryVideo: 'Video', galleryFavorites: 'Preferiti'
  }
};

// Order of the rows in the Select Language sheet (always the same, names are never translated).
var ORDER = ['en', 'esMX', 'esES', 'vi', 'zh', 'ko', 'de', 'fr', 'it'];
var ROW_TOP = [1072, 1214, 1356, 1498, 1639, 1781, 1923, 2065, 2206];
var ROW_Y = [1132, 1274, 1416, 1558, 1700, 1842, 1983, 2125, 2266];

// English texts of the Camera tab (Wi-Fi off / not on Longshot Wi-Fi state and the Target Studio card).
var CAMERA_EN = {
  enableWifi: 'Enable Wi-Fi',
  wifiHint: "You'll need to turn on your Wi-Fi and connect to a Longshot Wi-Fi network.",
  goToSettings: 'GO TO SETTINGS', howToConnect: 'HOW TO CONNECT', scanNow: 'SCAN NOW',
  studioHint: 'Pick from your gallery — measure shots without the camera.', studioStart: 'START'
};

var NEVER = '(?!x)x';

function esc(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
// Whole line of a label: the label itself, or one line of a multi-line label.
function line(s) { return '(?s)(.*\\s)?' + esc(s) + '(\\s.*)?'; }

var code = (typeof LANG !== 'undefined' && String(LANG) !== '' && String(LANG) !== 'undefined') ? String(LANG) : 'en';
if (!T[code]) throw new Error('strings.js: unknown LANG "' + code + '" (use ' + ORDER.join(', ') + ')');
var L = T[code], E = T.en;

var more = {}, moreEn = {};
for (var k in E) {
  if (k === 'name' || k === 'version') continue;
  more[k] = line(L[k]);
  moreEn[k] = (code === 'en' || L[k] === E[k]) ? NEVER : line(E[k]);
}
// Version line, e.g. "Version: 5.4.7 (112)" / "版本：5.4.7 (112)"
more.version = '(?s)' + esc(L.version) + '[0-9]+(\\.[0-9]+)+ \\([0-9]+\\)';
moreEn.version = (code === 'en' || L.version === E.version) ? NEVER : '(?s)' + esc(E.version) + '.*';
// The current language shown on the Language row (a line of the Preferences label)
more.currentLanguage = line(L.name);
moreEn.currentLanguage = code === 'en' ? NEVER : line(E.name);

var camEn = {};
for (var c in CAMERA_EN) camEn[c] = code === 'en' ? NEVER : line(CAMERA_EN[c]);
// German keeps the English word START as a plausible translation; do not count it as untranslated there.
if (code === 'de') camEn.studioStart = NEVER;

var i = ORDER.indexOf(code);
// frameY = the orange frame's top edge of the selected row (1 px below the row's top)
output.lang = { code: code, name: '^' + esc(L.name) + '$', rowY: String(ROW_Y[i]), rowTop: String(ROW_TOP[i]),
  frameY: String(ROW_TOP[i] + 1) };
output.more = more;
output.moreEn = moreEn;
output.camEn = camEn;
// All 9 language names as they appear in the sheet (never translated)
output.langNames = {};
for (var j = 0; j < ORDER.length; j++) output.langNames[ORDER[j]] = '^' + esc(T[ORDER[j]].name) + '$';
// Any language's sheet title / version line (to wait for the sheet or the page whatever the language)
var titles = [], versions = [];
for (var m = 0; m < ORDER.length; m++) { titles.push(esc(T[ORDER[m]].sheetTitle)); versions.push(esc(T[ORDER[m]].version)); }
output.anySheetTitle = '(' + titles.join('|') + ')';
output.anyVersion = '(?s)(' + versions.join('|') + ')[0-9].*';
