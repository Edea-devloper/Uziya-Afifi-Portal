export type SupportedLang = "ar" | "he" | "default";
export const Training_Course_Modal_LABELS: Record<
  SupportedLang,
  {
    modalTitle: string;
    autoSection: string;
    manualSection: string;
    autoFillNote: string;
    employeeName: string;
    email: string;
    requestContent: string;
    requestContentValue: (courseName: string) => string;
    company: string;
    department: string;
    role: string;
    directManager: string;
    phone: string;
    interestReason: string;
    companyPlaceholder: string;
    departmentPlaceholder: string;
    rolePlaceholder: string;
    directManagerPlaceholder: string;
    phonePlaceholder: string;
    selectPlaceholder: string;
    submit: string;
    cancel: string;
    requiredField: string;
    closeLabel: string;
    submitting: string;
    successMessage: string;
    errorMessage: string;
    PeoplePickerPlaceholder: string;
    noDataAvailable?: string;
  }
> = {
  // ── Hebrew ────────────────────────────────────────────────
  he: {
    modalTitle: "אני מעוניין לשמוע / להירשם לקורס",
    autoSection: "פרטים אוטומטיים",
    manualSection: "פרטים למילוי",
    autoFillNote: "שדות אלו ימולאו אוטומטית מפרטי המשתמש המחובר",
    employeeName: "שם העובד",
    email: 'דוא"ל',
    requestContent: "תוכן הפנייה",
    requestContentValue: (courseName) => `אני מעוניין לקורס: ${courseName}`,
    company: "חברה",
    department: "מחלקה",
    role: "תפקיד",
    directManager: "מנהל ישיר",
    phone: "טלפון",
    interestReason: "סיבת התעניינות",
    companyPlaceholder: "שם חברה",
    departmentPlaceholder: "שם מחלקה",
    rolePlaceholder: "תפקיד",
    directManagerPlaceholder: "שם המנהל",
    phonePlaceholder: "050-0000000",
    selectPlaceholder: "בחר...",
    submit: "שלח בקשה",
    cancel: "ביטול",
    requiredField: "שדה חובה",
    closeLabel: "סגור",
    submitting: "שולח...",
    successMessage: "הבקשה נשלחה בהצלחה!",
    errorMessage: "שגיאה בשליחת הבקשה. אנא נסה שוב.",
    PeoplePickerPlaceholder: "שם המנהל",
    noDataAvailable: "אין נתונים זמינים",
  },

  // ── Arabic ────────────────────────────────────────────────
  ar: {
    modalTitle: "أنا مهتم بالاستماع / التسجيل في الدورة",
    autoSection: "البيانات التلقائية",
    manualSection: "البيانات المطلوبة",
    autoFillNote: "سيتم ملء هذه الحقول تلقائياً من بيانات المستخدم الحالي",
    employeeName: "اسم الموظف",
    email: "البريد الإلكتروني",
    requestContent: "موضوع الطلب",
    requestContentValue: (courseName) => `أنا مهتم بالدورة: ${courseName}`,
    company: "الشركة",
    department: "القسم",
    role: "المسمى الوظيفي",
    directManager: "المدير المباشر",
    phone: "رقم الهاتف",
    interestReason: "سبب الاهتمام",
    companyPlaceholder: "اسم الشركة",
    departmentPlaceholder: "اسم القسم",
    rolePlaceholder: "المسمى الوظيفي",
    directManagerPlaceholder: "اسم المدير",
    phonePlaceholder: "050-0000000",
    selectPlaceholder: "اختر...",
    submit: "إرسال الطلب",
    cancel: "إلغاء",
    requiredField: "هذا الحقل مطلوب",
    closeLabel: "إغلاق",
    submitting: "جارٍ الإرسال...",
    successMessage: "تم إرسال الطلب بنجاح!",
    errorMessage: "حدث خطأ أثناء الإرسال. يرجى المحاولة مرة أخرى.",
    PeoplePickerPlaceholder: "اسم المدير",
    noDataAvailable: "لا توجد بيانات متاحة",
  },

  // ── Default (English) ─────────────────────────────────────
  default: {
    modalTitle: "I am interested in hearing about / registering for the course",
    autoSection: "Auto-filled Details",
    manualSection: "Details to Fill",
    autoFillNote:
      "These fields are automatically filled from the logged-in user's profile",
    employeeName: "Employee Name",
    email: "Email",
    requestContent: "Request Content",
    requestContentValue: (courseName) =>
      `I am interested in the course: ${courseName}`,
    company: "Company",
    department: "Department",
    role: "Role",
    directManager: "Direct Manager",
    phone: "Phone",
    interestReason: "Reason for Interest",
    companyPlaceholder: "Company name",
    departmentPlaceholder: "Department name",
    rolePlaceholder: "Job role",
    directManagerPlaceholder: "Manager's name",
    phonePlaceholder: "050-0000000",
    selectPlaceholder: "Select...",
    submit: "Submit Request",
    cancel: "Cancel",
    requiredField: "Required field",
    closeLabel: "Close",
    submitting: "Submitting...",
    successMessage: "Request submitted successfully!",
    errorMessage: "Error submitting request. Please try again.",
    PeoplePickerPlaceholder: "Manager's name",
    noDataAvailable: "No data available",
  },
};

export const Training_Course_LABELS = {
  he: {
    categoryPlaceholder: "כל הקטגוריות",
    searchPlaceholder: "חיפוש",
    clearFilters: "נקה סינון",
    noResults: "לא נמצאו קורסים התואמים את החיפוש שלך.",
    loadMore: "טען עוד קורסים",
  },
  ar: {
    categoryPlaceholder: "كل الفئات",
    searchPlaceholder: "ابحث عن دورة...",
    clearFilters: "مسح الفلاتر",
    noResults: "لم يتم العثور على دورات مطابقة.",
    loadMore: "تحميل المزيد من الدورات",
  },
  default: {
    categoryPlaceholder: "All Categories",
    searchPlaceholder: "Search training course...",
    clearFilters: "Clear Filters",
    noResults: "No courses found matching your search.",
    loadMore: "Load More Courses",
  },
};

