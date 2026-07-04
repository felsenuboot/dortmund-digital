/**
 * Lightweight i18n: German is the source language (keys are the German strings),
 * with English and Ukrainian dictionaries. Missing entries fall back to German.
 * Dates/times/relative values are formatted via Intl using `bcp47` per locale.
 */
export const LOCALES = ['de', 'en', 'uk'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'de';

export const LOCALE_NAMES: Record<Locale, string> = {
  de: 'Deutsch',
  en: 'English',
  uk: 'Українська',
};

export const BCP47: Record<Locale, string> = {
  de: 'de-DE',
  en: 'en-GB',
  uk: 'uk-UA',
};

type Dict = Record<string, string>;

const en: Dict = {
  // chrome
  Start: 'Home',
  Abfahrten: 'Departures',
  'Müll': 'Waste',
  Schulen: 'Schools',
  Sitzungen: 'Council',
  Datenschutz: 'Privacy',
  Impressum: 'Imprint',
  Hauptnavigation: 'Main navigation',
  'Dortmund — Startseite': 'Dortmund — Home',
  'Dunkles Design einschalten': 'Switch to dark mode',
  'Helles Design einschalten': 'Switch to light mode',
  Teilen: 'Share',
  'Link kopiert ✓': 'Link copied ✓',
  'Sprache / Language / Мова': 'Sprache / Language / Мова',
  'Ein unabhängiges Bürger-Projekt. Keine offizielle Seite der Stadt Dortmund.':
    "An independent citizens' project — not an official site of the City of Dortmund.",
  // home
  'Wetter, Verkehr, Schulen und der Stadtrat — das Wichtigste aus Dortmund auf einen Blick.':
    'Weather, transit, schools and the city council — the essentials of Dortmund at a glance.',
  'Stichwort-Alarm für den Stadtrat': 'Keyword alerts for the city council',
  'Lass dich per E-Mail benachrichtigen, sobald deine Themen — eine Straße, „Radweg", „Kita", der Phoenix-See — auf einer Tagesordnung des Dortmunder Rats erscheinen.':
    'Get notified by email as soon as your topics — a street, "cycle path", "nursery", the Phoenix See — appear on an agenda of the Dortmund council.',
  'E-Mail-Benachrichtigungen werden bald freigeschaltet. Bis dahin findest du die Tagesordnungen unter':
    'Email notifications will be enabled soon. Until then you can find the agendas under',
  // dashboard
  '⠿ Kacheln am Griff anordnen': '⠿ Drag the handle to rearrange tiles',
  'Zurücksetzen': 'Reset',
  'Kachel verschieben': 'Move tile',
  // card titles + states
  Wetter: 'Weather',
  'Nächste Abfahrten': 'Next departures',
  'Müll-Wecker': 'Waste reminder',
  'Ruhr-Pegel': 'Ruhr water level',
  'Luftqualität': 'Air quality',
  'Schulferien NRW': 'School holidays (NRW)',
  'Nächste Ratssitzung': 'Next council meeting',
  'Zurzeit nicht verfügbar.': 'Currently unavailable.',
  'Station Dortmund': 'Dortmund station',
  'Luftqualitätsindex (Umweltbundesamt)': 'Air quality index (Umweltbundesamt)',
  'Mehr beim WSV →': 'More at WSV →',
  'Wasserstand der Ruhr (Pegel Hattingen)': 'Ruhr water level (Hattingen gauge)',
  'Alle Sitzungen →': 'All meetings →',
  'Ganze Tagesordnung →': 'Full agenda →',
  'Tagesordnung noch nicht veröffentlicht.': 'Agenda not published yet.',
  'Zurzeit keine Sitzung angekündigt.': 'No meeting announced at the moment.',
  'Zurzeit keine Abfahrten.': 'No departures right now.',
  'Haltestelle wählen →': 'Choose a stop →',
  // waste card
  'Trage deine Straße ein, um hier die nächste Abfuhr zu sehen.':
    'Enter your street to see the next collection here.',
  'Alle Termine →': 'All dates →',
  'Adresse eintragen →': 'Enter address →',
  'Adresse manuell eingeben →': 'Enter address manually →',
  'Standort bestimmen für deine nächste Abfuhr:': 'Detect your location for your next collection:',
  'Standortbestimmung wird von deinem Browser nicht unterstützt.': 'Your browser does not support location detection.',
  'Adresse konnte nicht bestimmt werden.': 'Could not determine your address.',
  'Standortzugriff wurde abgelehnt.': 'Location access was denied.',
  'Keine Termine gefunden.': 'No dates found.',
  Restabfall: 'Residual waste',
  Restmüll: 'Residual waste',
  Bioabfall: 'Organic waste',
  Papier: 'Paper',
  'Gelber Sack': 'Yellow bag',
  'Gelbe Tonne': 'Yellow bin',
  // pages: shared
  'Quelle:': 'Source:',
  'Quellen:': 'Sources:',
  // muell page
  'Wann wird in deiner Straße abgeholt? Gib deine Adresse ein und sieh die nächsten Termine für Restabfall, Bioabfall, Papier und Gelben Sack.':
    'When is your street collected? Enter your address to see the next dates for residual, organic, paper and yellow-bag waste.',
  'Straße in Dortmund': 'Street in Dortmund',
  'Nr.': 'No.',
  'Abfuhrtermine anzeigen': 'Show collection dates',
  'Suche…': 'Searching…',
  '📍 Meinen Standort verwenden': '📍 Use my location',
  'Standort…': 'Locating…',
  'Meintest du:': 'Did you mean:',
  'Erinnerung aktivieren': 'Activate reminder',
  // abfahrten page
  'Wähle deine Haltestelle in Dortmund und sieh die nächsten Bus- und Bahnabfahrten in Echtzeit. Du kannst eine Haltestelle als Standard für die Startseite speichern.':
    'Pick your stop in Dortmund and see the next bus and rail departures in real time. You can save a stop as the default for the homepage.',
  'Haltestelle in Dortmund': 'Stop in Dortmund',
  'Als Standard für die Startseite': 'Set as homepage default',
  '✓ Als Standard gespeichert': '✓ Saved as default',
  // schulen page
  'Schulen & Ferien': 'Schools & holidays',
  'Alle Schulen in Dortmund und die kommenden Schulferien in Nordrhein-Westfalen.':
    'All schools in Dortmund and the upcoming school holidays in North Rhine-Westphalia.',
  'Nächste Schulferien (NRW)': 'Upcoming school holidays (NRW)',
  'Schulen in Dortmund': 'Schools in Dortmund',
  // sitzungen page
  'Kommende Ratssitzungen': 'Upcoming council meetings',
  'Rat, Ausschüsse und Gremien der Stadt Dortmund. Tagesordnungen erscheinen meist wenige Tage vor der Sitzung.':
    'Council, committees and bodies of the City of Dortmund. Agendas usually appear a few days before the meeting.',
  'Zurzeit sind keine kommenden Sitzungen angekündigt.': 'No upcoming meetings announced at the moment.',
};

const uk: Dict = {
  // chrome
  Start: 'Головна',
  Abfahrten: 'Відправлення',
  'Müll': 'Сміття',
  Schulen: 'Школи',
  Sitzungen: 'Засідання',
  Datenschutz: 'Конфіденційність',
  Impressum: 'Імпресум',
  Hauptnavigation: 'Головна навігація',
  'Dortmund — Startseite': 'Дортмунд — Головна',
  'Dunkles Design einschalten': 'Увімкнути темну тему',
  'Helles Design einschalten': 'Увімкнути світлу тему',
  Teilen: 'Поділитися',
  'Link kopiert ✓': 'Посилання скопійовано ✓',
  'Sprache / Language / Мова': 'Sprache / Language / Мова',
  'Ein unabhängiges Bürger-Projekt. Keine offizielle Seite der Stadt Dortmund.':
    'Незалежний громадський проєкт — не є офіційним сайтом міста Дортмунда.',
  // home
  'Wetter, Verkehr, Schulen und der Stadtrat — das Wichtigste aus Dortmund auf einen Blick.':
    'Погода, транспорт, школи та міська рада — найважливіше про Дортмунд з одного погляду.',
  'Stichwort-Alarm für den Stadtrat': 'Сповіщення за ключовими словами про міськраду',
  'Lass dich per E-Mail benachrichtigen, sobald deine Themen — eine Straße, „Radweg", „Kita", der Phoenix-See — auf einer Tagesordnung des Dortmunder Rats erscheinen.':
    'Отримуй сповіщення електронною поштою, щойно твої теми — вулиця, «велодоріжка», «дитсадок», Фенікс-Зее — з’являться в порядку денному Дортмундської ради.',
  'E-Mail-Benachrichtigungen werden bald freigeschaltet. Bis dahin findest du die Tagesordnungen unter':
    'Сповіщення електронною поштою скоро з’являться. До того часу порядки денні доступні в розділі',
  // dashboard
  '⠿ Kacheln am Griff anordnen': '⠿ Перетягуйте за маркер, щоб упорядкувати плитки',
  'Zurücksetzen': 'Скинути',
  'Kachel verschieben': 'Перемістити плитку',
  // card titles + states
  Wetter: 'Погода',
  'Nächste Abfahrten': 'Найближчі відправлення',
  'Müll-Wecker': 'Нагадування про сміття',
  'Ruhr-Pegel': 'Рівень води Рур',
  'Luftqualität': 'Якість повітря',
  'Schulferien NRW': 'Шкільні канікули (NRW)',
  'Nächste Ratssitzung': 'Наступне засідання ради',
  'Zurzeit nicht verfügbar.': 'Наразі недоступно.',
  'Station Dortmund': 'Станція Дортмунд',
  'Luftqualitätsindex (Umweltbundesamt)': 'Індекс якості повітря (Umweltbundesamt)',
  'Mehr beim WSV →': 'Докладніше на WSV →',
  'Wasserstand der Ruhr (Pegel Hattingen)': 'Рівень води Рур (пост Гаттінген)',
  'Alle Sitzungen →': 'Усі засідання →',
  'Ganze Tagesordnung →': 'Повний порядок денний →',
  'Tagesordnung noch nicht veröffentlicht.': 'Порядок денний ще не опубліковано.',
  'Zurzeit keine Sitzung angekündigt.': 'Наразі засідань не оголошено.',
  'Zurzeit keine Abfahrten.': 'Наразі відправлень немає.',
  'Haltestelle wählen →': 'Обрати зупинку →',
  // waste card
  'Trage deine Straße ein, um hier die nächste Abfuhr zu sehen.':
    'Введіть свою вулицю, щоб побачити тут найближчий вивіз.',
  'Alle Termine →': 'Усі дати →',
  'Adresse eintragen →': 'Ввести адресу →',
  'Adresse manuell eingeben →': 'Ввести адресу вручну →',
  'Standort bestimmen für deine nächste Abfuhr:': 'Визначте місцезнаходження для найближчого вивозу:',
  'Standortbestimmung wird von deinem Browser nicht unterstützt.': 'Ваш браузер не підтримує визначення місцезнаходження.',
  'Adresse konnte nicht bestimmt werden.': 'Не вдалося визначити адресу.',
  'Standortzugriff wurde abgelehnt.': 'Доступ до місцезнаходження відхилено.',
  'Keine Termine gefunden.': 'Дати не знайдено.',
  Restabfall: 'Залишкові відходи',
  Restmüll: 'Залишкові відходи',
  Bioabfall: 'Біовідходи',
  Papier: 'Папір',
  'Gelber Sack': 'Жовтий мішок',
  'Gelbe Tonne': 'Жовтий контейнер',
  // pages: shared
  'Quelle:': 'Джерело:',
  'Quellen:': 'Джерела:',
  // muell page
  'Wann wird in deiner Straße abgeholt? Gib deine Adresse ein und sieh die nächsten Termine für Restabfall, Bioabfall, Papier und Gelben Sack.':
    'Коли вивозять сміття на вашій вулиці? Введіть адресу й перегляньте найближчі дати для залишкових, біо-, паперових відходів і жовтого мішка.',
  'Straße in Dortmund': 'Вулиця в Дортмунді',
  'Nr.': '№',
  'Abfuhrtermine anzeigen': 'Показати дати вивозу',
  'Suche…': 'Пошук…',
  '📍 Meinen Standort verwenden': '📍 Використати моє місцезнаходження',
  'Standort…': 'Визначення…',
  'Meintest du:': 'Можливо, ви мали на увазі:',
  'Erinnerung aktivieren': 'Увімкнути нагадування',
  // abfahrten page
  'Wähle deine Haltestelle in Dortmund und sieh die nächsten Bus- und Bahnabfahrten in Echtzeit. Du kannst eine Haltestelle als Standard für die Startseite speichern.':
    'Оберіть свою зупинку в Дортмунді й перегляньте найближчі відправлення автобусів і потягів у реальному часі. Зупинку можна зберегти як типову для головної сторінки.',
  'Haltestelle in Dortmund': 'Зупинка в Дортмунді',
  'Als Standard für die Startseite': 'Зробити типовою для головної',
  '✓ Als Standard gespeichert': '✓ Збережено як типову',
  // schulen page
  'Schulen & Ferien': 'Школи та канікули',
  'Alle Schulen in Dortmund und die kommenden Schulferien in Nordrhein-Westfalen.':
    'Усі школи в Дортмунді та найближчі шкільні канікули в Північному Рейні-Вестфалії.',
  'Nächste Schulferien (NRW)': 'Найближчі шкільні канікули (NRW)',
  'Schulen in Dortmund': 'Школи в Дортмунді',
  // sitzungen page
  'Kommende Ratssitzungen': 'Майбутні засідання ради',
  'Rat, Ausschüsse und Gremien der Stadt Dortmund. Tagesordnungen erscheinen meist wenige Tage vor der Sitzung.':
    'Рада, комітети та органи міста Дортмунда. Порядки денні зазвичай з’являються за кілька днів до засідання.',
  'Zurzeit sind keine kommenden Sitzungen angekündigt.': 'Наразі майбутніх засідань не оголошено.',
};

const translations: Record<Exclude<Locale, 'de'>, Dict> = { en, uk };

export function translate(locale: Locale, s: string): string {
  if (locale === 'de') return s;
  return translations[locale]?.[s] ?? s;
}
