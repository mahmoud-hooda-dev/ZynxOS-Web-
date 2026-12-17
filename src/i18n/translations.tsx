import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { getLanguageOption, LanguageOption } from './languages';

export const EN_STRINGS = {
  // Navigation & Auth
  navShowcase: 'Showcase',
  navArchitecture: 'Architecture',
  navReleases: 'Releases',
  navNews: 'News',
  logInSignUp: 'Log In / Sign Up',
  signOut: 'Sign Out',

  // Category Pill & Theme
  catAll: 'All',
  catApps: 'Apps',
  catZynxOS3: 'ZynxOS 3',
  catApkReleases: 'APK Releases',
  catSystemNews: 'System News',
  themeToLight: 'Switch to Light Mist Mode',
  themeToDark: 'Switch to Pure OLED Dark Mode',

  // Hero
  heroBadge: 'ZynxOS 3.0 · Official Ecosystem & Release Hub',
  heroSubtitle:
    'Pure OLED Liquid Glass software, Rabbit AI across Android and the web, and cryptographically verified system releases in one unified portal.',
  heroExplore: 'Explore Apps & Releases',
  heroCheckOta: 'Check OTA Update',
  heroScroll: 'Scroll',

  // Apps Showcase
  showcaseEyebrow: 'Flagship Ecosystem Catalog · ZynxOS 3.0',
  showcaseTitle: 'Apps, Rabbit AI & Core Releases',
  platAll: 'All Platforms',
  platCore: 'ZynxOS Core',
  noPackagesMatch: 'No ZynxOS packages match the current category and platform combination.',
  resetPlatformFilter: 'Reset Platform Filter',
  verifiedBadge: 'Verified',
  betaBadge: 'Beta',
  unofficialBadge: 'Unofficial',
  neuralVoicesLabel: 'Gemini Neural Voices:',
  downloadApk: 'Download APK',
  updateNow: 'Update Now',
  launchWebApp: 'Launch Web App',
  checkUpdates: 'Check for Updates',
  viewChangelog: 'View Changelog',

  // Architecture Bento
  archEyebrow: 'ZynxOS 3.0 Architecture · Engineered by Mahmoud',
  archTitle: 'Liquid Glass Optics & Rabbit AI Surface',
  archCard1Sub: '01. Morphing Rabbit AI Surface',
  archCard1Title: 'Zero-Surroundings Morphing Pill & Gemini Neural Voices',
  archCard1Desc:
    'Test the signature Rabbit AI V3.0 input surface and tap any neural voice below for live inline Speaker read-aloud.',
  askRabbitPlaceholder: 'Ask Rabbit AI...',
  readAloud: 'Read Aloud',
  speaking: 'Speaking...',
  archCard2Sub: '02. True OLED & Light Mist Calibration',
  archCard2Title: 'Zero Blue-Tinted Dark Surfaces',
  archCard2Desc:
    'Dark mode locks the canvas to pure #000000 while frosted cards float in neutral #131314 charcoal at 72% opacity with 22px backdrop blur and 150% saturation.',
  archCard3Sub: '03. Prismatic Edge Optics',
  archCard3Title: 'Pointer-Reactive Glass Rim',
  archCard3Desc:
    'Move across any Liquid Glass surface to bend subtle iridescent light along its 1px hairline border—keeping interior typography crisp and unobstructed.',
  archCard4Sub: '04. Spring Motion & Keyless Navigation',
  archCard4Title: 'Built for Fluid 120Hz Displays & Legacy Devices Alike',
  archCard4Desc:
    'From Android 6.0 handsets to flagship Android 17 hardware and desktop browsers, ZynxOS coordinates blur-to-sharp reveals using GPU-composited transforms and opacity.',

  // Releases Ledger
  ledgerEyebrow: 'Signed Distribution · SHA-256 Verified',
  ledgerTitle: 'APK Releases & Checksum Ledger',
  channelAll: 'All',
  channelStable: 'Stable',
  channelRc: 'Release Candidate',
  colPackage: 'Package',
  colVersionBuild: 'Version & Build',
  colCompatibility: 'Compatibility',
  colSize: 'Size',
  colActions: 'Actions',
  labelTarget: 'Target',
  labelPackageDate: 'Package · Date',
  notesBtn: 'Notes',
  apkBtn: 'APK',

  // News Dispatches
  newsEyebrow: 'Official Bulletins · ZynxOS Engineering',
  newsTitle: 'System News & Dispatches',
  verifiedByOwner: 'Verified by Owner',
  officialBulletin: 'Official Release Bulletin',
  openFullDispatch: 'Open Full Dispatch',
  readDispatch: 'Read Dispatch',

  // Footer
  footerTagline: '© 2026 ZynxOS. Official Ecosystem, Rabbit AI & Release Portal.',
  footerApkChecksums: 'APK Checksums',
  footerOtaChecker: 'OTA Checker',

  // Zynx AI Chat
  zynxAiSubtitle: 'ZynxOS Support · Fast Guide & Navigation',
  zynxAiWelcome:
    'Hi, I\'m Zynx AI. Ask me anything about ZynxOS, Rabbit AI V3.0 Beta, APKs, or just say "take me there" to jump straight to any feature.',
  zynxAiPlaceholder: "Ask Zynx AI or say 'take me there'...",
  zynxQuick1: 'Take me to Rabbit AI V3.0',
  zynxQuick2: 'Verify an APK checksum',
  zynxQuick3: 'Rabbit Ultra scooter note',
  zynxQuick4: 'Open OTA Update Checker',
  zynxOpenedPrefix: 'Opened:',
  zynxChipApkLedger: 'APK Ledger',
  zynxChipOtaChecker: 'OTA Checker',

  // Language Picker Modal
  langButtonTitle: 'Language',
  langModalTitle: 'Select Language',
  langModalSubtitle: 'All Global Languages · Instant Switch & Live AI Localization',
  langSearchPlaceholder: 'Search any language (English, العربية, Español, 日本語...)',
  langPopular: 'Popular Languages',
  langAll: 'All World Languages',
  langNoResults: 'No matching languages found.',
  langTranslating: 'Adapting interface...',
};