export const Training_Course_Card_Text = {
  he: {
    courseRegisterBtn: "אני מעוניין לשמוע/להירשם לקורס",
    courseRegister: "הרשמה",
  },
  ar: {
    courseRegisterBtn: "أنا مهتم بالاستماع إلى/التسجيل في الدورة.",
    courseRegister: "التسجيل",
  },
  default: {
    courseRegisterBtn: "I am interested in hearing/registering for the course.",
    courseRegister: "enrollment",
  },
};

export const Event_LABELS: Record<
  SupportedLang,
  {
    invalidTime: string;
    events: string;
    title: string;
    date: string;
    time: string;
    noEventsMessage: string;
    closeLabel: string;
  }
> = {
  he: {
    events: "אירועים",
    title: "כותרת",
    date: "תאריך",
    time: "זמן",
    invalidTime: "זמן לא תקין",
    noEventsMessage: "אין אירועים קרובים.",
    closeLabel: "סגור",
  },
  ar: {
    events: "الأحداث",
    title: "العنوان",
    date: "التاريخ",
    time: "الوقت",
    invalidTime: "وقت غير صالح",
    noEventsMessage: "لا توجد أحداث قادمة.",
    closeLabel: "إغلاق",
  },
  default: {
    events: "Events",
    title: "Title",
    date: "Date",
    time: "Time",
    invalidTime: "Invalid time",
    noEventsMessage: "No upcoming events.",
    closeLabel: "Close",
  },
};

export const HomePageCompanyProcedures_LABELS = {
  he: {
    searchText: "חיפוש",
    noItemsText: "אין נהלים או מסמכי NDA זמינים",
  },
  ar: {
    searchText: "ابحث",
    noItemsText: "لا توجد سياسات أو مستندات NDA متاحة",
  },
  default: {
    searchText: "Search",
    noItemsText: "No company policies or NDA documents available",
  },
};

export const HomePageFlashNews_LABELS: Record<
  "he" | "ar" | "default",
  {
    title: string;
    noItems: string;
    goToSlide: string;
  }
> = {
  he: {
    title: "מבזקים",
    noItems: "אין פריטים להצגה",
    goToSlide: "עבור לשקופית",
  },
  ar: {
    title: "فلاشات",
    noItems: "لا توجد عناصر للعرض",
    goToSlide: "انتقل إلى الشريحة",
  },
  default: {
    title: "Flashing",
    noItems: "No items to display",
    goToSlide: "Go to slide",
  },
};

export const HomePagePhotoGallery_LABELS: Record<
  "he" | "ar" | "default",
  {
    gallery: string;
    scrollRight: string;
    scrollLeft: string;
  }
> = {
  he: {
    gallery: "גלריית תמונות",
    scrollRight: "גלול ימינה",
    scrollLeft: "גלול שמאלה",
  },
  ar: {
    gallery: "معرض الصور",
    scrollRight: "مرر لليمين",
    scrollLeft: "مرر لليسار",
  },
  default: {
    gallery: "Photo gallery",
    scrollRight: "Scroll right",
    scrollLeft: "Scroll left",
  },
};

export const CONTACT_LABELS = {
  he: {
    Heading: "אנשי קשר",
    searchPlaceholder: "חיפוש",
    resultsText: "מציג {0} תוצאות",
    clearSearch: "נקה חיפוש",
    clearFilters: "נקה מסננים",
    phoneLabel: "טלפון",
    companyLabel: "חברה",
    departmentLabel: "מחלקה",
    roleLabel: "תפקיד",
    Extension: "שלוחה",
    advancedSearchLabel: "חיפוש מתקדם",
    allOption: "הכל",
    groupCountText: (count: number) => `${count} אנשי קשר`,
    // noResultsMessage: "לא נמצאו אנשי קשר",
    noResultsMessage: "",
    groupingLabel: "קיבוץ לפי",
    nogrouping: "ללא קיבוץ",
  },
  ar: {
    Heading: "جهات الاتصال",
    searchPlaceholder: "بحث في جهات الاتصال",
    resultsText: "عرض {0} نتائج",
    clearSearch: "مسح البحث",
    clearFilters: "مسح عوامل التصفية",
    phoneLabel: "هاتف",
    companyLabel: "شركة",
    departmentLabel: "قسم",
    roleLabel: "وظيفة",
    Extension: "تحويلة",
    advancedSearchLabel: "بحث متقدم",
    allOption: "الكل",
    groupCountText: (count: number) => `${count} جهات الاتصال`,
    // noResultsMessage: "لم يتم العثور على جهات اتصال.",
    noResultsMessage: "",
    groupingLabel: "تجميع حسب",
    nogrouping: "بدون تجميع",
  },
  default: {
    Heading: "Contacts",
    searchPlaceholder: "Search Contacts",
    resultsText: "Showing {0} Results",
    clearSearch: "Clear search",
    clearFilters: "Clear filters",
    phoneLabel: "Phone",
    companyLabel: "Company",
    departmentLabel: "Department",
    roleLabel: "Role",
    managerLabel: "Direct Manager",
    Extension: "Extension",
    advancedSearchLabel: "Advanced search",
    allOption: "All",
    groupCountText: (count: number) =>
      `${count} ${count === 1 ? "contact" : "contacts"}`,
    // noResultsMessage: "No contacts found",
    noResultsMessage: "",
    groupingLabel: "Group By",
    nogrouping: "No Grouping",
  },
};
