import { AppLanguage } from '../types/models';

export interface AppStrings {
  appName: string;
  tagline: string;
  // Auth
  authSubtitle: string;
  signInWithGoogle: string;
  privacyPromise: string;
  authCancelled: string;
  continueOffline: string;
  offlineLocalHint: string;
  signInToSync: string;
  localOfflineAccountLabel: string;
  // 4 Primary Tabs + 2 Secondary Routes
  navDashboard: string;
  navDevices: string;
  navLimits: string;
  navFocus: string;
  navAnalytics: string;
  navSettings: string;
  // Sync & Status
  syncLive: string;
  syncOnline: string;
  syncOffline: string;
  syncSyncing: string;
  syncPendingFmt: (count: number) => string;
  syncFailed: string;
  lastSyncLabel: string;
  reservedPoolLabel: string;
  refreshReservations: string;
  offlineModeActiveHint: string;
  breakReminderMsg: string;
  online: string;
  offline: string;
  locked: string;
  active: string;
  minutesShort: string;
  hoursShort: string;
  devicesCount: string;
  remaining: string;
  usedToday: string;
  // Dashboard
  dashboardHeroTitle: string;
  sharedQuotaPool: string;
  activeFocusBanner: string;
  noActiveFocus: string;
  startFocusNow: string;
  quickFocusTitle: string;
  restrictedAppsTitle: string;
  noLimitsYet: string;
  addFirstLimit: string;
  hourlyUsageTitle: string;
  smartRecsTitle: string;
  analyzeHabits: string;
  analyzing: string;
  applyLimit: string;
  dismiss: string;
  sourceGemini: string;
  sourceLocal: string;
  usagePermBannerTitle: string;
  usagePermBannerBody: string;
  grantAccess: string;
  bedtimeTitle: string;
  bedtimeSubtitle: string;
  bedtimeDndLabel: string;
  mindfulPauseLabel: string;
  mindfulPauseDesc: string;
  mindfulPromptTitle: string;
  mindfulPromptBody: string;
  smartProfileTitle: string;
  // Devices
  devicesTitle: string;
  pairDevice: string;
  addGroup: string;
  allGroups: string;
  renameDevice: string;
  lockDevice: string;
  unlockDevice: string;
  blockAppRemotely: string;
  removeDevice: string;
  commandLogTitle: string;
  noCommandsYet: string;
  tamperLogTitle: string;
  noTamperEvents: string;
  policyVersionLabel: string;
  pairingCodeLabel: string;
  deviceNameLabel: string;
  deviceModelLabel: string;
  roleLabel: string;
  confirm: string;
  cancel: string;
  save: string;
  delete: string;
  retry: string;
  // Limits
  limitsTitle: string;
  searchAppsHint: string;
  allCategories: string;
  filterAll: string;
  filterLimited: string;
  filterBlocked: string;
  filterAllowed: string;
  groupLimitAction: string;
  groupLimitTitle: string;
  sharedQuotaLabel: string;
  deviceSpecificLabel: string;
  dailyLimitLabel: string;
  weeklyLimitLabel: string;
  launchLimitLabel: string;
  cooldownLabel: string;
  breakIntervalLabel: string;
  breakDurationLabel: string;
  strictLockLabel: string;
  holidayExemptLabel: string;
  scheduleWindowLabel: string;
  listTypeLabel: string;
  enabledLabel: string;
  editLimitTitle: string;
  strictConfirmTitle: string;
  strictConfirmBody: string;
  noAppsFound: string;
  // Focus
  focusTitle: string;
  focusSubtitle: string;
  focusDurationLabel: string;
  focusModeLabel: string;
  dailyFocusGoalTitle: string;
  sessionTitleHint: string;
  sessionHistoryTitle: string;
  noSessionsYet: string;
  crossDeviceLabel: string;
  strictModeLabel: string;
  startSession: string;
  pauseSession: string;
  resumeSession: string;
  endSession: string;
  emergencyOverride: string;
  overrideReasonLabel: string;
  overrideDurationLabel: string;
  overrideLogTitle: string;
  syncedDevicesInFocus: string;
  focusCompletedMsg: string;
  // Analytics
  analyticsTitle: string;
  rangeDaily: string;
  rangeWeekly: string;
  rangeMonthly: string;
  totalAccountUsage: string;
  avgDailyUsage: string;
  focusScoreTitle: string;
  focusScoreThriving: string;
  focusScoreSteady: string;
  focusScoreBuilding: string;
  focusScoreReset: string;
  unlocksTodayLabel: string;
  launchesTodayLabel: string;
  vsYesterdayLabel: string;
  vsLastWeekLabel: string;
  nightUsageLabel: string;
  deviceComparisonTitle: string;
  topAppsTitle: string;
  goalsTitle: string;
  streakLabel: string;
  unlockedLabel: string;
  shareAchievement: string;
  // Settings
  settingsTitle: string;
  accountSection: string;
  signOut: string;
  securitySection: string;
  offlinePolicyLabel: string;
  offlineStrict: string;
  offlineFlexible: string;
  appearanceSection: string;
  themeSystem: string;
  themeLight: string;
  themeDark: string;
  reduceMotionLabel: string;
  blurQualityLabel: string;
  languageSection: string;
  notificationsSection: string;
  notificationsToggle: string;
  breakReminderToggle: string;
  syncDiagnosticsSection: string;
  syncNow: string;
  permissionsTitle: string;
  usageAccessLabel: string;
  usageAccessDesc: string;
  notifPermLabel: string;
  notifPermDesc: string;
  overlayPermLabel: string;
  overlayPermDesc: string;
  batteryPermLabel: string;
  batteryPermDesc: string;
  exactAlarmPermLabel: string;
  exactAlarmPermDesc: string;
  dndPermLabel: string;
  dndPermDesc: string;
  openAppSettingsLabel: string;
  openAppSettingsDesc: string;
  permissionsSummaryFmt: (granted: number, total: number) => string;
  privacySection: string;
  deleteReports: string;
  deleteAccount: string;
  deleteConfirmBody: string;
  shieldTitle: string;
  shieldBody: string;
  backToSafety: string;
  demoModeLabel: string;
  permissionsOk: string;
  permissionsMissing: string;
  apiKeyHint: string;
  webEnvNotice: string;
  simulateUsageLabel: string;
}