export type TranslationStrings = typeof EN_STRINGS;
export type TranslationKey = keyof TranslationStrings;

const PARTIAL_DICTIONARIES: Record<string, Partial<TranslationStrings>> = {
  ar: {
    navShowcase: 'التطبيقات',
    navArchitecture: 'البنية',
    navReleases: 'الإصدارات',
    navNews: 'الأخبار',
    logInSignUp: 'تسجيل الدخول / حساب جديد',
    signOut: 'تسجيل الخروج',
    catAll: 'الكل',
    catApps: 'التطبيقات',
    catZynxOS3: 'ZynxOS 3',
    catApkReleases: 'ملفات APK',
    catSystemNews: 'أخبار النظام',
    themeToLight: 'التبديل إلى الوضع الفاتح',
    themeToDark: 'التبديل إلى وضع OLED الداكن',
    heroBadge: 'ZynxOS 3.0 · المنظومة الرسمية ومركز الإصدارات',
    heroSubtitle:
      'برمجيات OLED Liquid Glass النقية، وتطبيق Rabbit AI على أندرويد والويب، وإصدارات نظام موثقة بتوقيع رقمي في بوابة واحدة موحدة.',
    heroExplore: 'استكشف التطبيقات والإصدارات',
    heroCheckOta: 'فحص تحديث OTA',
    heroScroll: 'مرّر للأسفل',
    showcaseEyebrow: 'دليل المنظومة الرئيسي · ZynxOS 3.0',
    showcaseTitle: 'التطبيقات و Rabbit AI وإصدارات النظام',
    platAll: 'كل المنصات',
    platCore: 'نواة ZynxOS',
    noPackagesMatch: 'لا توجد حزم ZynxOS مطابقة للتصنيف والمنصة المحددين.',
    resetPlatformFilter: 'إعادة ضبط المنصة',
    verifiedBadge: 'موثّق',
    betaBadge: 'تجريبي',
    unofficialBadge: 'غير رسمي',
    neuralVoicesLabel: 'أصوات Gemini العصبية:',
    downloadApk: 'تنزيل APK',
    updateNow: 'تحديث الآن',
    launchWebApp: 'تشغيل تطبيق الويب',
    checkUpdates: 'التحقق من التحديثات',
    viewChangelog: 'سجل التغييرات',
    archEyebrow: 'هندسة ZynxOS 3.0 · تطوير محمود',
    archTitle: 'زجاج Liquid Glass السائل وواجهة Rabbit AI',
    archCard1Sub: '01. واجهة Rabbit AI المتحولة',
    archCard1Title: 'شريط بحث متحول بلا حدود وأصوات Gemini العصبية',
    archCard1Desc:
      'جرّب واجهة إدخال Rabbit AI V3.0 واضغط على أي صوت عصبي أدناه للاستماع الفوري.',
    askRabbitPlaceholder: 'اسأل Rabbit AI...',
    readAloud: 'قراءة بصوت عالٍ',
    speaking: 'جارٍ التحدث...',
    archCard2Sub: '02. معايرة OLED النقي والوضع الفاتح',
    archCard2Title: 'أسطح داكنة نقية بلا أي زرقة',
    archCard3Sub: '03. بصريات الحواف المنشورية',
    archCard3Title: 'إطار زجاجي متفاعل مع المؤشر',
    archCard4Sub: '04. حركة مرنة وتنقل بدون مفاتيح',
    archCard4Title: 'مصمم لشاشات 120Hz السلسة والأجهزة الأقدم على حد سواء',
    ledgerEyebrow: 'توزيع موقّع · موثّق بـ SHA-256',
    ledgerTitle: 'إصدارات APK وسجل التحقق',
    channelAll: 'الكل',
    channelStable: 'مستقر',
    channelRc: 'مرشح للإصدار',
    colPackage: 'الحزمة',
    colVersionBuild: 'الإصدار والبناء',
    colCompatibility: 'التوافق',
    colSize: 'الحجم',
    colActions: 'الإجراءات',
    labelTarget: 'التوافق',
    labelPackageDate: 'الحجم · التاريخ',
    notesBtn: 'الملاحظات',
    apkBtn: 'APK',
    newsEyebrow: 'النشرات الرسمية · هندسة ZynxOS',
    newsTitle: 'أخبار النظام والتحديثات',
    verifiedByOwner: 'موثّق من المالك',
    officialBulletin: 'نشرة إصدار رسمية',
    openFullDispatch: 'فتح النشرة الكاملة',
    readDispatch: 'قراءة المقال',
    footerTagline: '© 2026 ZynxOS. المنظومة الرسمية وبوابة Rabbit AI والإصدارات.',
    footerApkChecksums: 'تحقق APK',
    footerOtaChecker: 'فاحص OTA',
    zynxAiSubtitle: 'دعم ZynxOS · المساعد السريع والتنقل',
    zynxAiWelcome:
      'مرحباً، أنا Zynx AI. اسألني عن ZynxOS أو Rabbit AI V3.0 Beta أو ملفات APK، أو قل "خذني إلى هناك" للانتقال مباشرةً.',
    zynxAiPlaceholder: 'اسأل Zynx AI أو قل "خذني إلى هناك"...',
    zynxQuick1: 'خذني إلى Rabbit AI V3.0',
    zynxQuick2: 'التحقق من بصمة APK',
    zynxQuick3: 'ملاحظة سكوتر Rabbit Ultra',
    zynxQuick4: 'فتح فاحص تحديثات OTA',
    zynxOpenedPrefix: 'تم الفتح:',
    zynxChipApkLedger: 'سجل APK',
    zynxChipOtaChecker: 'فاحص OTA',
    langButtonTitle: 'اللغة',
    langModalTitle: 'اختر اللغة',
    langModalSubtitle: 'جميع لغات العالم · تبديل فوري ودعم كامل من Zynx AI',
    langSearchPlaceholder: 'ابحث عن أي لغة (العربية، English، Español...)',
    langPopular: 'اللغات الشائعة',
    langAll: 'جميع لغات العالم',
    langNoResults: 'لم يتم العثور على لغات مطابقة.',
    langTranslating: 'جارٍ ضبط اللغة...',
  },
  es: {
    navShowcase: 'Aplicaciones',
    navArchitecture: 'Arquitectura',
    navReleases: 'Lanzamientos',
    navNews: 'Noticias',
    logInSignUp: 'Iniciar sesión / Registrarse',
    signOut: 'Cerrar sesión',
    catAll: 'Todo',
    catApps: 'Apps',
    catApkReleases: 'Versiones APK',
    catSystemNews: 'Noticias',
    themeToLight: 'Cambiar al modo claro Mist',
    themeToDark: 'Cambiar al modo oscuro OLED',
    heroBadge: 'ZynxOS 3.0 · Ecosistema Oficial y Centro de Lanzamientos',
    heroSubtitle:
      'Software Liquid Glass OLED puro, Rabbit AI en Android y la web, y lanzamientos verificados criptográficamente en un solo portal.',
    heroExplore: 'Explorar Apps y Lanzamientos',
    heroCheckOta: 'Buscar actualización OTA',
    heroScroll: 'Desplazar',
    showcaseEyebrow: 'Catálogo principal · ZynxOS 3.0',
    showcaseTitle: 'Apps, Rabbit AI y Lanzamientos',
    platAll: 'Todas las plataformas',
    downloadApk: 'Descargar APK',
    updateNow: 'Actualizar ahora',
    launchWebApp: 'Abrir Web App',
    checkUpdates: 'Buscar actualizaciones',
    viewChangelog: 'Ver cambios',
    verifiedBadge: 'Verificado',
    betaBadge: 'Beta',
    unofficialBadge: 'No oficial',
    ledgerEyebrow: 'Distribución firmada · Verificado SHA-256',
    ledgerTitle: 'Lanzamientos APK y Registro',
    channelAll: 'Todo',
    channelStable: 'Estable',
    newsEyebrow: 'Boletines oficiales · Ingeniería ZynxOS',
    newsTitle: 'Noticias del Sistema',
    verifiedByOwner: 'Verificado por el Propietario',
    openFullDispatch: 'Abrir comunicado completo',
    readDispatch: 'Leer artículo',
    langModalTitle: 'Seleccionar idioma',
    langModalSubtitle: 'Todos los idiomas globales · Cambio instantáneo',
    langSearchPlaceholder: 'Buscar cualquier idioma...',
    langPopular: 'Idiomas populares',
    langAll: 'Todos los idiomas del mundo',
    langTranslating: 'Adaptando interfaz...',
  },
  fr: {
    navShowcase: 'Vitrine',
    navArchitecture: 'Architecture',
    navReleases: 'Versions',
    navNews: 'Actualités',
    logInSignUp: 'Connexion / Inscription',
    signOut: 'Déconnexion',
    catAll: 'Tout',
    catApps: 'Apps',
    catApkReleases: 'Fichiers APK',
    catSystemNews: 'Actualités',
    heroBadge: 'ZynxOS 3.0 · Écosystème Officiel & Centre des Versions',
    heroSubtitle:
      'Logiciel Liquid Glass OLED pur, Rabbit AI sur Android et le web, et versions système vérifiées dans un portail unifié.',
    heroExplore: 'Explorer les Apps',
    heroCheckOta: 'Vérifier mise à jour OTA',
    heroScroll: 'Défiler',
    showcaseEyebrow: 'Catalogue phare · ZynxOS 3.0',
    showcaseTitle: 'Apps, Rabbit AI & Versions',
    platAll: 'Toutes les plateformes',
    downloadApk: 'Télécharger APK',
    updateNow: 'Mettre à jour',
    launchWebApp: 'Ouvrir Web App',
    checkUpdates: 'Vérifier les mises à jour',
    viewChangelog: 'Notes de version',
    verifiedBadge: 'Vérifié',
    betaBadge: 'Bêta',
    unofficialBadge: 'Non officiel',
    ledgerTitle: 'Versions APK & Registre SHA-256',
    newsTitle: 'Actualités du Système',
    verifiedByOwner: 'Vérifié par le Propriétaire',
    langModalTitle: 'Choisir la langue',
    langModalSubtitle: 'Toutes les langues · Changement instantané',
    langSearchPlaceholder: 'Rechercher une langue...',
    langPopular: 'Langues populaires',
    langAll: 'Toutes les langues',
    langTranslating: 'Traduction de l’interface...',
  },
  de: {
    navShowcase: 'Apps',
    navArchitecture: 'Architektur',
    navReleases: 'Releases',
    navNews: 'Neuigkeiten',
    logInSignUp: 'Anmelden / Registrieren',
    signOut: 'Abmelden',
    catAll: 'Alle',
    catApps: 'Apps',
    catApkReleases: 'APK-Releases',
    catSystemNews: 'System-News',
    heroBadge: 'ZynxOS 3.0 · Offizielles Ökosystem & Release-Hub',
    heroSubtitle:
      'Reine OLED Liquid Glass Software, Rabbit AI für Android und Web sowie kryptografisch geprüfte System-Releases in einem Portal.',
    heroExplore: 'Apps & Releases entdecken',
    heroCheckOta: 'OTA-Update prüfen',
    heroScroll: 'Scrollen',
    platAll: 'Alle Plattformen',
    downloadApk: 'APK herunterladen',
    updateNow: 'Jetzt aktualisieren',
    launchWebApp: 'Web-App starten',
    checkUpdates: 'Nach Updates suchen',
    viewChangelog: 'Änderungsprotokoll',
    verifiedBadge: 'Verifiziert',
    betaBadge: 'Beta',
    unofficialBadge: 'Inoffiziell',
    langModalTitle: 'Sprache wählen',
    langSearchPlaceholder: 'Sprache suchen...',
    langPopular: 'Beliebte Sprachen',
    langAll: 'Alle Sprachen weltweit',
  },
  it: {
    navShowcase: 'App',
    navArchitecture: 'Architettura',
    navReleases: 'Rilasci',
    navNews: 'Notizie',
    logInSignUp: 'Accedi / Registrati',
    catAll: 'Tutto',
    catApkReleases: 'Rilasci APK',
    catSystemNews: 'Notizie',
    heroExplore: 'Esplora App e Rilasci',
    heroCheckOta: 'Verifica aggiornamento OTA',
    downloadApk: 'Scarica APK',
    updateNow: 'Aggiorna ora',
    launchWebApp: 'Avvia Web App',
    verifiedBadge: 'Verificato',
    unofficialBadge: 'Non ufficiale',
    langModalTitle: 'Seleziona lingua',
    langSearchPlaceholder: 'Cerca una lingua...',
  },
  pt: {
    navShowcase: 'Aplicativos',
    navArchitecture: 'Arquitetura',
    navReleases: 'Lançamentos',
    navNews: 'Notícias',
    logInSignUp: 'Entrar / Criar conta',
    catAll: 'Tudo',
    catApkReleases: 'Lançamentos APK',
    catSystemNews: 'Notícias',
    heroExplore: 'Explorar Apps e Lançamentos',
    heroCheckOta: 'Verificar atualização OTA',
    downloadApk: 'Baixar APK',
    updateNow: 'Atualizar agora',
    launchWebApp: 'Abrir Web App',
    verifiedBadge: 'Verificado',
    unofficialBadge: 'Não oficial',
    langModalTitle: 'Selecionar idioma',
    langSearchPlaceholder: 'Pesquisar idioma...',
  },
  ru: {
    navShowcase: 'Приложения',
    navArchitecture: 'Архитектура',
    navReleases: 'Релизы',
    navNews: 'Новости',
    logInSignUp: 'Войти / Регистрация',
    signOut: 'Выйти',
    catAll: 'Все',
    catApps: 'Приложения',
    catApkReleases: 'APK-релизы',
    catSystemNews: 'Новости',
    heroExplore: 'Смотреть приложения и релизы',
    heroCheckOta: 'Проверить OTA-обновление',
    downloadApk: 'Скачать APK',
    updateNow: 'Обновить сейчас',
    launchWebApp: 'Открыть веб-версию',
    checkUpdates: 'Проверить обновления',
    viewChangelog: 'Список изменений',
    verifiedBadge: 'Проверено',
    betaBadge: 'Бета',
    unofficialBadge: 'Неофициально',
    langModalTitle: 'Выберите язык',
    langSearchPlaceholder: 'Поиск языка...',
  },
  tr: {
    navShowcase: 'Uygulamalar',
    navArchitecture: 'Mimari',
    navReleases: 'Sürümler',
    navNews: 'Haberler',
    logInSignUp: 'Giriş Yap / Kayıt Ol',
    signOut: 'Çıkış Yap',
    catAll: 'Tümü',
    catApps: 'Uygulamalar',
    catApkReleases: 'APK Sürümleri',
    catSystemNews: 'Sistem Haberleri',
    heroExplore: 'Uygulamaları Keşfet',
    heroCheckOta: 'OTA Güncellemesini Denetle',
    downloadApk: 'APK İndir',
    updateNow: 'Şimdi Güncelle',
    launchWebApp: 'Web Uygulamasını Aç',
    checkUpdates: 'Güncellemeleri Denetle',
    viewChangelog: 'Değişiklik Günlüğü',
    verifiedBadge: 'Doğrulandı',
    betaBadge: 'Beta',
    unofficialBadge: 'Resmi Değil',
    langModalTitle: 'Dil Seçin',
    langSearchPlaceholder: 'Herhangi bir dil arayın...',
  },
  ja: {
    navShowcase: 'アプリ',
    navArchitecture: 'アーキテクチャ',
    navReleases: 'リリース',
    navNews: 'ニュース',
    logInSignUp: 'ログイン / 登録',
    signOut: 'ログアウト',
    catAll: 'すべて',
    catApps: 'アプリ',
    catApkReleases: 'APK リリース',
    catSystemNews: 'システムニュース',
    heroExplore: 'アプリとリリースを見る',
    heroCheckOta: 'OTAアップデートを確認',
    downloadApk: 'APKをダウンロード',
    updateNow: '今すぐアップデート',
    launchWebApp: 'Webアプリを開く',
    checkUpdates: 'アップデートを確認',
    viewChangelog: '変更履歴を見る',
    verifiedBadge: '認証済み',
    betaBadge: 'ベータ',
    unofficialBadge: '非公式',
    langModalTitle: '言語を選択',
    langSearchPlaceholder: '言語を検索...',
  },
  ko: {
    navShowcase: '앱',
    navArchitecture: '아키텍처',
    navReleases: '릴리스',
    navNews: '뉴스',
    logInSignUp: '로그인 / 회원가입',
    signOut: '로그아웃',
    catAll: '전체',
    catApps: '앱',
    catApkReleases: 'APK 릴리스',
    catSystemNews: '시스템 뉴스',
    heroExplore: '앱 및 릴리스 탐색',
    heroCheckOta: 'OTA 업데이트 확인',
    downloadApk: 'APK 다운로드',
    updateNow: '지금 업데이트',
    launchWebApp: '웹 앱 실행',
    checkUpdates: '업데이트 확인',
    viewChangelog: '변경 기록 보기',
    verifiedBadge: '인증됨',
    betaBadge: '베타',
    unofficialBadge: '비공식',
    langModalTitle: '언어 선택',
    langSearchPlaceholder: '언어 검색...',
  },
  'zh-CN': {
    navShowcase: '应用',
    navArchitecture: '架构',
    navReleases: '发布',
    navNews: '新闻',
    logInSignUp: '登录 / 注册',
    signOut: '退出登录',
    catAll: '全部',
    catApps: '应用',
    catApkReleases: 'APK 发布',
    catSystemNews: '系统新闻',
    heroExplore: '探索应用与发布',
    heroCheckOta: '检查 OTA 更新',
    downloadApk: '下载 APK',
    updateNow: '立即更新',
    launchWebApp: '启动网页版',
    checkUpdates: '检查更新',
    viewChangelog: '查看更新日志',
    verifiedBadge: '已认证',
    betaBadge: '测试版',
    unofficialBadge: '非官方',
    langModalTitle: '选择语言',
    langSearchPlaceholder: '搜索语言...',
  },
  'zh-TW': {
    navShowcase: '應用程式',
    navArchitecture: '架構',
    navReleases: '發佈版本',
    navNews: '新聞',
    logInSignUp: '登入 / 註冊',
    signOut: '登出',
    catAll: '全部',
    catApps: '應用程式',
    catApkReleases: 'APK 發佈',
    catSystemNews: '系統新聞',
    heroExplore: '探索應用程式與版本',
    heroCheckOta: '檢查 OTA 更新',
    downloadApk: '下載 APK',
    updateNow: '立即更新',
    launchWebApp: '啟動網頁版',
    verifiedBadge: '已認證',
    betaBadge: '測試版',
    unofficialBadge: '非官方',
    langModalTitle: '選擇語言',
    langSearchPlaceholder: '搜尋語言...',
  },
  hi: {
    navShowcase: 'ऐप्स',
    navArchitecture: 'आर्किटेक्चर',
    navReleases: 'रिलीज़',
    navNews: 'समाचार',
    logInSignUp: 'लॉग इन / साइन अप',
    catAll: 'सभी',
    catApps: 'ऐप्स',
    catApkReleases: 'APK रिलीज़',
    catSystemNews: 'सिस्टम समाचार',
    heroExplore: 'ऐप्स और रिलीज़ देखें',
    heroCheckOta: 'OTA अपडेट जांचें',
    downloadApk: 'APK डाउनलोड करें',
    updateNow: 'अभी अपडेट करें',
    launchWebApp: 'वेब ऐप खोलें',
    verifiedBadge: 'सत्यापित',
    betaBadge: 'बीटा',
    unofficialBadge: 'अनौपचारिक',
    langModalTitle: 'भाषा चुनें',
    langSearchPlaceholder: 'कोई भी भाषा खोजें...',
  },
  id: {
    navShowcase: 'Aplikasi',
    navArchitecture: 'Arsitektur',
    navReleases: 'Rilis',
    navNews: 'Berita',
    logInSignUp: 'Masuk / Daftar',
    catAll: 'Semua',
    catApps: 'Aplikasi',
    catApkReleases: 'Rilis APK',
    catSystemNews: 'Berita Sistem',
    heroExplore: 'Jelajahi Aplikasi & Rilis',
    heroCheckOta: 'Periksa Pembaruan OTA',
    downloadApk: 'Unduh APK',
    updateNow: 'Perbarui Sekarang',
    launchWebApp: 'Buka Aplikasi Web',
    verifiedBadge: 'Terverifikasi',
    unofficialBadge: 'Tidak Resmi',
    langModalTitle: 'Pilih Bahasa',
    langSearchPlaceholder: 'Cari bahasa...',
  },
  nl: {
    navShowcase: 'Apps',
    navArchitecture: 'Architectuur',
    navReleases: 'Releases',
    navNews: 'Nieuws',
    logInSignUp: 'Inloggen / Aanmelden',
    catAll: 'Alles',
    downloadApk: 'APK downloaden',
    updateNow: 'Nu bijwerken',
    launchWebApp: 'Web-app openen',
    langModalTitle: 'Kies taal',
  },
  pl: {
    navShowcase: 'Aplikacje',
    navArchitecture: 'Architektura',
    navReleases: 'Wydania',
    navNews: 'Aktualności',
    logInSignUp: 'Zaloguj się / Zarejestruj',
    catAll: 'Wszystko',
    downloadApk: 'Pobierz APK',
    updateNow: 'Aktualizuj teraz',
    launchWebApp: 'Uruchom aplikację web',
    langModalTitle: 'Wybierz język',
  },
  uk: {
    navShowcase: 'Застосунки',
    navArchitecture: 'Архітектура',
    navReleases: 'Релізи',
    navNews: 'Новини',
    logInSignUp: 'Увійти / Реєстрація',
    catAll: 'Усе',
    downloadApk: 'Завантажити APK',
    updateNow: 'Оновити зараз',
    launchWebApp: 'Відкрити веб-застосунок',
    langModalTitle: 'Оберіть мову',
  },
  vi: {
    navShowcase: 'Ứng dụng',
    navArchitecture: 'Kiến trúc',
    navReleases: 'Phát hành',
    navNews: 'Tin tức',
    logInSignUp: 'Đăng nhập / Đăng ký',
    catAll: 'Tất cả',
    downloadApk: 'Tải APK',
    updateNow: 'Cập nhật ngay',
    launchWebApp: 'Mở Ứng dụng Web',
    langModalTitle: 'Chọn ngôn ngữ',
  },
  fa: {
    navShowcase: 'برنامه‌ها',
    navArchitecture: 'معماری',
    navReleases: 'انتشارها',
    navNews: 'اخبار',
    logInSignUp: 'ورود / ثبت‌نام',
    catAll: 'همه',
    downloadApk: 'دانلود APK',
    updateNow: 'به‌روزرسانی اکنون',
    launchWebApp: 'اجرای وب‌اپ',
    langModalTitle: 'انتخاب زبان',
  },
  ur: {
    navShowcase: 'ایپس',
    navArchitecture: 'ساخت',
    navReleases: 'ریلیز',
    navNews: 'خبریں',
    logInSignUp: 'لاگ ان / سائن اپ',
    catAll: 'سب',
    downloadApk: 'APK ڈاؤن لوڈ کریں',
    updateNow: 'ابھی اپ ڈیٹ کریں',
    launchWebApp: 'ویب ایپ کھولیں',
    langModalTitle: 'زبان منتخب کریں',
  },
  he: {
    navShowcase: 'אפליקציות',
    navArchitecture: 'ארכיטקטורה',
    navReleases: 'גרסאות',
    navNews: 'חדשות',
    logInSignUp: 'התחברות / הרשמה',
    catAll: 'הכל',
    downloadApk: 'הורד APK',
    updateNow: 'עדכן עכשיו',
    launchWebApp: 'הפעל אפליקציית רשת',
    langModalTitle: 'בחר שפה',
  },
};

