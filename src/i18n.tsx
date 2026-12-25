import { createContext, useContext } from "react";

export type Language = "en" | "de";

const english = {
  appTitleChatgpt: "ChatGPT Chat Submission",
  appTitleInstagram: "Instagram Data Export",
  appSubtitleChatgpt:
    "View, filter, and anonymize your chat history for the data donation",
  appSubtitleInstagram:
    "Review the files included in your Instagram data export",
  languageSwitch: "Switch language",
  languageEnglish: "English",
  languageGerman: "Deutsch",
  helpButton: "Help",
  unknownError: "Unknown error occurred",
  uploadChatgptStep1: "1. Go to ChatGPT to export your chat history",
  uploadChatgptInstructions:
    "Go to your ChatGPT account, select Settings, then Data Controls, and choose Export Data. Click the Export button.",
  uploadChatgptLink: "Open ChatGPT data controls",
  uploadChatgptStep2: "2. Check your email and download the file",
  uploadChatgptEmailInstructions:
    "You will receive an email with a link to download your ChatGPT history file.",
  uploadInstagramStep1: "1. Export your Instagram information",
  uploadInstagramInstructions:
    "Request your Instagram information in JSON format, then download the ZIP file and keep it intact. Only selected JSON files and reviewable media are used.",
  uploadStepChatgpt: "3. Upload the downloaded ZIP file here",
  uploadStepInstagram: "2. Upload the downloaded ZIP file here",
  uploadPromptChatgpt: "Drag and drop or select your ChatGPT export ZIP file:",
  uploadPromptInstagram:
    "Drag and drop or select your Instagram export ZIP file:",
  uploadLoading: "Processing ZIP file...",
  uploadLoadingHint: "This may take a moment",
  uploadDropHere: "Drop your ZIP file here",
  uploadChatgptButton: "Upload ChatGPT Export",
  uploadInstagramButton: "Upload Instagram Export",
  uploadSelectHint: "Drag & drop or click to select your ZIP file",
  uploadSupportsChatgpt: "Supports ChatGPT personal data export ZIP files",
  uploadSupportsInstagram: "Supports Instagram personal data export ZIP files",
  uploadFailedZip: "Please upload a ZIP file",
  uploadInvalidZip:
    "Invalid or corrupted ZIP file. Please re-download your ChatGPT export and try again.",
  uploadNoInstagramJson:
    "No supported Instagram JSON files found in the ZIP. Please upload the JSON-format Instagram export.",
  uploadNoChatgptConversations:
    "No ChatGPT conversations found in ZIP file. Please make sure you exported your data correctly from ChatGPT.",
  uploadFailedTitle: "Upload failed: {error}",
  uploadFailedHelp:
    "Please check the console for more details or contact support if the issue persists.",
  instagramOverview: "Instagram export overview",
  instagramFileCount:
    "{count} files and {sections} sections included in the preview",
  loadDifferentFile: "Load Different File",
  chatCountOne: "{count} conversation loaded",
  chatCountMany: "{count} conversations loaded",
  selectedCount: "{count} selected",
  helpChatgpt: "I did not receive my ChatGPT export file yet",
  helpInstagram: "I need help with my Instagram data export",
  conversations: "Conversations",
  selectAll: "Select All",
  chatReviewInstructions:
    "Review the chats included in your history before submitting them. Check for personal data that could identify you, such as names, and mask it. Double-click a word and select “Mask” to hide all occurrences. Please hide personal information such as names, phone numbers, and email addresses. Names of publicly known people, such as politicians, do not need to be hidden.",
  messageCountOne: "{count} message",
  messageCountMany: "{count} messages",
  maskSelectedText: 'Mask "{text}"',
  selectedTextMasked: '"{text}" added to masked words',
  showLess: "Show less",
  showMoreMessages: "+ {count} more messages",
  wordMasking: "Word Masking",
  wordMaskingDescription:
    "Add words or phrases to mask in your conversations. They will be replaced with █ characters.",
  enterWordToMask: "Enter word to mask...",
  maskedWordCountOne: "{count} word masked",
  maskedWordCountMany: "{count} words masked",
  noWordsMasked: "No words masked yet",
  noConversationsSelectedExport: "No conversations selected to export",
  exportDownloaded: "Export downloaded successfully",
  noConversationsSelectedSubmit: "No conversations selected to submit",
  submitting: "Submitting...",
  submittingDataTitle: "Complete Submission: Transmit Data",
  submittingDataDescription:
    "Click here to submit the data and continue in the study.",
  submitData: "Submit Data",
  dataSubmitted: "Data submitted successfully",
  submitFailed: "Failed to submit data. Please try again.",
  helpTitle: "Help and Support",
  helpChatgptDescription:
    "If you have a problem and cannot continue with this ChatGPT Chat Submission Tool, describe your issue here and we will help you submit your ChatGPT data:",
  helpInstagramDescription:
    "If you have a problem and cannot continue with this Instagram Export Tool, describe your issue here and we will help you submit your Instagram data:",
  helpMissingExport:
    "If you still have not received your {source} export data, briefly describe the issue below, save this page URL, submit the form, and return to this page once you receive it. Thank you for your contribution!",
  describeIssue: "Please describe your issue:",
  submitAndContinue: "Submit and Continue",
  continueAt: "Please continue at: {url}",
  notFound: "Oops! Page not found",
  returnHome: "Return to Home",
  previewNotIncludedTitle: "Not included in this preview",
  previewNotIncludedDescription:
    "Only selected JSON files and media associated with the reviewable views are retained. Other media and the listed export data are excluded from the sanitized ZIP.",
  excludedAds: "Ads information",
  excludedApps: "Apps and websites off Instagram",
  excludedConnections: "Connections",
  excludedPreferences: "Preferences",
  excludedInsights:
    "Other past Instagram insights, such as reach and interactions",
  excludedMedia:
    "Other files in your Instagram activity media folder, including reposts, reels, stories, and profile photos",
  excludedSecurity: "Other security and login information",
  loggedInformation: "Logged information",
  personalInformation: "Personal information",
  securityInformation: "Security and login information",
  instagramActivity: "Your Instagram activity",
  pageCountOne: "{count} page",
  pageCountMany: "{count} pages",
  sectionCountOne: "{count} section",
  sectionCountMany: "{count} sections",
  noReadableText: "No readable text was found in this section.",
  mediaCountOne: "{count} media item. Only one can be displayed at a time.",
  mediaCountMany: "{count} media items. Only one can be displayed at a time.",
  loadingMedia: "Loading media...",
  hideMedia: "Hide media",
  showImage: "Show image {number}",
  showVideo: "Show video {number}",
  image: "image",
  video: "video",
  media: "media",
  mediaAlt: "Instagram export media",
  maskMedia: "Mask",
  editMaskReason: "Edit reason",
  unmaskMedia: "Unmask",
  mediaLoadErrorMissing: "The media file could not be found in the ZIP.",
  mediaLoadError: "The media file could not be loaded.",
  mediaImageMasked: "Image masked",
  mediaVideoMasked: "Video masked",
  reasonLabel: "Reason: {reason}",
  browserCannotPlayVideo: "Your browser cannot play this video.",
  maskImageTitle: "Mask this {type}",
  maskDialogDescription:
    "The original media will be omitted from the submission and replaced with a placeholder and this reason.",
  maskReasonFace: "Contains a person's face",
  maskReasonPersonal: "Contains personal information",
  maskReasonSensitive: "Sensitive content",
  maskReasonTitle: "Reason",
  maskReasonCustom: "Custom reason",
  enterMaskReason: "Enter a reason...",
  applyMask: "Apply mask",
  maskedMediaCountOne: "{count} media item masked",
  maskedMediaCountMany: "{count} media items masked",
  unmaskAll: "Unmask all",
  maskedMediaDescription:
    "Masked media will not be included in the submitted ZIP.",
  instagramZipExport: "Instagram ZIP export",
  instagramZipDescription:
    "Edited images replace their originals. Excluded and unassociated media are removed. The developer download is available before review is complete.",
  downloadSanitizedZip: "Download sanitized ZIP",
  submitSanitizedZip: "Submit sanitized ZIP",
  sanitizedZipDownloaded: "Sanitized Instagram ZIP downloaded",
  sanitizedZipBuildError: "Could not build sanitized ZIP: {error}",
  sanitizedZipBuildErrorGeneric: "Could not build sanitized ZIP.",
  confirmInstagramSubmission: "Confirm Instagram data submission",
  confirmSanitizedZip:
    "Submit the sanitized Instagram ZIP? Masked media files will not be shared; their references will be replaced with placeholders.",
  cancel: "Cancel",
  confirmSubmission: "Confirm submission",
  sanitizedZipSubmitted: "Sanitized Instagram ZIP submitted successfully",
  sanitizedZipSubmitError: "Failed to submit Instagram ZIP: {error}",
  sanitizedZipSubmitErrorGeneric: "Failed to submit Instagram ZIP.",
  reviewOpenMedia: "Review {count} media item(s)",
  reviewComplete: "Review complete",
  reviewIncomplete: "Review required",
  reviewTitle: "Media review",
  reviewDescription:
    "Review each image and mask faces and other identifying details. This happens locally in your browser.",
  reviewPostQuestion:
    "Are other people besides you and your own children recognizable or named in this post?",
  reviewYes: "Yes",
  reviewNo: "No",
  reviewTextConfirmed:
    "I have masked names of other people using word masking and reviewed all affected images.",
  reviewTextInstructions:
    "Mask names using word masking. Expand the JSON data to inspect fields omitted from the summary.",
  reviewRawData: "Show complete JSON data",
  reviewAddWord: "Mask word",
  reviewImageQuestion:
    "Are other people besides you and your own children recognizable in this image?",
  reviewImageNeedsEdit: "Edit this image or exclude it before submitting.",
  reviewImageEdited: "Edited image will replace the original in the ZIP.",
  reviewEditImage: "Edit image",
  reviewPrevious: "Previous",
  reviewNext: "Next",
  reviewPosition: "{current} of {total}",
  reviewExcluded: "Excluded: {reason}",
  reviewExcludeMedia: "Exclude media",
  reviewVideoNote: "Videos are not covered by the mandatory image review.",
  reviewPending: "{count} item(s) still need review before submission.",
  reviewAllComplete: "All image reviews are complete.",
  reviewSubmitBlocked: "Complete all image reviews before submitting.",
  editorInstructions:
    "Drag over each area to hide it. Cover faces and all other identifying features.",
  editorPrivacyWarning:
    "Solid black is safer than pixelation; pixelation may not prevent recognition. If editing is not possible, exclude the image.",
  editorBlack: "Black out",
  editorPixel: "Pixelate",
  editorUndo: "Undo last area",
  editorSave: "Save edited image",
  editorCanvasLabel:
    "Image editor. Drag to select areas; alternatively exclude the image.",
  editorImageTooLarge:
    "This image is too large to edit safely. Exclude it instead.",
  editorLoadError:
    "The image could not be opened for editing. Exclude it instead.",
  editorCanvasError:
    "The image editor could not be initialized. Exclude the image instead.",
  editorUnsupportedFormat:
    "This image format cannot be safely edited. Exclude the image instead.",
  editorSaveError:
    "The edited image could not be saved in the original format.",
} as const;