export const PersianStrings: AppStrings = {
  appName: 'FocusSync',
  tagline: 'یک حساب. تمام دستگاه‌ها. یک تمرکز.',
  authSubtitle: 'مدیریت هوشمند زمان، سهمیه مشترک بین تمام گوشی‌ها و تمرکز عمیق هماهنگ.',
  signInWithGoogle: 'ورود با حساب Google',
  privacyPromise:
    'فقط زمان استفاده از برنامه‌ها و وضعیت دستگاه ذخیره می‌شود — هرگز پیام‌ها، تصاویر یا فایل‌های شما جمع‌آوری نمی‌شوند.',
  authCancelled: 'ورود لغو شد. برای ادامه یک حساب انتخاب کنید.',
  continueOffline: 'ادامه در حالت آفلاین (بدون ورود)',
  offlineLocalHint:
    'در حالت آفلاین، قوانین، جلسات تمرکز و گزارش‌ها روی همین دستگاه ذخیره می‌شوند و هر زمان خواستید می‌توانید همگام‌سازی کنید.',
  signInToSync: 'ورود و همگام‌سازی ابری با Google',
  localOfflineAccountLabel: 'حالت آفلاین محلی',
  navDashboard: 'خانه',
  navDevices: 'دستگاه‌ها',
  navLimits: 'محدودیت‌ها',
  navFocus: 'تمرکز',
  navAnalytics: 'آمار',
  navSettings: 'تنظیمات',
  syncLive: 'همگام',
  syncOnline: 'آنلاین',
  syncOffline: 'آفلاین',
  syncSyncing: 'همگام‌سازی...',
  syncPendingFmt: (n) => `${n} در صف همگام`,
  syncFailed: 'خطای همگام‌سازی',
  lastSyncLabel: 'آخرین همگام‌سازی:',
  reservedPoolLabel: 'رزرو آفلاین:',
  refreshReservations: 'به‌روزرسانی سهمیه آفلاین',
  offlineModeActiveHint: 'حالت آفلاین فعال است؛ قوانین محلی و سهمیه رزروشده اعمال می‌شوند.',
  breakReminderMsg: 'زمان یک استراحت کوتاه فرا رسیده است',
  online: 'آنلاین',
  offline: 'آفلاین',
  locked: 'قفل‌شده',
  active: 'فعال',
  minutesShort: 'دقیقه',
  hoursShort: 'ساعت',
  devicesCount: 'دستگاه متصل',
  remaining: 'باقی‌مانده',
  usedToday: 'مصرف امروز',
  dashboardHeroTitle: 'زمان صفحه نمایش امروز',
  sharedQuotaPool: 'سهمیه مشترک روزانه',
  activeFocusBanner: 'جلسه تمرکز فعال است',
  noActiveFocus: 'جلسه تمرکزی فعال نیست',
  startFocusNow: 'شروع تمرکز',
  quickFocusTitle: 'شروع سریع',
  restrictedAppsTitle: 'برنامه‌های محدودشده',
  noLimitsYet: 'هنوز محدودیتی تعریف نکرده‌اید',
  addFirstLimit: 'افزودن اولین محدودیت',
  hourlyUsageTitle: 'روند مصرف ساعتی',
  smartRecsTitle: 'پیشنهادهای هوشمند',
  analyzeHabits: 'تحلیل هوشمند',
  analyzing: 'در حال تحلیل...',
  applyLimit: 'اعمال محدودیت',
  dismiss: 'رد کردن',
  sourceGemini: 'تحلیل هوشمند',
  sourceLocal: 'تحلیل محلی',
  usagePermBannerTitle: 'مجوز دسترسی به آمار مصرف لازم است',
  usagePermBannerBody:
    'در محیط وب، آمار مصرف به‌صورت محلی روی همین مرورگر شبیه‌سازی و ذخیره می‌شود.',
  grantAccess: 'فعال‌سازی مجوز',
  bedtimeTitle: 'برنامه خواب و استراحت شبانه',
  bedtimeSubtitle: 'محدودسازی خودکار برنامه‌ها و آرامش قبل از خواب',
  bedtimeDndLabel: 'فعال‌سازی مزاحم نشوید در زمان خواب',
  mindfulPauseLabel: 'وقفه آگاهانه قبل از ورود',
  mindfulPauseDesc: 'پرسش کوتاه درباره هدف استفاده از برنامه‌های پرمصرف',
  mindfulPromptTitle: 'یک لحظه مکث کن',
  mindfulPromptBody: 'آیا الان قصد مشخصی برای باز کردن این برنامه داری؟',
  smartProfileTitle: 'پروفایل هوشمند',
  devicesTitle: 'مدیریت دستگاه‌ها',
  pairDevice: 'اتصال دستگاه',
  addGroup: 'گروه جدید',
  allGroups: 'همه',
  renameDevice: 'تغییر نام',
  lockDevice: 'قفل از راه دور',
  unlockDevice: 'رفع قفل',
  blockAppRemotely: 'مسدودسازی برنامه',
  removeDevice: 'حذف دستگاه',
  commandLogTitle: 'تاریخچه فرمان‌های راه دور',
  noCommandsYet: 'فرمانی ارسال نشده است',
  tamperLogTitle: 'رویدادهای امنیتی و تشخیص دستکاری',
  noTamperEvents: 'رویداد مشکوکی ثبت نشده است',
  policyVersionLabel: 'نسخه قوانین',
  pairingCodeLabel: 'کد اتصال',
  deviceNameLabel: 'نام دستگاه',
  deviceModelLabel: 'مدل دستگاه',
  roleLabel: 'نقش',
  confirm: 'تأیید',
  cancel: 'انصراف',
  save: 'ذخیره',
  delete: 'حذف',
  retry: 'تلاش مجدد',
  limitsTitle: 'محدودیت برنامه‌ها',
  searchAppsHint: 'جستجوی برنامه...',
  allCategories: 'همه دسته‌ها',
  filterAll: 'همه',
  filterLimited: 'محدودشده',
  filterBlocked: 'مسدود',
  filterAllowed: 'مجاز',
  groupLimitAction: 'محدودیت گروهی',
  groupLimitTitle: 'اعمال محدودیت به یک دسته‌بندی',
  sharedQuotaLabel: 'سهمیه مشترک بین دستگاه‌ها',
  deviceSpecificLabel: 'فقط این دستگاه',
  dailyLimitLabel: 'سهمیه روزانه (دقیقه)',
  weeklyLimitLabel: 'سهمیه هفتگی (دقیقه)',
  launchLimitLabel: 'حداکثر بازکردن روزانه',
  cooldownLabel: 'فاصله بین دو اجرا (دقیقه)',
  breakIntervalLabel: 'یادآور استراحت هر (دقیقه)',
  breakDurationLabel: 'مدت استراحت (دقیقه)',
  strictLockLabel: 'قفل سخت‌گیرانه',
  holidayExemptLabel: 'استثنا در تعطیلات',
  scheduleWindowLabel: 'بازه زمانی مجاز',
  listTypeLabel: 'وضعیت برنامه',
  enabledLabel: 'فعال',
  editLimitTitle: 'تنظیم محدودیت برنامه',
  strictConfirmTitle: 'تغییر در حالت سخت‌گیرانه',
  strictConfirmBody:
    'قفل سخت‌گیرانه برای این برنامه فعال است. آیا مطمئن هستید که می‌خواهید محدودیت آن را تغییر دهید؟',
  noAppsFound: 'برنامه‌ای یافت نشد',
  focusTitle: 'تمرکز عمیق',
  focusSubtitle: 'فضایی آرام و منظم برای کار بدون حواس‌پرتی در تمام دستگاه‌ها',
  focusDurationLabel: 'مدت جلسه',
  focusModeLabel: 'حالت تمرکز',
  dailyFocusGoalTitle: 'هدف تمرکز روزانه',
  sessionTitleHint: 'عنوان جلسه (مثلاً مطالعه فصل ۳)',
  sessionHistoryTitle: 'جلسات تمرکز اخیر',
  noSessionsYet: 'هنوز جلسه‌ای ثبت نشده است',
  crossDeviceLabel: 'همگام‌سازی بین تمام دستگاه‌ها',
  strictModeLabel: 'حالت سخت‌گیرانه',
  startSession: 'شروع جلسه تمرکز',
  pauseSession: 'توقف موقت',
  resumeSession: 'ادامه',
  endSession: 'پایان جلسه',
  emergencyOverride: 'دسترسی اضطراری',
  overrideReasonLabel: 'دلیل استفاده اضطراری',
  overrideDurationLabel: 'مدت (دقیقه)',
  overrideLogTitle: 'گزارش دسترسی‌های اضطراری',
  syncedDevicesInFocus: 'دستگاه‌های همگام در این جلسه',
  focusCompletedMsg: 'آفرین! جلسه تمرکز با موفقیت کامل شد.',
  analyticsTitle: 'آمار و تحلیل',
  rangeDaily: 'روزانه',
  rangeWeekly: 'هفتگی',
  rangeMonthly: 'ماهانه',
  totalAccountUsage: 'مصرف کل',
  avgDailyUsage: 'میانگین روزانه',
  focusScoreTitle: 'امتیاز تمرکز امروز',
  focusScoreThriving: 'روند عالی! تعادل دیجیتال شما فوق‌العاده است.',
  focusScoreSteady: 'پایدار و رو به جلو؛ یک جلسه تمرکز کوتاه نتیجه را بهتر می‌کند.',
  focusScoreBuilding: 'در حال ساختن عادت؛ هر قدم کوچک ارزشمند است.',
  focusScoreReset: 'امروز فرصت خوبی برای شروعی آرام و تازه است.',
  unlocksTodayLabel: 'باز کردن قفل',
  launchesTodayLabel: 'اجرای برنامه‌ها',
  vsYesterdayLabel: 'نسبت به دیروز',
  vsLastWeekLabel: 'نسبت به هفته قبل',
  nightUsageLabel: 'مصرف شبانه',
  deviceComparisonTitle: 'مقایسه مصرف دستگاه‌ها',
  topAppsTitle: 'پرمصرف‌ترین برنامه‌ها',
  goalsTitle: 'اهداف و دستاوردها',
  streakLabel: 'روز متوالی',
  unlockedLabel: 'کسب‌شده',
  shareAchievement: 'اشتراک‌گذاری دستاورد',
  settingsTitle: 'تنظیمات',
  accountSection: 'حساب کاربری',
  signOut: 'خروج از حساب',
  securitySection: 'امنیت و حالت آفلاین',
  offlinePolicyLabel: 'رفتار هنگام اتمام سهمیه در حالت آفلاین',
  offlineStrict: 'سخت‌گیرانه',
  offlineFlexible: 'انعطاف‌پذیر',
  appearanceSection: 'ظاهر و تجربه کاربری',
  themeSystem: 'مطابق سیستم',
  themeLight: 'روشن',
  themeDark: 'تاریک',
  reduceMotionLabel: 'کاهش انیمیشن‌ها',
  blurQualityLabel: 'جلوه‌های حرکتی روان',
  languageSection: 'زبان / Language',
  notificationsSection: 'اعلان‌ها و آگاهی',
  notificationsToggle: 'اعلان‌های سهمیه و فرمان‌ها',
  breakReminderToggle: 'یادآور استراحت',
  syncDiagnosticsSection: 'وضعیت همگام‌سازی',
  syncNow: 'همگام‌سازی اکنون',
  permissionsTitle: 'مجوزها و قابلیت‌های مرورگر',
  usageAccessLabel: 'آمار مصرف محلی',
  usageAccessDesc: 'محاسبه زمان استفاده و سهمیه در حافظه محلی مرورگر',
  notifPermLabel: 'مجوز اعلان‌ها',
  notifPermDesc: 'نمایش هشدار اتمام سهمیه، استراحت و وضعیت تمرکز',
  overlayPermLabel: 'نمایش صفحه مسدودسازی',
  overlayPermDesc: 'در نسخه وب به‌صورت پنجره داخل برنامه نمایش داده می‌شود',
  batteryPermLabel: 'بهینه‌سازی باتری',
  batteryPermDesc: 'تنظیم فاصله به‌روزرسانی تایمر و همگام‌سازی پس‌زمینه',
  exactAlarmPermLabel: 'زمان‌بندی دقیق',
  exactAlarmPermDesc: 'زمان‌بندی جلسات تمرکز و برنامه خواب در تب فعال',
  dndPermLabel: 'حالت مزاحم نشوید (DND)',
  dndPermDesc: 'بی‌صدا کردن اعلان‌های داخلی برنامه هنگام تمرکز و خواب',
  openAppSettingsLabel: 'مدیریت مجوزهای مرورگر',
  openAppSettingsDesc: 'دسترسی اعلان‌ها از تنظیمات سایت در مرورگر قابل تغییر است',
  permissionsSummaryFmt: (granted, total) => `${granted} از ${total} فعال`,
  privacySection: 'حریم خصوصی و داده‌ها',
  deleteReports: 'حذف گزارش‌های مصرف',
  deleteAccount: 'حذف حساب و داده‌ها',
  deleteConfirmBody: 'این عمل غیرقابل بازگشت است. آیا ادامه می‌دهید؟',
  shieldTitle: 'محدودیت فعال است',
  shieldBody: 'سهمیه مشترک این برنامه برای امروز به پایان رسیده است.',
  backToSafety: 'بازگشت',
  demoModeLabel: 'حالت محلی',
  permissionsOk: 'فعال',
  permissionsMissing: 'نیاز به فعال‌سازی',
  apiKeyHint: 'در صورت عدم اتصال به سرویس تحلیل ابری، پیشنهادها به‌صورت محلی تولید می‌شوند.',
  webEnvNotice: 'نسخه وب FocusSync — مجوزهای سطح سیستم‌عامل اندروید در مرورگر شبیه‌سازی می‌شوند.',
  simulateUsageLabel: '+۱۰ دقیقه مصرف آزمایشی',
};