const STORAGE_KEY = 'zynxos-lang';
const CACHE_PREFIX = 'zynxos-i18n-v1-';

interface I18nContextValue {
  language: LanguageOption;
  setLanguageCode: (code: string) => void;
  t: (key: TranslationKey) => string;
  isTranslating: boolean;
}

const I18nContext = createContext<I18nContextValue>({
  language: getLanguageOption('en'),
  setLanguageCode: () => {},
  t: (key) => EN_STRINGS[key],
  isTranslating: false,
});

function readCachedDictionary(code: string): Partial<TranslationStrings> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(`${CACHE_PREFIX}${code}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as Partial<TranslationStrings>) : null;
  } catch {
    return null;
  }
}

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [langCode, setLangCode] = useState<string>(() => {
    if (typeof window === 'undefined') return 'en';
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) return getLanguageOption(saved).code;
    return 'en';
  });

  const [dynamicDict, setDynamicDict] = useState<Partial<TranslationStrings>>(() =>
    readCachedDictionary(langCode) || {}
  );
  const [isTranslating, setIsTranslating] = useState(false);

  const language = useMemo(() => getLanguageOption(langCode), [langCode]);

  // Keep <html lang> and <html dir> in sync cleanly
  useEffect(() => {
    const root = document.documentElement;
    root.lang = language.code;
    root.dir = language.rtl ? 'rtl' : 'ltr';
    try {
      window.localStorage.setItem(STORAGE_KEY, language.code);
    } catch {
      // Ignore storage failures
    }
  }, [language]);

  // Load or fetch dynamic translation for any world language beyond built-in dictionaries
  useEffect(() => {
    const builtIn = PARTIAL_DICTIONARIES[language.code];
    if (language.code === 'en') {
      setDynamicDict({});
      setIsTranslating(false);
      return;
    }

    const cached = readCachedDictionary(language.code);
    if (cached) {
      setDynamicDict(cached);
    } else {
      setDynamicDict({});
    }

    // If built-in covers the whole dictionary or we already cached full set, skip network call
    if (builtIn && Object.keys(builtIn).length >= 30) {
      setIsTranslating(false);
      return;
    }
    if (cached && Object.keys(cached).length >= 30) {
      setIsTranslating(false);
      return;
    }

    const controller = new AbortController();
    setIsTranslating(true);

    fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        targetCode: language.code,
        targetName: language.name,
        strings: EN_STRINGS,
      }),
    })
      .then(async (res) => {
        if (!res.ok) return null;
        return (await res.json()) as { translations?: Partial<TranslationStrings> };
      })
      .then((data) => {
        if (data?.translations && typeof data.translations === 'object') {
          setDynamicDict(data.translations);
          try {
            window.localStorage.setItem(
              `${CACHE_PREFIX}${language.code}`,
              JSON.stringify(data.translations)
            );
          } catch {
            // Ignore cache quota error
          }
        }
      })
      .catch(() => {
        // Fallback silently to built-in partial dict / English without breaking UI
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsTranslating(false);
        }
      });

    return () => controller.abort();
  }, [language]);

  const setLanguageCode = useCallback((code: string) => {
    setLangCode(getLanguageOption(code).code);
  }, []);

  const t = useCallback(
    (key: TranslationKey): string => {
      if (language.code === 'en') return EN_STRINGS[key];
      const builtIn = PARTIAL_DICTIONARIES[language.code]?.[key];
      if (builtIn) return builtIn;
      const dyn = dynamicDict[key];
      if (dyn) return dyn;
      return EN_STRINGS[key];
    },
    [dynamicDict, language.code]
  );

  const value = useMemo(
    () => ({ language, setLanguageCode, t, isTranslating }),
    [isTranslating, language, setLanguageCode, t]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n() {
  return useContext(I18nContext);
}