export type TranslationKey = keyof typeof english;

const german: Record<TranslationKey, string> = {
  appTitleChatgpt: "ChatGPT-Chatübermittlung",
  appTitleInstagram: "Instagram-Datenexport",
  appSubtitleChatgpt:
    "Sieh dir deinen Chatverlauf an, filtere ihn und anonymisiere ihn für die Datenspende",
  appSubtitleInstagram: "Überprüfe die Dateien in deinem Instagram-Datenexport",
  languageSwitch: "Sprache wechseln",
  languageEnglish: "English",
  languageGerman: "Deutsch",
  helpButton: "Hilfe",
  unknownError: "Unbekannter Fehler",
  uploadChatgptStep1: "1. Öffne ChatGPT, um deinen Chatverlauf zu exportieren",
  uploadChatgptInstructions:
    "Öffne dein ChatGPT-Konto, wähle Einstellungen und dann Datenkontrollen. Wähle Daten exportieren und klicke auf „Exportieren“.",
  uploadChatgptLink: "ChatGPT-Datenkontrollen öffnen",
  uploadChatgptStep2: "2. Prüfe deine E-Mails und lade die Datei herunter",
  uploadChatgptEmailInstructions:
    "Du erhältst eine E-Mail mit einem Link zum Herunterladen deines ChatGPT-Verlaufs.",
  uploadInstagramStep1: "1. Exportiere deine Instagram-Informationen",
  uploadInstagramInstructions:
    "Fordere deine Instagram-Informationen im JSON-Format an, lade anschließend die ZIP-Datei herunter und entpacke sie nicht. Verwendet werden nur ausgewählte JSON-Dateien und überprüfbare Medien.",
  uploadStepChatgpt: "3. Lade hier die heruntergeladene ZIP-Datei hoch",
  uploadStepInstagram: "2. Lade hier die heruntergeladene ZIP-Datei hoch",
  uploadPromptChatgpt:
    "Ziehe deine ChatGPT-Export-ZIP-Datei hierher oder wähle sie aus:",
  uploadPromptInstagram:
    "Ziehe deine Instagram-Export-ZIP-Datei hierher oder wähle sie aus:",
  uploadLoading: "ZIP-Datei wird verarbeitet...",
  uploadLoadingHint: "Das kann einen Moment dauern",
  uploadDropHere: "Lege die ZIP-Datei hier ab",
  uploadChatgptButton: "ChatGPT-Export hochladen",
  uploadInstagramButton: "Instagram-Export hochladen",
  uploadSelectHint:
    "Ziehe die ZIP-Datei hierher oder klicke, um sie auszuwählen",
  uploadSupportsChatgpt:
    "Unterstützt ZIP-Dateien persönlicher ChatGPT-Datenexporte",
  uploadSupportsInstagram:
    "Unterstützt ZIP-Dateien persönlicher Instagram-Datenexporte",
  uploadFailedZip: "Bitte lade eine ZIP-Datei hoch",
  uploadInvalidZip:
    "Ungültige oder beschädigte ZIP-Datei. Lade deinen ChatGPT-Export erneut herunter und versuche es noch einmal.",
  uploadNoInstagramJson:
    "In der ZIP-Datei wurden keine unterstützten Instagram-JSON-Dateien gefunden. Bitte lade den Instagram-Export im JSON-Format hoch.",
  uploadNoChatgptConversations:
    "In der ZIP-Datei wurden keine ChatGPT-Unterhaltungen gefunden. Bitte prüfe, ob du deine Daten korrekt exportiert hast.",
  uploadFailedTitle: "Upload fehlgeschlagen: {error}",
  uploadFailedHelp:
    "Weitere Informationen findest du in der Konsole. Wenn das Problem weiterhin besteht, wende dich an den Support.",
  instagramOverview: "Übersicht des Instagram-Exports",
  instagramFileCount:
    "{count} Dateien und {sections} Abschnitte in der Vorschau enthalten",
  loadDifferentFile: "Andere Datei laden",
  chatCountOne: "{count} Unterhaltung geladen",
  chatCountMany: "{count} Unterhaltungen geladen",
  selectedCount: "{count} ausgewählt",
  helpChatgpt: "Ich habe meine ChatGPT-Exportdatei noch nicht erhalten",
  helpInstagram: "Ich brauche Hilfe mit meinem Instagram-Datenexport",
  conversations: "Unterhaltungen",
  selectAll: "Alle auswählen",
  chatReviewInstructions:
    "Überprüfe die enthaltenen Chats, bevor du sie übermittelst. Achte auf persönliche Daten, anhand derer man dich erkennen könnte, zum Beispiel Namen, und maskiere sie. Doppelklicke auf ein Wort und wähle „Maskieren“, um alle Vorkommen auszublenden. Bitte maskiere persönliche Informationen wie Namen, Telefonnummern und E-Mail-Adressen. Namen allgemein bekannter Personen, etwa Politikerinnen und Politiker, müssen nicht ausgeblendet werden.",
  messageCountOne: "{count} Nachricht",
  messageCountMany: "{count} Nachrichten",
  maskSelectedText: "„{text}“ maskieren",
  selectedTextMasked:
    "„{text}“ wurde zu den zu maskierenden Wörtern hinzugefügt",
  showLess: "Weniger anzeigen",
  showMoreMessages: "+ {count} weitere Nachrichten",
  wordMasking: "Wortmaskierung",
  wordMaskingDescription:
    "Füge Wörter oder Ausdrücke hinzu, die in deinen Unterhaltungen maskiert werden sollen. Sie werden durch █ ersetzt.",
  enterWordToMask: "Zu maskierendes Wort eingeben...",
  maskedWordCountOne: "{count} Wort maskiert",
  maskedWordCountMany: "{count} Wörter maskiert",
  noWordsMasked: "Noch keine Wörter maskiert",
  noConversationsSelectedExport:
    "Keine Unterhaltungen für den Export ausgewählt",
  exportDownloaded: "Export erfolgreich heruntergeladen",
  noConversationsSelectedSubmit:
    "Keine Unterhaltungen zur Übermittlung ausgewählt",
  submitting: "Wird übermittelt...",
  submittingDataTitle: "Daten übermitteln",
  submittingDataDescription:
    "Klicke hier, um die Daten zu übermitteln und mit der Studie fortzufahren.",
  submitData: "Daten übermitteln",
  dataSubmitted: "Daten erfolgreich übermittelt",
  submitFailed:
    "Daten konnten nicht übermittelt werden. Bitte versuche es erneut.",
  helpTitle: "Hilfe und Support",
  helpChatgptDescription:
    "Wenn du ein Problem hast und mit diesem ChatGPT-Übermittlungstool nicht fortfahren kannst, beschreibe es hier. Wir helfen dir bei der Übermittlung deiner ChatGPT-Daten:",
  helpInstagramDescription:
    "Wenn du ein Problem hast und mit diesem Instagram-Exporttool nicht fortfahren kannst, beschreibe es hier. Wir helfen dir bei der Übermittlung deiner Instagram-Daten:",
  helpMissingExport:
    "Falls du deinen {source}-Datenexport noch nicht erhalten hast, beschreibe das Problem kurz unten, speichere die URL dieser Seite, übermittle das Formular und kehre hierher zurück, sobald du den Export erhalten hast. Vielen Dank für deinen Beitrag!",
  describeIssue: "Bitte beschreibe dein Problem:",
  submitAndContinue: "Übermitteln und fortfahren",
  continueAt: "Bitte fahre hier fort: {url}",
  notFound: "Hoppla! Seite nicht gefunden",
  returnHome: "Zurück zur Startseite",
  previewNotIncludedTitle: "Nicht in dieser Vorschau enthalten",
  previewNotIncludedDescription:
    "Nur ausgewählte JSON-Dateien und Medien aus den überprüfbaren Ansichten bleiben erhalten. Andere Medien und die aufgeführten Exportdaten werden aus der bereinigten ZIP-Datei ausgeschlossen.",
  excludedAds: "Werbeinformationen",
  excludedApps: "Apps und Websites außerhalb von Instagram",
  excludedConnections: "Verbindungen",
  excludedPreferences: "Einstellungen",
  excludedInsights:
    "Weitere Instagram-Statistiken aus der Vergangenheit, etwa Reichweite und Interaktionen",
  excludedMedia:
    "Weitere Dateien aus dem Instagram-Aktivitätsmedienordner, darunter Reposts, Reels, Stories und Profilbilder",
  excludedSecurity: "Weitere Sicherheits- und Anmeldeinformationen",
  loggedInformation: "Protokollierte Informationen",
  personalInformation: "Persönliche Informationen",
  securityInformation: "Sicherheits- und Anmeldeinformationen",
  instagramActivity: "Deine Instagram-Aktivitäten",
  pageCountOne: "{count} Seite",
  pageCountMany: "{count} Seiten",
  sectionCountOne: "{count} Abschnitt",
  sectionCountMany: "{count} Abschnitte",
  noReadableText: "In diesem Abschnitt wurde kein lesbarer Text gefunden.",
  mediaCountOne:
    "{count} Medienobjekt. Es kann jeweils nur eines angezeigt werden.",
  mediaCountMany:
    "{count} Medienobjekte. Es kann jeweils nur eines angezeigt werden.",
  loadingMedia: "Medien werden geladen...",
  hideMedia: "Medien ausblenden",
  showImage: "Bild {number} anzeigen",
  showVideo: "Video {number} anzeigen",
  image: "Bild",
  video: "Video",
  media: "Medium",
  mediaAlt: "Medium aus dem Instagram-Export",
  maskMedia: "Maskieren",
  editMaskReason: "Begründung bearbeiten",
  unmaskMedia: "Maskierung aufheben",
  mediaLoadErrorMissing:
    "Die Mediendatei wurde in der ZIP-Datei nicht gefunden.",
  mediaLoadError: "Die Mediendatei konnte nicht geladen werden.",
  mediaImageMasked: "Bild maskiert",
  mediaVideoMasked: "Video maskiert",
  reasonLabel: "Begründung: {reason}",
  browserCannotPlayVideo: "Dein Browser kann dieses Video nicht abspielen.",
  maskImageTitle: "{type} maskieren",
  maskDialogDescription:
    "Das Originalmedium wird nicht übermittelt und durch einen Platzhalter mit dieser Begründung ersetzt.",
  maskReasonFace: "Enthält das Gesicht einer Person",
  maskReasonPersonal: "Enthält persönliche Informationen",
  maskReasonSensitive: "Sensibler Inhalt",
  maskReasonTitle: "Begründung",
  maskReasonCustom: "Eigene Begründung",
  enterMaskReason: "Begründung eingeben...",
  applyMask: "Maskierung anwenden",
  maskedMediaCountOne: "{count} Medienobjekt maskiert",
  maskedMediaCountMany: "{count} Medienobjekte maskiert",
  unmaskAll: "Alle Maskierungen aufheben",
  maskedMediaDescription:
    "Maskierte Medien werden nicht in die übermittelte ZIP-Datei aufgenommen.",
  instagramZipExport: "Instagram-ZIP-Export",
  instagramZipDescription:
    "Bearbeitete Bilder ersetzen die Originale. Ausgeschlossene und nicht zugeordnete Medien werden entfernt. Der Entwickler-Download ist auch vor Abschluss der Prüfung möglich.",
  downloadSanitizedZip: "Bereinigte ZIP-Datei herunterladen",
  submitSanitizedZip: "Bereinigte ZIP-Datei übermitteln",
  sanitizedZipDownloaded: "Bereinigte Instagram-ZIP-Datei heruntergeladen",
  sanitizedZipBuildError:
    "Bereinigte ZIP-Datei konnte nicht erstellt werden: {error}",
  sanitizedZipBuildErrorGeneric:
    "Bereinigte ZIP-Datei konnte nicht erstellt werden.",
  confirmInstagramSubmission: "Übermittlung der Instagram-Daten bestätigen",
  confirmSanitizedZip:
    "Bereinigte Instagram-ZIP-Datei übermitteln? Maskierte Medien werden nicht geteilt; ihre Verweise werden durch Platzhalter ersetzt.",
  cancel: "Abbrechen",
  confirmSubmission: "Übermittlung bestätigen",
  sanitizedZipSubmitted:
    "Bereinigte Instagram-ZIP-Datei erfolgreich übermittelt",
  sanitizedZipSubmitError:
    "Instagram-ZIP-Datei konnte nicht übermittelt werden: {error}",
  sanitizedZipSubmitErrorGeneric:
    "Instagram-ZIP-Datei konnte nicht übermittelt werden.",
  reviewOpenMedia: "{count} Medien ansehen und prüfen",
  reviewComplete: "Prüfung abgeschlossen",
  reviewIncomplete: "Prüfung erforderlich",
  reviewTitle: "Medienprüfung",
  reviewDescription:
    "Prüfe jedes Bild und verdecke Gesichter und weitere identifizierende Merkmale. Die Bearbeitung erfolgt lokal im Browser.",
  reviewPostQuestion:
    "Sind auf diesem Beitrag außer dir und deinen eigenen Kindern weitere Personen erkennbar oder werden sie genannt?",
  reviewYes: "Ja",
  reviewNo: "Nein",
  reviewTextConfirmed:
    "Ich habe Namen weiterer Personen mit der Wortmaskierung unkenntlich gemacht und alle betroffenen Bilder geprüft.",
  reviewTextInstructions:
    "Maskiere Namen mit der Wortmaskierung. Öffne die JSON-Daten, um auch Felder außerhalb der Zusammenfassung zu prüfen.",
  reviewRawData: "Vollständige JSON-Daten anzeigen",
  reviewAddWord: "Wort maskieren",
  reviewImageQuestion:
    "Sind auf diesem Bild außer dir und deinen eigenen Kindern weitere Personen erkennbar?",
  reviewImageNeedsEdit:
    "Bearbeite dieses Bild oder schließe es vor der Spende aus.",
  reviewImageEdited:
    "Das bearbeitete Bild ersetzt das Original in der ZIP-Datei.",
  reviewEditImage: "Bild bearbeiten",
  reviewPrevious: "Zurück",
  reviewNext: "Weiter",
  reviewPosition: "{current} von {total}",
  reviewExcluded: "Ausgeschlossen: {reason}",
  reviewExcludeMedia: "Medium ausschließen",
  reviewVideoNote: "Videos sind nicht Teil der verpflichtenden Bildprüfung.",
  reviewPending: "Noch {count} Einträge vor der Spende zu prüfen.",
  reviewAllComplete: "Alle Bildprüfungen sind abgeschlossen.",
  reviewSubmitBlocked: "Bitte schließe vor der Spende alle Bildprüfungen ab.",
  editorInstructions:
    "Ziehe über jeden Bereich, der verdeckt werden soll. Verdecke Gesichter und alle weiteren identifizierenden Merkmale.",
  editorPrivacyWarning:
    "Schwärzen ist sicherer als Verpixeln; Verpixelung verhindert die Erkennung nicht immer. Schließe das Bild aus, falls eine Bearbeitung nicht möglich ist.",
  editorBlack: "Schwärzen",
  editorPixel: "Verpixeln",
  editorUndo: "Letzten Bereich zurücknehmen",
  editorSave: "Bearbeitetes Bild speichern",
  editorCanvasLabel:
    "Bildeditor. Bereiche durch Ziehen auswählen; alternativ das Bild ausschließen.",
  editorImageTooLarge:
    "Dieses Bild ist zu groß für eine sichere Bearbeitung. Schließe es stattdessen aus.",
  editorLoadError:
    "Das Bild konnte nicht zur Bearbeitung geöffnet werden. Schließe es stattdessen aus.",
  editorCanvasError:
    "Der Bildeditor konnte nicht initialisiert werden. Schließe das Bild stattdessen aus.",
  editorUnsupportedFormat:
    "Dieses Bildformat kann nicht sicher bearbeitet werden. Schließe das Bild stattdessen aus.",
  editorSaveError:
    "Das bearbeitete Bild konnte nicht im ursprünglichen Format gespeichert werden.",
};

const translations: Record<Language, Record<TranslationKey, string>> = {
  en: english,
  de: german,
};

export type TranslationValues = Record<string, string | number>;
export type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey, values?: TranslationValues) => string;
};

export const LanguageContext = createContext<LanguageContextValue | null>(null);

export const getInitialLanguage = (): Language =>
  window.localStorage.getItem("chat-unpacker-language") === "de" ? "de" : "en";

export const translate = (
  language: Language,
  key: TranslationKey,
  values: TranslationValues = {},
) =>
  translations[language][key].replace(/\{(\w+)\}/g, (_, name: string) =>
    String(values[name] ?? `{${name}}`),
  );

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};