export const EnglishStrings: AppStrings = {
  appName: 'FocusSync',
  tagline: 'One Account. All Devices. One Focus.',
  authSubtitle:
    'Smart screen-time control, shared quotas across every phone, and synchronized deep focus.',
  signInWithGoogle: 'Sign in with Google',
  privacyPromise:
    'Only app usage totals and device status are stored — never messages, photos, or personal files.',
  authCancelled: 'Sign-in was cancelled. Select an account to continue.',
  continueOffline: 'Continue Offline (Local Mode)',
  offlineLocalHint:
    'Use limits, Deep Focus, and reports locally on this device. All data is persisted right here in your browser.',
  signInToSync: 'Sign in to Cloud Sync',
  localOfflineAccountLabel: 'Local Offline Mode',
  navDashboard: 'Home',
  navDevices: 'Devices',
  navLimits: 'Limits',
  navFocus: 'Focus',
  navAnalytics: 'Stats',
  navSettings: 'Settings',
  syncLive: 'Synced',
  syncOnline: 'Online',
  syncOffline: 'Offline',
  syncSyncing: 'Syncing',
  syncPendingFmt: (n) => `${n} Pending`,
  syncFailed: 'Sync Failed',
  lastSyncLabel: 'Last sync:',
  reservedPoolLabel: 'Offline reserved:',
  refreshReservations: 'Refresh Offline Reservations',
  offlineModeActiveHint: 'Offline mode active — local rules and reserved quotas stay enforced.',
  breakReminderMsg: 'Time for a short break',
  online: 'Online',
  offline: 'Offline',
  locked: 'Locked',
  active: 'Active',
  minutesShort: 'min',
  hoursShort: 'hr',
  devicesCount: 'connected devices',
  remaining: 'remaining',
  usedToday: 'used today',
  dashboardHeroTitle: 'Screen Time Today',
  sharedQuotaPool: 'Shared Daily Quota',
  activeFocusBanner: 'Focus session active',
  noActiveFocus: 'No active focus session',
  startFocusNow: 'Start Focus',
  quickFocusTitle: 'Quick Focus',
  restrictedAppsTitle: 'Restricted Apps',
  noLimitsYet: 'No limits configured yet',
  addFirstLimit: 'Add first limit',
  hourlyUsageTitle: 'Hourly Activity',
  smartRecsTitle: 'Smart Recommendations',
  analyzeHabits: 'Analyze Habits',
  analyzing: 'Analyzing...',
  applyLimit: 'Apply Limit',
  dismiss: 'Dismiss',
  sourceGemini: 'Smart Analysis',
  sourceLocal: 'Local Analysis',
  usagePermBannerTitle: 'Local Usage Tracking',
  usagePermBannerBody:
    'In the browser, app usage totals are tracked and stored locally so every limit and chart works interactively.',
  grantAccess: 'Enable Access',
  bedtimeTitle: 'Sleep & Bedtime Schedule',
  bedtimeSubtitle: 'Auto-limit distracting apps and wind down at night',
  bedtimeDndLabel: 'Enable Do Not Disturb during bedtime',
  mindfulPauseLabel: 'Mindful Pause Before Opening',
  mindfulPauseDesc: 'Quick intention prompt before launching restricted apps',
  mindfulPromptTitle: 'Take a mindful breath',
  mindfulPromptBody: 'Do you have a clear intention for opening this app right now?',
  smartProfileTitle: 'Smart Profile',
  devicesTitle: 'Devices',
  pairDevice: 'Pair Device',
  addGroup: 'New Group',
  allGroups: 'All',
  renameDevice: 'Rename',
  lockDevice: 'Remote Lock',
  unlockDevice: 'Unlock',
  blockAppRemotely: 'Block App',
  removeDevice: 'Remove',
  commandLogTitle: 'Remote Command Log',
  noCommandsYet: 'No commands sent yet',
  tamperLogTitle: 'Tamper & Security Events',
  noTamperEvents: 'No security warnings recorded',
  policyVersionLabel: 'Policy v',
  pairingCodeLabel: 'Pairing Code',
  deviceNameLabel: 'Device Name',
  deviceModelLabel: 'Device Model',
  roleLabel: 'Role',
  confirm: 'Confirm',
  cancel: 'Cancel',
  save: 'Save',
  delete: 'Delete',
  retry: 'Retry',
  limitsTitle: 'App Limits',
  searchAppsHint: 'Search apps...',
  allCategories: 'All Categories',
  filterAll: 'All',
  filterLimited: 'Limited',
  filterBlocked: 'Blocked',
  filterAllowed: 'Allowed',
  groupLimitAction: 'Group Limit',
  groupLimitTitle: 'Apply limit to a category',
  sharedQuotaLabel: 'Shared across all devices',
  deviceSpecificLabel: 'This device only',
  dailyLimitLabel: 'Daily limit (min)',
  weeklyLimitLabel: 'Weekly limit (min)',
  launchLimitLabel: 'Max daily launches',
  cooldownLabel: 'Min cooldown (min)',
  breakIntervalLabel: 'Break reminder every (min)',
  breakDurationLabel: 'Break duration (min)',
  strictLockLabel: 'Strict lock',
  holidayExemptLabel: 'Holiday exempt',
  scheduleWindowLabel: 'Allowed window',
  listTypeLabel: 'List mode',
  enabledLabel: 'Enabled',
  editLimitTitle: 'Edit App Limit',
  strictConfirmTitle: 'Strict Mode Confirmation',
  strictConfirmBody: 'Strict lock is active on this limit. Confirm you want to modify it.',
  noAppsFound: 'No matching apps found',
  focusTitle: 'Deep Focus',
  focusSubtitle: 'A calm, distraction-free space synced across all your devices',
  focusDurationLabel: 'Session length',
  focusModeLabel: 'Focus mode',
  dailyFocusGoalTitle: 'Daily Focus Goal',
  sessionTitleHint: 'Session title (e.g. Study Ch. 3)',
  sessionHistoryTitle: 'Recent Sessions',
  noSessionsYet: 'No focus sessions yet',
  crossDeviceLabel: 'Sync across all devices',
  strictModeLabel: 'Strict Mode',
  startSession: 'Start Focus Session',
  pauseSession: 'Pause',
  resumeSession: 'Resume',
  endSession: 'End Session',
  emergencyOverride: 'Emergency Override',
  overrideReasonLabel: 'Reason for override',
  overrideDurationLabel: 'Duration (min)',
  overrideLogTitle: 'Emergency Override Audit Log',
  syncedDevicesInFocus: 'Synced devices in this session',
  focusCompletedMsg: 'Well done! Focus session completed.',
  analyticsTitle: 'Statistics',
  rangeDaily: 'Daily',
  rangeWeekly: 'Weekly',
  rangeMonthly: 'Monthly',
  totalAccountUsage: 'Total Usage',
  avgDailyUsage: 'Daily Average',
  focusScoreTitle: "Today's Focus Score",
  focusScoreThriving: 'Thriving! Your digital balance looks great.',
  focusScoreSteady: 'Steady progress — one short focus session will boost your score.',
  focusScoreBuilding: 'Building habits — every small step counts.',
  focusScoreReset: 'Today is a fresh chance to reset gently.',
  unlocksTodayLabel: 'Unlocks',
  launchesTodayLabel: 'App launches',
  vsYesterdayLabel: 'vs yesterday',
  vsLastWeekLabel: 'vs last week',
  nightUsageLabel: 'Night usage',
  deviceComparisonTitle: 'Device Comparison',
  topAppsTitle: 'Top Apps',
  goalsTitle: 'Goals & Achievements',
  streakLabel: 'day streak',
  unlockedLabel: 'Unlocked',
  shareAchievement: 'Share Achievement',
  settingsTitle: 'Settings',
  accountSection: 'Account',
  signOut: 'Sign Out',
  securitySection: 'Security & Offline Mode',
  offlinePolicyLabel: 'When offline quota runs out',
  offlineStrict: 'Strict',
  offlineFlexible: 'Flexible',
  appearanceSection: 'Appearance',
  themeSystem: 'System',
  themeLight: 'Light',
  themeDark: 'Dark',
  reduceMotionLabel: 'Reduce motion',
  blurQualityLabel: 'Expressive transitions',
  languageSection: 'Language / زبان',
  notificationsSection: 'Notifications & Mindfulness',
  notificationsToggle: 'Quota & command alerts',
  breakReminderToggle: 'Break reminders',
  syncDiagnosticsSection: 'Sync Diagnostics',
  syncNow: 'Sync Now',
  permissionsTitle: 'Browser Capabilities & Permissions',
  usageAccessLabel: 'Local Usage Tracking',
  usageAccessDesc: 'Track screen time totals and quotas in local browser storage',
  notifPermLabel: 'Notifications',
  notifPermDesc: 'Deliver quota alerts, break reminders, and focus status',
  overlayPermLabel: 'Block Shield Modal',
  overlayPermDesc: 'Displayed as an in-app shield dialog in the web environment',
  batteryPermLabel: 'Refresh Profile',
  batteryPermDesc: 'Control timer polling frequency and background efficiency',
  exactAlarmPermLabel: 'Exact Timers',
  exactAlarmPermDesc: 'Run scheduled blocks and bedtime while the app tab is active',
  dndPermLabel: 'In-App Do Not Disturb',
  dndPermDesc: 'Silence FocusSync alerts during Deep Focus and bedtime',
  openAppSettingsLabel: 'Browser Site Settings',
  openAppSettingsDesc: 'Manage notification permissions in your browser settings',
  permissionsSummaryFmt: (granted, total) => `${granted} of ${total} active`,
  privacySection: 'Privacy & Data',
  deleteReports: 'Delete Usage Reports',
  deleteAccount: 'Delete Account Data',
  deleteConfirmBody: 'This action cannot be undone. Continue?',
  shieldTitle: 'Limit Reached',
  shieldBody: 'The shared daily quota for this app has been reached.',
  backToSafety: 'Back',
  demoModeLabel: 'Local mode',
  permissionsOk: 'Active',
  permissionsMissing: 'Needs setup',
  apiKeyHint: 'If cloud habit analysis is unavailable, recommendations fall back to local heuristics.',
  webEnvNotice: 'FocusSync Web — OS-level Android permissions are represented as browser capabilities.',
  simulateUsageLabel: '+10m Test Usage',
};

export function getStrings(language: AppLanguage): AppStrings {
  return language === AppLanguage.FA ? PersianStrings : EnglishStrings;
}

export function formatDuration(minutes: number, strings: AppStrings): string {
  const safe = Math.max(0, Math.round(minutes));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h > 0 && m > 0) return `${h} ${strings.hoursShort} ${m} ${strings.minutesShort}`;
  if (h > 0) return `${h} ${strings.hoursShort}`;
  return `${m} ${strings.minutesShort}`;
}

export function formatTimeOfDay(totalMinutes: number): string {
  const safe = Math.min(1439, Math.max(0, Math.round(totalMinutes)));
  const h = String(Math.floor(safe / 60)).padStart(2, '0');
  const m = String(safe % 60).padStart(2, '0');
  return `${h}:${m}`;
}
