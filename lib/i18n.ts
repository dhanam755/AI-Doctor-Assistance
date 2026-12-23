export type Language = "en" | "ta"

export const LANGUAGE_STORAGE_KEY = "ai-doctor-lang"

export interface UiDictionary {
  common: {
    loading: string
    retry: string
    clear: string
    close: string
    cancel: string
    submit: string
    search: string
    back: string
    viewDetails: string
    learnMore: string
    notVerified: string
    verified: string
    emergencyBadge: string
    statusLabels: {
      pendingConfirmation: string
      confirmed: string
      rejected: string
      cancelled: string
      completed: string
    }
  }
  nav: {
    brand: string
    symptoms: string
    medicines: string
    doctors: string
    appointments: string
    dashboard: string
    records: string
    virtualDoctor: string
    signIn: string
    signOut: string
    symptomsDesc: string
    medicinesDesc: string
    doctorsDesc: string
    appointmentsDesc: string
    dashboardDesc: string
    recordsDesc: string
    virtualDoctorDesc: string
    languageLabel: string
    openMenu: string
    closeMenu: string
  }
  home: {
    badge: string
    heroLine1: string
    heroLine2: string
    heroSubtitle: string
    ctaSymptoms: string
    ctaMedicines: string
    ctaDoctors: string
    statsMedicines: string
    statsSpecialties: string
    statsOcr: string
    statsOcrValue: string
    statsAvailable: string
    featuresTitle: string
    featuresSubtitle: string
    featureSymptomsTitle: string
    featureSymptomsDesc: string
    featureMedicinesTitle: string
    featureMedicinesDesc: string
    featureDoctorsTitle: string
    featureDoctorsDesc: string
    trustSafety: string
    trustBilingual: string
    trustOcr: string
    safetyTitle: string
    safetyBody: string
    footerBrandDesc: string
    footerLinksTitle: string
    footerDisclaimerTitle: string
    footerDisclaimerBody: string
  }
  symptoms: {
    pageTitle: string
    pageSubtitle: string
    disclaimerStrong: string
    disclaimerBody: string
    tabSearch: string
    tabBrowse: string
    tabAnalysis: string
    describeTitle: string
    describeDesc: string
    inputLabel: string
    inputRequiredHint: string
    inputPlaceholder: string
    optionalDetailsTitle: string
    optionalDetailsDesc: string
    durationLabel: string
    durationPlaceholder: string
    durationHours: string
    durationDays: string
    durationWeeks: string
    severityLabel: string
    severityNotSpecified: string
    severityMild: string
    severityModerate: string
    severitySevere: string
    trendLabel: string
    trendImproving: string
    trendUnchanged: string
    trendWorsening: string
    associatedLabel: string
    associatedPlaceholder: string
    contextLabel: string
    contextPlaceholder: string
    voiceButton: string
    analyzeButton: string
    analyzingButton: string
    translateToEn: string
    translateToTa: string
    translating: string
    translationReviewTitle: string
    translationReviewHint: string
    originalPreservedLabel: string
    translatedEditableLabel: string
    confirmTranslation: string
    keepOriginal: string
    translationConfirmedBadge: string
    translationFailedPrefix: string
    emergencyFirstNotice: string
    browseTitle: string
    browseDesc: string
    selectedCountLabel: string
    aiDoctorChatTitle: string
    aiDoctorChatDesc: string
    chatPlaceholder: string
    sendButton: string
    translateResultButton: string
  }
  medicines: {
    pageTitle: string
    pageSubtitle: string
    safetyTitle: string
    safetyBody: string
    safetyBadgeConsult: string
    safetyBadgeExpiry: string
    safetyBadgeDosage: string
    tabSearch: string
    tabPharmacies: string
    searchTitle: string
    searchSubtitle: string
    searchPlaceholder: string
    searchButton: string
    searchingButton: string
    popularSearches: string
    noResultsTitle: string
    noResultsBody: string
    buyTitlePrefix: string
    buyDesc: string
    otherResultsLabel: string
    brandLabel: string
    strengthLabel: string
    formLabel: string
    manufacturerLabel: string
    usesLabel: string
    dosageLabel: string
    sideEffectsLabel: string
    precautionsLabel: string
    checkOpenFda: string
    checkingOpenFda: string
    rxOtcStatus: string
    priceStockUnverified: string
    clear: string
  }
  pharmacy: {
    disclaimerTitle: string
    disclaimerBody: string
    stockNote: string
    searchOnPrefix: string
    openExternalLabel: string
  }
  doctors: {
    pageTitle: string
    pageSubtitle: string
    transparencyStrong: string
    transparencyBody: string
    searchPlaceholder: string
    allCities: string
    allSpecialties: string
    hospitalsShowingPrefix: string
    bookAppointment: string
    viewStatusPageLink: string
    officialWebsite: string
    requestAppointmentTitle: string
    formPatientName: string
    formContactNumber: string
    formHospital: string
    formSpecialty: string
    formDoctorDesk: string
    formPreferredDate: string
    formPreferredTime: string
    formReason: string
    reviewRequest: string
    submitRequest: string
    submitting: string
    backToEdit: string
    submittedTitle: string
    submittedSubtitle: string
    viewAppointmentStatusCta: string
    quickLookupTitle: string
    quickLookupDesc: string
  }
  appointments: {
    pageTitle: string
    pageSubtitle: string
    transparencyTitle: string
    transparencyBody: string
    searchTitle: string
    searchDesc: string
    refInputLabel: string
    refPlaceholder: string
    searchButton: string
    searchingButton: string
    retryButton: string
    detailsTitle: string
    refIdLabel: string
    patientLabel: string
    contactLabel: string
    hospitalLabel: string
    doctorLabel: string
    typeLabel: string
    dateLabel: string
    timeLabel: string
    statusLabel: string
    createdLabel: string
    updatedLabel: string
    historyTitle: string
    historyRecordedNote: string
    historyNotTrackedNote: string
    emptyTitle: string
    emptyDesc: string
    bookNewLink: string
    errors: {
      emptyRef: string
      invalidRef422: string
      notFound404: string
      unavailable503: string
      networkError: string
    }
  }
  components: {
    voiceInput: {
      title: string
      subtitle: string
      languageLabel: string
      startListening: string
      stopListening: string
      clearTranscript: string
      useTranscript: string
      listeningStatus: string
      readyStatus: string
      unsupportedTitle: string
    }
    medicalDisclaimer: {
      medicalTitle: string
      medicalBody: string
      emergencyTitle: string
      emergencyBody: string
      aiTitle: string
      aiBody: string
      medicineSafetyTitle: string
      medicineSafetyBody: string
    }
    emergencyAlert: {
      criticalTitle: string
      warningTitle: string
      call112: string
      call108: string
      seekCareNote: string
    }
    aiDocChat: {
      title: string
      subtitle: string
      placeholder: string
      send: string
      thinking: string
    }
    healthRisk: {
      title: string
      subtitle: string
      disclaimer: string
      calculate: string
      reset: string
    }
  }
  auth: {
    signInTitle: string
    registerTitle: string
    subtitle: string
    emailLabel: string
    passwordLabel: string
    passwordHint: string
    firstNameLabel: string
    lastNameLabel: string
    phoneLabel: string
    cityLabel: string
    signInButton: string
    registerButton: string
    signingIn: string
    creatingAccount: string
    switchToRegister: string
    switchToSignIn: string
    privacyNote: string
  }
  dashboard: {
    welcomePrefix: string
    subtitle: string
    signInRequiredTitle: string
    signInRequiredDesc: string
    goToSignIn: string
    quickServicesTitle: string
    recordsOverviewTitle: string
    noRecordsYet: string
    manageRecordsCta: string
    metricHistory: string
    metricRecords: string
    metricContacts: string
    metricPrescriptions: string
    metricConsultations: string
  }
  records: {
    pageTitle: string
    pageSubtitle: string
    privacyNotice: string
    tabHistory: string
    tabHealth: string
    tabContacts: string
    tabPrescriptions: string
    tabConsultations: string
    addHistoryTitle: string
    addRecordTitle: string
    addContactTitle: string
    conditionLabel: string
    statusLabel: string
    severityLabel: string
    notesLabel: string
    titleLabel: string
    typeLabel: string
    descriptionLabel: string
    contactNameLabel: string
    relationshipLabel: string
    phoneLabel: string
    saveButton: string
    savingButton: string
    deleteButton: string
    emptySection: string
  }
  virtualDoctor: {
    badge: string
    pageTitle: string
    pageSubtitle: string
    aiIdentityNotice: string
    captionsLabel: string
    voiceLanguageLabel: string
    startConsultation: string
    speakNow: string
    stopMic: string
    endConsultation: string
    transcriptTitle: string
    noAudioStoredNote: string
    emptyTranscript: string
    typeFallbackPlaceholder: string
    summaryTitle: string
    draftNotSavedBadge: string
    savedBadge: string
    summaryReviewHint: string
    consentCheckboxLabel: string
    saveSummaryButton: string
    retrySaveButton: string
    summarySavedSuccess: string
    summaryAlreadySaved: string
    migrationRequiredTitle: string
    migrationRequiredBody: string
    summaryPreservedHint: string
    summaryGenerateError: string
    consentRequiredError: string
    signInExpiredError: string
    summaryTooShortError: string
  }
  doctorPortal: {
    pageTitle: string
    pageSubtitle: string
    signInRequired: string
    doctorRoleRequiredTitle: string
    rbacNotice: string
    emptyQueue: string
    confirmAction: string
    completeAction: string
    rejectAction: string
  }
  teleconsultation: {
    badge: string
    pageTitle: string
    pageSubtitle: string
    separationTitle: string
    separationBody: string
    workflowTitle: string
    workflowSubtitle: string
    step1Title: string
    step1Desc: string
    step2Title: string
    step2Desc: string
    step3Title: string
    step3Desc: string
    step4Title: string
    step4Desc: string
    tryAiVirtualDoctor: string
  }
  journey: {
    pageTitle: string
    pageSubtitle: string
    timelineTitle: string
    realRecordsOnlyNote: string
    stageProfile: string
    stageRecords: string
    stageVirtualSummary: string
    stageConsultations: string
    stagePrescriptions: string
    stageFollowUps: string
    followUpsTitle: string
    followUpReasonPlaceholder: string
    addFollowUpButton: string
  }
  dischargeSummary: {
    pageTitle: string
    pageSubtitle: string
    draftOnlyWarning: string
    inputCardTitle: string
    inputCardDesc: string
    outputLangLabel: string
    notesLabel: string
    notesPlaceholder: string
    medsLabel: string
    medsPlaceholder: string
    followUpLabel: string
    followUpPlaceholder: string
    generateButton: string
    generatingButton: string
    outputTitle: string
    draftBadge: string
    approvedBadge: string
    verbatimMedsTitle: string
    saveDraftButton: string
    approveButton: string
  }
}

export const UI_TRANSLATIONS: Record<Language, UiDictionary> = {
  en: {
    common: {
      loading: "Loading...",
      retry: "Retry",
      clear: "Clear",
      close: "Close",
      cancel: "Cancel",
      submit: "Submit",
      search: "Search",
      back: "Back",
      viewDetails: "View Details",
      learnMore: "Learn more",
      notVerified: "Not verified",
      verified: "Verified",
      emergencyBadge: "Emergency: 112 (108 / 102 vary by region)",
      statusLabels: {
        pendingConfirmation: "Pending Confirmation",
        confirmed: "Confirmed",
        rejected: "Rejected",
        cancelled: "Cancelled",
        completed: "Completed",
      },
    },
    nav: {
      brand: "AI Doctor Assistance",
      symptoms: "Symptoms",
      medicines: "Medicines",
      doctors: "Doctors",
      appointments: "Appointments",
      dashboard: "Dashboard",
      records: "Records",
      virtualDoctor: "AI Doctor",
      signIn: "Sign In",
      signOut: "Sign Out",
      symptomsDesc: "Structured symptom checker & AI chat",
      medicinesDesc: "Medicine reference & nearby pharmacies",
      doctorsDesc: "Tamil Nadu hospitals & request booking",
      appointmentsDesc: "Track appointment request status",
      dashboardDesc: "Personal patient healthcare overview",
      recordsDesc: "Private medical history & health records",
      virtualDoctorDesc: "Virtual health consultation with Tamil & English voice",
      languageLabel: "Language",
      openMenu: "Open navigation menu",
      closeMenu: "Close navigation menu",
    },
    home: {
      badge: "Clinical Care Platform • Tamil & English",
      heroLine1: "Clinical guidance &",
      heroLine2: "care coordination.",
      heroSubtitle:
        "Assess symptoms in Tamil or English, inspect verified drug safety monographs, locate Tamil Nadu hospitals & pharmacies, and track appointment requests.",
      ctaSymptoms: "Symptom Assessment",
      ctaMedicines: "Medicine Reference",
      ctaDoctors: "Hospitals & Appointments",
      statsMedicines: "Drug Monographs",
      statsSpecialties: "TN Districts",
      statsOcr: "Pharmacy Lookup",
      statsOcrValue: "Available",
      statsAvailable: "Available",
      featuresTitle: "Integrated Clinical Services",
      featuresSubtitle: "Structured tools to prepare for medical consultations and manage records safely.",
      featureSymptomsTitle: "Structured Symptom Assessment",
      featureSymptomsDesc:
        "Document symptom onset, severity, and progression in Tamil or English with independent emergency red-flag screening.",
      featureMedicinesTitle: "Medicine Reference & Nearby Pharmacies",
      featureMedicinesDesc:
        "Search clear medicine uses, precautions, and available forms, and discover nearby pharmacies by district or location.",
      featureDoctorsTitle: "Hospitals & Appointments",
      featureDoctorsDesc:
        "Browse verified Tamil Nadu hospitals, submit appointment requests, and track live status.",
      trustSafety: "Emergency detection before AI",
      trustBilingual: "Tamil & English voice + translation",
      trustOcr: "Clinical medicine & safety references",
      safetyTitle: "Medical Safety Notice",
      safetyBody:
        "AI Doctor Assistance provides informational health guidance only. It does not diagnose medical conditions or prescribe medicines. For medical emergencies in India, call 112 or 108 immediately.",
      footerBrandDesc:
        "Informational bilingual healthcare assistant for symptom guidance, medicine reference, and Tamil Nadu hospital requests.",
      footerLinksTitle: "Quick Links",
      footerDisclaimerTitle: "Important Disclaimer",
      footerDisclaimerBody:
        "For educational and informational use only — not a substitute for professional medical advice, diagnosis, or treatment.",
    },
    symptoms: {
      pageTitle: "AI Symptom Checker & Doctor Chat",
      pageSubtitle:
        "Describe your symptoms by typing or speaking in Tamil or English. Emergency red flags are checked immediately before any translation or AI analysis.",
      disclaimerStrong: "Important:",
      disclaimerBody:
        "Informational only — not a substitute for professional care. In emergencies in India, call 112 (unified emergency helpline). Regional services 108 / 102 may also be available.",
      tabSearch: "Search & Input",
      tabBrowse: "Browse Symptoms",
      tabAnalysis: "AI Analysis",
      describeTitle: "Describe Your Symptoms",
      describeDesc:
        "Enter your symptoms in detail. You can type, use Tamil/English voice input, or select common symptoms below.",
      inputLabel: "Main Symptoms",
      inputRequiredHint: "(required if none selected below)",
      inputPlaceholder:
        "e.g., Fever 101°F and headache for 2 days, or type/speak in Tamil (எ.கா., 2 நாட்களாக காய்ச்சல் மற்றும் தலைவலி)...",
      optionalDetailsTitle: "Optional Clinical Details",
      optionalDetailsDesc:
        "All fields below are optional. Sharing duration, severity, and trend helps provide more relevant educational guidance.",
      durationLabel: "Duration (optional)",
      durationPlaceholder: "e.g., 3",
      durationHours: "Hours",
      durationDays: "Days",
      durationWeeks: "Weeks",
      severityLabel: "Self-Reported Severity (optional)",
      severityNotSpecified: "Not specified",
      severityMild: "Mild",
      severityModerate: "Moderate",
      severitySevere: "Severe",
      trendLabel: "Symptom Trend (optional)",
      trendImproving: "Improving",
      trendUnchanged: "Unchanged",
      trendWorsening: "Worsening",
      associatedLabel: "Associated Symptoms (optional)",
      associatedPlaceholder: "e.g., chills, nausea, body aches (comma-separated)",
      contextLabel: "Relevant Context (optional)",
      contextPlaceholder: "e.g., started after travel, known asthma, age group",
      voiceButton: "Voice Input (Tamil / English)",
      analyzeButton: "Analyze Symptoms",
      analyzingButton: "Analyzing...",
      translateToEn: "Translate Tamil → English (Review)",
      translateToTa: "Translate English → Tamil (Review)",
      translating: "Translating...",
      translationReviewTitle: "Translation Review (Editable)",
      translationReviewHint:
        "Your original symptom text is preserved untouched. Review or edit the translation below before confirming.",
      originalPreservedLabel: "Original Symptom Text (Preserved)",
      translatedEditableLabel: "Translated Text (Review & Edit)",
      confirmTranslation: "Confirm & Include Translation",
      keepOriginal: "Keep Original Only",
      translationConfirmedBadge: "Confirmed for Analysis",
      translationFailedPrefix: "Translation unavailable — your original symptom text is preserved:",
      emergencyFirstNotice: "Emergency detection runs on your original text before translation or AI analysis.",
      browseTitle: "Browse Common Symptoms",
      browseDesc: "Select symptoms from categories below to include in your analysis.",
      selectedCountLabel: "selected",
      aiDoctorChatTitle: "AI Doctor Follow-up Chat",
      aiDoctorChatDesc: "Ask follow-up educational questions about your symptoms.",
      chatPlaceholder: "Ask a follow-up question in English or Tamil...",
      sendButton: "Send",
      translateResultButton: "Translate Summary to Tamil",
    },
    medicines: {
      pageTitle: "Medicines",
      pageSubtitle:
        "Find clear, reliable information about medicines, their uses, precautions, and available forms.",
      safetyTitle: "Medicine Safety Notice",
      safetyBody:
        "This information is for educational reference only. Always consult a licensed doctor or pharmacist before starting, changing, or stopping any medication, and check expiry dates on the pack.",
      safetyBadgeConsult: "Consult a Doctor",
      safetyBadgeExpiry: "Check Expiry Date",
      safetyBadgeDosage: "Follow Prescription",
      tabSearch: "Find Medicine Information",
      tabPharmacies: "Find Pharmacies Near You",
      searchTitle: "Find Medicine Information",
      searchSubtitle: "Search by medicine name, brand, or active ingredient.",
      searchPlaceholder: "Enter a medicine name",
      searchButton: "Search",
      searchingButton: "Searching...",
      popularSearches: "Popular searches:",
      noResultsTitle: "No medicines found",
      noResultsBody:
        "Check the spelling or try searching by the active ingredient.",
      buyTitlePrefix: "Check Availability Near You",
      buyDesc: "Contact local pharmacies directly to confirm stock and pricing.",
      otherResultsLabel: "Matching Results",
      brandLabel: "Brand:",
      strengthLabel: "Strength:",
      formLabel: "Available Form:",
      manufacturerLabel: "Manufacturer:",
      usesLabel: "Common Uses",
      dosageLabel: "Dosage Guidance",
      sideEffectsLabel: "Possible Side Effects",
      precautionsLabel: "Important Precautions",
      checkOpenFda: "Verify Clinical Reference",
      checkingOpenFda: "Checking reference...",
      rxOtcStatus: "Dispensing Category:",
      priceStockUnverified: "Availability not verified – Contact pharmacy",
      clear: "Clear",
    },
    pharmacy: {
      disclaimerTitle: "Pharmacy Availability Notice",
      disclaimerBody:
        "Contact the pharmacy directly to verify current stock, pricing, and prescription requirements.",
      stockNote: "Availability not verified – Contact pharmacy",
      searchOnPrefix: "Search on",
      openExternalLabel: "Opens external website",
    },
    doctors: {
      pageTitle: "Tamil Nadu Hospitals & Appointments",
      pageSubtitle:
        "Browse verified major hospitals across Tamil Nadu and submit an appointment request saved securely to the database.",
      transparencyStrong: "Appointment Request System:",
      transparencyBody:
        "Submitted requests are saved with status Pending Confirmation. Real-time hospital slot booking is not connected; final confirmation is provided directly by the hospital. For emergencies in Tamil Nadu, call 112 (or regional 108 ambulance).",
      searchPlaceholder: "Search hospital name, city, or specialty...",
      allCities: "All Cities",
      allSpecialties: "All Specialties",
      hospitalsShowingPrefix: "Showing verified hospitals:",
      bookAppointment: "Request Appointment",
      viewStatusPageLink: "Track Appointment Status",
      officialWebsite: "Official Website",
      requestAppointmentTitle: "Request Hospital Appointment",
      formPatientName: "Patient Full Name",
      formContactNumber: "Indian Mobile Number (10 digits)",
      formHospital: "Hospital",
      formSpecialty: "Specialty / Department",
      formDoctorDesk: "Preferred Doctor / Hospital Desk",
      formPreferredDate: "Preferred Date",
      formPreferredTime: "Preferred Time",
      formReason: "Reason for Visit",
      reviewRequest: "Review Request",
      submitRequest: "Submit Appointment Request",
      submitting: "Saving request...",
      backToEdit: "Back to Edit",
      submittedTitle: "Appointment Request Saved",
      submittedSubtitle:
        "Your request is saved with status Pending Confirmation. It is NOT a confirmed hospital slot until the hospital confirms directly.",
      viewAppointmentStatusCta: "View Appointment Status",
      quickLookupTitle: "Already have a Reference ID?",
      quickLookupDesc: "Track your live appointment request status on the dedicated Appointments page.",
    },
    appointments: {
      pageTitle: "Appointment Request Status",
      pageSubtitle:
        "Enter your appointment reference ID to view the actual status stored in the database.",
      transparencyTitle: "Important Booking Notice",
      transparencyBody:
        "An appointment request is NOT a confirmed hospital booking. Status remains Pending Confirmation until an authorized hospital update changes it. Only real database records are displayed.",
      searchTitle: "Check Appointment Status",
      searchDesc: "Enter your reference ID (for example: APT-20261206-A1B2C3).",
      refInputLabel: "Appointment Reference ID",
      refPlaceholder: "e.g., APT-20261206-A1B2C3",
      searchButton: "Search Status",
      searchingButton: "Checking status...",
      retryButton: "Retry Lookup",
      detailsTitle: "Appointment Request Details",
      refIdLabel: "Reference ID",
      patientLabel: "Patient (Privacy Protected)",
      contactLabel: "Masked Contact",
      hospitalLabel: "Hospital & City",
      doctorLabel: "Doctor / Specialty Desk",
      typeLabel: "Appointment Type / Specialty",
      dateLabel: "Requested Date",
      timeLabel: "Requested Time",
      statusLabel: "Current Status",
      createdLabel: "Request Created",
      updatedLabel: "Last Updated",
      historyTitle: "Status History",
      historyRecordedNote: "Database timestamps recorded for this request:",
      historyNotTrackedNote:
        "A separate multi-event status audit log is not stored in the current schema. Only the actual creation and update timestamps from the database are shown.",
      emptyTitle: "Search for your appointment request",
      emptyDesc:
        "Enter the reference ID you received after submitting a request on the Doctors & Hospitals page.",
      bookNewLink: "Submit a New Appointment Request",
      errors: {
        emptyRef: "Please enter your appointment reference ID before searching.",
        invalidRef422:
          "Invalid reference ID format. Please use the format APT-YYYYMMDD-XXXXXX (e.g., APT-20261206-A1B2C3).",
        notFound404:
          "Appointment reference not found. Please double-check the reference ID and try again.",
        unavailable503:
          "The appointment database service is temporarily unavailable. Please wait a moment and click Retry.",
        networkError:
          "Unable to reach the appointment status service due to a network error. Please check your connection and retry.",
      },
    },
    components: {
      voiceInput: {
        title: "Voice Symptom Input",
        subtitle: "Speak clearly in Tamil or English. Your exact spoken text is preserved.",
        languageLabel: "Voice Language",
        startListening: "Start Listening",
        stopListening: "Stop Listening",
        clearTranscript: "Clear",
        useTranscript: "Use Recognized Text",
        listeningStatus: "Listening... speak naturally",
        readyStatus: "Ready to listen",
        unsupportedTitle: "Browser Speech Recognition Unavailable",
      },
      medicalDisclaimer: {
        medicalTitle: "Medical Information Only",
        medicalBody:
          "This platform provides general health education and is not a substitute for professional medical diagnosis or treatment.",
        emergencyTitle: "Emergency Guidance (India)",
        emergencyBody:
          "For chest pain, severe breathing difficulty, stroke signs, or any life-threatening emergency, call 112 (or regional 108) immediately.",
        aiTitle: "AI Limitations",
        aiBody:
          "AI-generated summaries may be incomplete and do not verify clinical diagnoses or prescribe medicines.",
        medicineSafetyTitle: "Clinical Verification Required",
        medicineSafetyBody:
          "Always verify medicines, strengths, and dosages with a licensed pharmacist or doctor before taking any medication.",
      },
      emergencyAlert: {
        criticalTitle: "EMERGENCY DETECTED — SEEK IMMEDIATE MEDICAL CARE",
        warningTitle: "URGENT SYMPTOM WARNING — PROMPT EVALUATION ADVISED",
        call112: "Call 112 (National Emergency)",
        call108: "Call 108 (Regional Ambulance)",
        seekCareNote: "Do not delay emergency medical care while using an online tool.",
      },
      aiDocChat: {
        title: "AI Health Assistant Chat",
        subtitle: "Ask general educational health questions in English or Tamil.",
        placeholder: "Type your health question...",
        send: "Send",
        thinking: "Thinking...",
      },
      healthRisk: {
        title: "Educational Wellness Estimate",
        subtitle: "Informational lifestyle risk overview — not clinically validated.",
        disclaimer: "For educational awareness only; consult a physician for clinical risk scoring.",
        calculate: "Calculate Estimate",
        reset: "Reset",
      },
    },
    auth: {
      signInTitle: "Sign In to Patient Portal",
      registerTitle: "Create Patient Account",
      subtitle:
        "Access your personal dashboard, private medical records, and authenticated appointment requests.",
      emailLabel: "Email Address",
      passwordLabel: "Password",
      passwordHint: "Minimum 8 characters",
      firstNameLabel: "First Name",
      lastNameLabel: "Last Name",
      phoneLabel: "Mobile Number (optional)",
      cityLabel: "City (optional)",
      signInButton: "Sign In",
      registerButton: "Create Account",
      signingIn: "Signing in...",
      creatingAccount: "Creating account...",
      switchToRegister: "New here? Create a patient account",
      switchToSignIn: "Already have an account? Sign in",
      privacyNote:
        "Your credentials are verified securely via FastAPI JWT and Werkzeug password hashing. Public tools remain accessible without login.",
    },
    dashboard: {
      welcomePrefix: "Welcome back,",
      subtitle: "Your personal bilingual healthcare overview backed by real database records.",
      signInRequiredTitle: "Sign in to view your Patient Dashboard",
      signInRequiredDesc:
        "Your personal health records, medical history, and emergency contacts are private and require authentication.",
      goToSignIn: "Sign In / Register",
      quickServicesTitle: "Healthcare Services",
      recordsOverviewTitle: "Your Database Records",
      noRecordsYet: "No records saved yet — add your medical history or health notes anytime.",
      manageRecordsCta: "Open Medical Records",
      metricHistory: "Medical History",
      metricRecords: "Health Records",
      metricContacts: "Emergency Contacts",
      metricPrescriptions: "Prescriptions",
      metricConsultations: "Consultations",
    },
    records: {
      pageTitle: "Patient Medical Records",
      pageSubtitle:
        "Securely store and manage your medical history, reports, allergies, and emergency contacts in your private account.",
      privacyNotice:
        "Strict Patient Isolation: Only your authenticated account can access or modify your records. Every record action is audited in system logs.",
      tabHistory: "Medical History",
      tabHealth: "Health Records",
      tabContacts: "Emergency Contacts",
      tabPrescriptions: "Prescriptions",
      tabConsultations: "Consultations",
      addHistoryTitle: "Add Medical Condition / History",
      addRecordTitle: "Add Health Record / Allergy / Report Note",
      addContactTitle: "Add Emergency Contact",
      conditionLabel: "Condition Name",
      statusLabel: "Current Status",
      severityLabel: "Severity",
      notesLabel: "Notes (optional)",
      titleLabel: "Record Title",
      typeLabel: "Record Type",
      descriptionLabel: "Details (optional)",
      contactNameLabel: "Contact Name",
      relationshipLabel: "Relationship (optional)",
      phoneLabel: "Phone Number",
      saveButton: "Save Record",
      savingButton: "Saving...",
      deleteButton: "Delete",
      emptySection: "No records found in this section yet.",
    },
    virtualDoctor: {
      badge: "3D WebGL Avatar • Tamil & English Voice",
      pageTitle: "AI Virtual Doctor Consultation",
      pageSubtitle:
        "Speak or type in Tamil or English with a realistic animated AI Virtual Doctor featuring lip-sync, captions, and safety-first emergency detection.",
      aiIdentityNotice:
        "Safety Notice: This is an AI Virtual Doctor, NOT a registered human physician. It does not diagnose conditions or prescribe medicines. Audio recordings are NOT stored by default.",
      captionsLabel: "Spoken Captions",
      voiceLanguageLabel: "Consultation Voice",
      startConsultation: "Start Consultation",
      speakNow: "Speak",
      stopMic: "Stop Mic",
      endConsultation: "End & Summarize",
      transcriptTitle: "Live Consultation Transcript",
      noAudioStoredNote: "Audio is never stored; text summaries are saved only with your explicit consent.",
      emptyTranscript: "Click Start Consultation or type below to begin.",
      typeFallbackPlaceholder: "Type a message if microphone is unavailable...",
      summaryTitle: "Draft Consultation Summary",
      draftNotSavedBadge: "Not Saved Yet — Draft Only",
      savedBadge: "Saved to Account",
      summaryReviewHint: "Review or refine the text summary below. Nothing is stored until you check consent and click Save.",
      consentCheckboxLabel:
        "I explicitly consent to saving this AI Virtual Doctor text summary to my private account.",
      saveSummaryButton: "Save Summary with Consent",
      retrySaveButton: "Retry Save",
      summarySavedSuccess: "Consultation summary saved securely to your account with explicit consent.",
      summaryAlreadySaved: "This consultation summary is already saved in your account.",
      migrationRequiredTitle: "Database Table Setup Required (Migration 003)",
      migrationRequiredBody:
        "Table 'consultation_summaries' is not present in ai_doctor_db yet. Execute database/migrations/003_hospital_platform_extensions.sql in MySQL Workbench as root@localhost.",
      summaryPreservedHint: "Your displayed consultation summary text is preserved above so you can retry once ready.",
      summaryGenerateError: "Unable to generate AI consultation summary right now. Please try ending again or write a manual note.",
      consentRequiredError: "Please check the explicit consent box before saving this summary.",
      signInExpiredError: "Your session has expired or you are signed out. Sign in again to save — your summary text is preserved.",
      summaryTooShortError: "Summary text must be at least 10 characters before saving.",
    },
    doctorPortal: {
      pageTitle: "Verified Doctor & Hospital Portal",
      pageSubtitle:
        "Review incoming patient appointment requests and record real confirmation or completion updates.",
      signInRequired: "Sign in with a Verified Doctor account",
      doctorRoleRequiredTitle: "Verified Doctor or Admin Role Required",
      rbacNotice:
        "Only authenticated accounts with verified 'doctor' or 'admin' role can confirm, reject, or complete hospital appointment requests.",
      emptyQueue: "No appointment requests in the queue right now.",
      confirmAction: "Confirm",
      completeAction: "Mark Completed",
      rejectAction: "Reject",
    },
    teleconsultation: {
      badge: "Separate from AI Virtual Doctor",
      pageTitle: "Human Doctor Teleconsultation",
      pageSubtitle:
        "Connect with verified human doctors through participating hospitals for real clinical evaluation and approved prescriptions.",
      separationTitle: "No Simulated Human Doctor Calls",
      separationBody:
        "Human doctor video consultations are strictly separate from the AI Virtual Doctor and require real participating hospital clinicians and configured video infrastructure. This platform never displays simulated doctor calls.",
      workflowTitle: "Verified Human Consultation Workflow",
      workflowSubtitle: "How real doctor consultations operate end-to-end:",
      step1Title: "Request Appointment",
      step1Desc: "Choose a verified Tamil Nadu hospital and submit an appointment request.",
      step2Title: "Hospital Confirmation",
      step2Desc: "An authorized clinician reviews availability and updates status to Confirmed.",
      step3Title: "Secure Clinical Video Session",
      step3Desc: "Join the hospital-verified video room for real clinical evaluation.",
      step4Title: "Doctor-Approved Record",
      step4Desc: "Clinician-approved advice and prescriptions are recorded in your medical records.",
      tryAiVirtualDoctor: "Open AI Virtual Doctor",
    },
    journey: {
      pageTitle: "Patient Health Journey Tracker",
      pageSubtitle: "Track your recorded healthcare stages, consultation summaries, and follow-up reminders.",
      timelineTitle: "Recorded Healthcare Stages",
      realRecordsOnlyNote:
        "Only stages backed by actual records in your database are marked complete. No progress is ever simulated.",
      stageProfile: "Patient Profile Created",
      stageRecords: "Medical History & Health Records",
      stageVirtualSummary: "Consented AI Virtual Doctor Summaries",
      stageConsultations: "Recorded Consultations",
      stagePrescriptions: "Prescriptions",
      stageFollowUps: "Scheduled Follow-Up Reminders",
      followUpsTitle: "Follow-Up Reminders",
      followUpReasonPlaceholder: "e.g., Blood pressure review with physician",
      addFollowUpButton: "Add Reminder",
    },
    dischargeSummary: {
      pageTitle: "AI Discharge Summary Assistant",
      pageSubtitle:
        "Convert authorized hospital discharge notes into a plain-language Tamil or English draft while preserving doctor-approved medications verbatim.",
      draftOnlyWarning:
        "Clinician Approval Required: Every AI-generated discharge summary remains a DRAFT until reviewed and approved by an authorized doctor. Never alter medications without physician confirmation.",
      inputCardTitle: "Authorized Discharge Information",
      inputCardDesc: "Paste authorized clinical notes and exact doctor-approved medication instructions.",
      outputLangLabel: "Draft Explanation Language",
      notesLabel: "Discharge Clinical Notes",
      notesPlaceholder: "Paste authorized discharge diagnosis, hospital course, and care notes...",
      medsLabel: "Doctor-Approved Medications (Preserved Verbatim)",
      medsPlaceholder: "e.g., Tab. Metformin 500mg BD after meals (exact as approved by doctor)",
      followUpLabel: "Follow-Up Instructions",
      followUpPlaceholder: "e.g., Review in Cardiology OPD after 14 days with fasting blood report",
      generateButton: "Generate Draft Summary",
      generatingButton: "Generating Draft...",
      outputTitle: "Patient-Friendly Discharge Summary",
      draftBadge: "DRAFT — Pending Clinician Approval",
      approvedBadge: "Clinician Approved",
      verbatimMedsTitle: "Doctor-Approved Medications (Unmodified)",
      saveDraftButton: "Save Draft to Account",
      approveButton: "Clinician Approve Summary",
    },
  },
  ta: {
    common: {
      loading: "ஏற்றுகிறது...",
      retry: "மீண்டும் முயற்சி",
      clear: "அழி",
      close: "மூடு",
      cancel: "ரத்து செய்",
      submit: "சமர்ப்பி",
      search: "தேடு",
      back: "பின்செல்",
      viewDetails: "விவரங்களைப் பார்",
      learnMore: "மேலும் அறிக",
      notVerified: "சரிபார்க்கப்படவில்லை",
      verified: "சரிபார்க்கப்பட்டது",
      emergencyBadge: "அவசர உதவி: 112 (108 / 102 பகுதிக்கு ஏற்ப)",
      statusLabels: {
        pendingConfirmation: "உறுதிப்படுத்தல் நிலுவையில் (Pending Confirmation)",
        confirmed: "உறுதிப்படுத்தப்பட்டது (Confirmed)",
        rejected: "நிராகரிக்கப்பட்டது (Rejected)",
        cancelled: "ரத்து செய்யப்பட்டது (Cancelled)",
        completed: "நிறைவடைந்தது (Completed)",
      },
    },
    nav: {
      brand: "AI மருத்துவர் உதவி",
      symptoms: "அறிகுறிகள்",
      medicines: "மருந்துகள்",
      doctors: "மருத்துவர்கள்",
      appointments: "முன்பதிவுகள்",
      dashboard: "முகப்புப் பலகை",
      records: "மருத்துவப் பதிவுகள்",
      virtualDoctor: "AI மருத்துவர்",
      signIn: "உள்நுழை",
      signOut: "வெளியேறு",
      symptomsDesc: "அறிகுறி பரிசோதனை & AI ஆலோசனை",
      medicinesDesc: "மருந்து விவரம் & அருகிலுள்ள மருந்தகங்கள்",
      doctorsDesc: "தமிழ்நாடு மருத்துவமனைகள் & முன்பதிவு கோரிக்கை",
      appointmentsDesc: "முன்பதிவு நிலையைப் பார்க்கவும்",
      dashboardDesc: "தனிப்பட்ட நோயாளி சுகாதார பார்வை",
      recordsDesc: "தனிப்பட்ட மருத்துவ வரலாறு & பதிவுகள்",
      virtualDoctorDesc: "தமிழ் & ஆங்கில குரலுடன் மெய்நிகர் மருத்துவ ஆலோசனை",
      languageLabel: "மொழி",
      openMenu: "மெனுவை திறக்கவும்",
      closeMenu: "மெனுவை மூடவும்",
    },
    home: {
      badge: "மருத்துவ சேவை தளம் • தமிழ் & English",
      heroLine1: "பாதுகாப்பான சுகாதார",
      heroLine2: "வழிகாட்டுதல் தளம்.",
      heroSubtitle:
        "தமிழ் அல்லது ஆங்கிலத்தில் அறிகுறிகளை மதிப்பீடு செய்யுங்கள், சரிபார்க்கப்பட்ட மருந்து பாதுகாப்பு விவரங்களைப் பாருங்கள், மற்றும் தமிழ்நாடு மருத்துவமனைகள் & மருந்தகங்களைக் கண்டறியுங்கள்.",
      ctaSymptoms: "அறிகுறி மதிப்பீடு",
      ctaMedicines: "மருந்து தகவல் தளம்",
      ctaDoctors: "மருத்துவமனைகள் & முன்பதிவு",
      statsMedicines: "மருந்து விவரங்கள்",
      statsSpecialties: "TN மாவட்டங்கள்",
      statsOcr: "மருந்தகத் தேடல்",
      statsOcrValue: "கிடைக்கும்",
      statsAvailable: "கிடைக்கும் நேரம்",
      featuresTitle: "ஒருங்கிணைந்த மருத்துவ சேவைகள்",
      featuresSubtitle: "மருத்துவ ஆலோசனைக்குத் தயாராகவும் பதிவுகளைப் பாதுகாப்பாக நிர்வகிக்கவும் உதவும் கருவிகள்.",
      featureSymptomsTitle: "முறையான அறிகுறி மதிப்பீடு",
      featureSymptomsDesc:
        "தமிழ் அல்லது ஆங்கிலத்தில் அறிகுறிகளின் கால அளவு மற்றும் தீவிரத்தை பதிவு செய்யுங்கள்; உடனடி அவசரநிலை சரிபார்ப்புடன் வழிகாட்டுதல் பெறுங்கள்.",
      featureMedicinesTitle: "மருந்து தகவல் தளம் & அருகிலுள்ள மருந்தகங்கள்",
      featureMedicinesDesc:
        "மருந்துகளின் பயன்கள், முன்னெச்சரிக்கைகள் மற்றும் வடிவங்களைத் தேடுங்கள்; மாவட்டம் மற்றும் இருப்பிடம் மூலம் மருந்தகங்களைக் கண்டறியுங்கள்.",
      featureDoctorsTitle: "மருத்துவமனைகள் & முன்பதிவு",
      featureDoctorsDesc:
        "சரிபார்க்கப்பட்ட தமிழ்நாடு மருத்துவமனைகளைத் தேடி, முன்பதிவு கோரிக்கை சமர்ப்பித்து நிலையைப் பார்க்கவும்.",
      trustSafety: "AI-க்கு முன் அவசரநிலை கண்டறிதல்",
      trustBilingual: "தமிழ் & ஆங்கிலம் குரல் + மொழிபெயர்ப்பு",
      trustOcr: "நம்பகமான மருந்து & பாதுகாப்பு குறிப்புகள்",
      safetyTitle: "மருத்துவ பாதுகாப்பு அறிவிப்பு",
      safetyBody:
        "AI மருத்துவர் உதவி தகவல் வழிகாட்டுதலுக்கு மட்டுமே. இது நோயறிதல் செய்யாது அல்லது மருந்துகளை பரிந்துரைக்காது. இந்தியாவில் அவசர மருத்துவ உதவிக்கு உடனடியாக 112 அல்லது 108 அழைக்கவும்.",
      footerBrandDesc:
        "அறிகுறி வழிகாட்டுதல், மருந்து தகவல் மற்றும் தமிழ்நாடு மருத்துவமனை முன்பதிவு கோரிக்கைகளுக்கான இருமொழி சுகாதார உதவியாளர்.",
      footerLinksTitle: "விரைவு இணைப்புகள்",
      footerDisclaimerTitle: "முக்கிய அறிவிப்பு",
      footerDisclaimerBody:
        "கல்வி மற்றும் தகவல் நோக்கத்திற்காக மட்டுமே — இது மருத்துவரின் நேரடி ஆலோசனை அல்லது சிகிச்சைக்கு மாற்றாகாது.",
    },
    symptoms: {
      pageTitle: "AI அறிகுறி பரிசோதனை & மருத்துவர் உரையாடல்",
      pageSubtitle:
        "தமிழ் அல்லது ஆங்கிலத்தில் உங்கள் அறிகுறிகளை தட்டச்சு செய்யவும் அல்லது பேசவும். எந்த மொழிபெயர்ப்பு அல்லது AI பகுப்பாய்விற்கும் முன் அவசர அறிகுறிகள் உடனடியாக சரிபார்க்கப்படும்.",
      disclaimerStrong: "முக்கியம்:",
      disclaimerBody:
        "இது தகவல் வழிகாட்டுதலுக்கு மட்டுமே — மருத்துவ ஆலோசனைக்கு மாற்றல்ல. இந்தியாவில் அவசர உதவிக்கு 112 (அல்லது 108 / 102) அழைக்கவும்.",
      tabSearch: "தேடல் & உள்ளீடு",
      tabBrowse: "அறிகுறிகளைத் தேர்ந்தெடு",
      tabAnalysis: "AI பகுப்பாய்வு",
      describeTitle: "உங்கள் அறிகுறிகளை விவரிக்கவும்",
      describeDesc:
        "உங்கள் அறிகுறிகளை விரிவாக உள்ளிடவும். தட்டச்சு செய்யலாம், தமிழ்/ஆங்கில குரல் உள்ளீட்டைப் பயன்படுத்தலாம், அல்லது கீழே இருந்து தேர்ந்தெடுக்கலாம்.",
      inputLabel: "முக்கிய அறிகுறிகள்",
      inputRequiredHint: "(கீழே எதுவும் தேர்ந்தெடுக்காவிட்டால் அவசியம்)",
      inputPlaceholder:
        "எ.கா., 2 நாட்களாக 101°F காய்ச்சல் மற்றும் தலைவலி (அல்லது ஆங்கிலத்தில் தட்டச்சு செய்யவும்)...",
      optionalDetailsTitle: "விருப்ப மருத்துவ விவரங்கள்",
      optionalDetailsDesc:
        "கீழே உள்ள புலங்கள் விருப்பமானவை. கால அளவு, தீவிரம் மற்றும் மாற்றத்தை பகிர்ந்தால் துல்லியமான வழிகாட்டுதல் கிடைக்கும்.",
      durationLabel: "கால அளவு (விருப்பம்)",
      durationPlaceholder: "எ.கா., 3",
      durationHours: "மணிநேரம்",
      durationDays: "நாட்கள்",
      durationWeeks: "வாரங்கள்",
      severityLabel: "அறிகுறி தீவிரம் (விருப்பம்)",
      severityNotSpecified: "குறிப்பிடப்படவில்லை",
      severityMild: "லேசானது",
      severityModerate: "மிதமானது",
      severitySevere: "கடுமையானது",
      trendLabel: "அறிகுறி மாற்றம் (விருப்பம்)",
      trendImproving: "குறைகிறது",
      trendUnchanged: "மாற்றமில்லை",
      trendWorsening: "அதிகரிக்கிறது",
      associatedLabel: "துணை அறிகுறிகள் (விருப்பம்)",
      associatedPlaceholder: "எ.கா., குளிர், குமட்டல், உடல் வலி (காமா மூலம் பிரிக்கவும்)",
      contextLabel: "கூடுதல் சூழல் (விருப்பம்)",
      contextPlaceholder: "எ.கா., பயணத்திற்குப் பிறகு தொடங்கியது, ஆஸ்துமா வரலாறு",
      voiceButton: "குரல் உள்ளீடு (தமிழ் / English)",
      analyzeButton: "அறிகுறிகளை பகுப்பாய்வு செய்",
      analyzingButton: "பகுப்பாய்வு செய்கிறது...",
      translateToEn: "தமிழ் → English மொழிபெயர்ப்பு (சரிபார்க்க)",
      translateToTa: "English → தமிழ் மொழிபெயர்ப்பு (சரிபார்க்க)",
      translating: "மொழிபெயர்க்கிறது...",
      translationReviewTitle: "மொழிபெயர்ப்பு சரிபார்ப்பு (திருத்தலாம்)",
      translationReviewHint:
        "உங்கள் அசல் அறிகுறி உரை மாற்றப்படாமல் பாதுகாக்கப்பட்டுள்ளது. உறுதிப்படுத்துவதற்கு முன் கீழே உள்ள மொழிபெயர்ப்பை சரிபார்த்து திருத்தலாம்.",
      originalPreservedLabel: "அசல் அறிகுறி உரை (பாதுகாக்கப்பட்டது)",
      translatedEditableLabel: "மொழிபெயர்க்கப்பட்ட உரை (சரிபார்த்து திருத்தவும்)",
      confirmTranslation: "உறுதிப்படுத்தி மொழிபெயர்ப்பை சேர்",
      keepOriginal: "அசல் உரையை மட்டும் பயன்படுத்து",
      translationConfirmedBadge: "பகுப்பாய்விற்கு உறுதிப்படுத்தப்பட்டது",
      translationFailedPrefix: "மொழிபெயர்ப்பு இப்போது கிடைக்கவில்லை — உங்கள் அசல் உரை பாதுகாக்கப்பட்டுள்ளது:",
      emergencyFirstNotice:
        "மொழிபெயர்ப்பு அல்லது AI பகுப்பாய்விற்கு முன் உங்கள் அசல் உரையில் அவசரநிலை சரிபார்ப்பு நடைபெறும்.",
      browseTitle: "பொதுவான அறிகுறிகளைத் தேர்ந்தெடுக்கவும்",
      browseDesc: "பகுப்பாய்வில் சேர்க்க கீழே உள்ள பிரிவுகளிலிருந்து அறிகுறிகளைத் தேர்ந்தெடுக்கவும்.",
      selectedCountLabel: "தேர்ந்தெடுக்கப்பட்டது",
      aiDoctorChatTitle: "AI மருத்துவர் தொடர் உரையாடல்",
      aiDoctorChatDesc: "உங்கள் அறிகுறிகள் குறித்து தொடர் கல்வி கேள்விகளைக் கேட்கவும்.",
      chatPlaceholder: "தமிழ் அல்லது ஆங்கிலத்தில் கேள்வி கேட்கவும்...",
      sendButton: "அனுப்பு",
      translateResultButton: "சுருக்கத்தை தமிழில் மொழிபெயர்",
    },
    medicines: {
      pageTitle: "மருந்துகள்",
      pageSubtitle:
        "மருந்துகள், அவற்றின் பயன்கள், முன்னெச்சரிக்கைகள் மற்றும் கிடைக்கும் வடிவங்கள் பற்றிய தெளிவான, நம்பகமான தகவல்களைக் கண்டறியுங்கள்.",
      safetyTitle: "மருந்து பாதுகாப்பு அறிவிப்பு",
      safetyBody:
        "இந்தத் தகவல்கள் பொது விழிப்புணர்வுக்காக மட்டுமே. எந்த மருந்தையும் தொடங்குவதற்கு, மாற்றுவதற்கு அல்லது நிறுத்துவதற்கு முன் தகுதிவாய்ந்த மருத்துவர் அல்லது மருந்தாளரை அணுகவும்; காலாவதி தேதியைச் சரிபார்க்கவும்.",
      safetyBadgeConsult: "மருத்துவரை அணுகவும்",
      safetyBadgeExpiry: "காலாவதி தேதி சரிபார்க்கவும்",
      safetyBadgeDosage: "மருந்துச்சீட்டைப் பின்பற்றவும்",
      tabSearch: "மருந்து தகவல்களைத் தேடு",
      tabPharmacies: "அருகிலுள்ள மருந்தகங்களைக் கண்டறி",
      searchTitle: "மருந்து தகவல்களைக் கண்டறியவும்",
      searchSubtitle: "மருந்து பெயர், பிராண்ட் அல்லது மூலப்பொருள் மூலம் தேடுங்கள்.",
      searchPlaceholder: "மருந்தின் பெயரை உள்ளிடவும்",
      searchButton: "தேடு",
      searchingButton: "தேடுகிறது...",
      popularSearches: "பிரபலமான தேடல்கள்:",
      noResultsTitle: "மருந்துகள் எதுவும் கிடைக்கவில்லை",
      noResultsBody:
        "எழுத்துப்பிழையைச் சரிபார்க்கவும் அல்லது மூலப்பொருள் பெயரால் தேடவும்.",
      buyTitlePrefix: "அருகிலுள்ள மருந்தகங்களில் சரிபார்க்கவும்",
      buyDesc: "இருப்பு மற்றும் விலையை உறுதிப்படுத்த அருகிலுள்ள மருந்தகத்தைத் தொடர்பு கொள்ளவும்.",
      otherResultsLabel: "பொருந்தும் முடிவுகள்",
      brandLabel: "பிராண்ட்:",
      strengthLabel: "அளவு:",
      formLabel: "கிடைக்கும் வடிவம்:",
      manufacturerLabel: "தயாரிப்பாளர்:",
      usesLabel: "பொதுவான பயன்கள்",
      dosageLabel: "பயன்பாட்டு வழிகாட்டுதல்",
      sideEffectsLabel: "ஏற்படக்கூடிய பக்க விளைவுகள்",
      precautionsLabel: "முக்கிய முன்னெச்சரிக்கைகள்",
      checkOpenFda: "மருத்துவ குறிப்பைச் சரிபார்",
      checkingOpenFda: "குறிப்பு சரிபார்க்கிறது...",
      rxOtcStatus: "வழங்கல் வகை:",
      priceStockUnverified: "கையிருப்பு சரிபார்க்கப்படவில்லை – மருந்தகத்தைத் தொடர்பு கொள்ளவும்",
      clear: "அழி",
    },
    pharmacy: {
      disclaimerTitle: "மருந்தக இருப்பு அறிவிப்பு",
      disclaimerBody:
        "தற்போதைய கையிருப்பு மற்றும் விலையை உறுதிப்படுத்த மருந்தகத்தை நேரடியாகத் தொடர்பு கொள்ளவும்.",
      stockNote: "கையிருப்பு சரிபார்க்கப்படவில்லை – மருந்தகத்தைத் தொடர்பு கொள்ளவும்",
      searchOnPrefix: "தேடுக:",
      openExternalLabel: "வெளி இணையதளத்தைத் திறக்கும்",
    },
    doctors: {
      pageTitle: "தமிழ்நாடு மருத்துவமனைகள் & முன்பதிவு",
      pageSubtitle:
        "தமிழ்நாட்டில் உள்ள சரிபார்க்கப்பட்ட மருத்துவமனைகளைத் தேடி, தரவுத்தளத்தில் பாதுகாப்பாக முன்பதிவு கோரிக்கை சமர்ப்பிக்கவும்.",
      transparencyStrong: "முன்பதிவு கோரிக்கை அமைப்பு:",
      transparencyBody:
        "சமர்ப்பிக்கப்படும் கோரிக்கைகள் 'உறுதிப்படுத்தல் நிலுவையில் (Pending Confirmation)' நிலையில் சேமிக்கப்படும். நேரடி மருத்துவமனை நேரம் ஒதுக்கீடு இணைக்கப்படவில்லை; இறுதி உறுதிப்படுத்தலை மருத்துவமனை நேரடியாக வழங்கும். அவசர உதவிக்கு 112 (அல்லது 108) அழைக்கவும்.",
      searchPlaceholder: "மருத்துவமனை, நகரம் அல்லது சிறப்புத் துறை தேடவும்...",
      allCities: "அனைத்து நகரங்கள்",
      allSpecialties: "அனைத்து சிறப்புத் துறைகள்",
      hospitalsShowingPrefix: "சரிபார்க்கப்பட்ட மருத்துவமனைகள்:",
      bookAppointment: "முன்பதிவு கோரிக்கை",
      viewStatusPageLink: "முன்பதிவு நிலையைப் பார்",
      officialWebsite: "அதிகாரப்பூர்வ இணையதளம்",
      requestAppointmentTitle: "மருத்துவமனை முன்பதிவு கோரிக்கை",
      formPatientName: "நோயாளியின் முழுப் பெயர்",
      formContactNumber: "இந்திய மொபைல் எண் (10 இலக்கங்கள்)",
      formHospital: "மருத்துவமனை",
      formSpecialty: "சிறப்புத் துறை",
      formDoctorDesk: "விரும்பும் மருத்துவர் / மருத்துவமனை பிரிவு",
      formPreferredDate: "விரும்பும் தேதி",
      formPreferredTime: "விரும்பும் நேரம்",
      formReason: "சந்திப்பதற்கான காரணம்",
      reviewRequest: "கோரிக்கையை சரிபார்",
      submitRequest: "முன்பதிவு கோரிக்கையை சமர்ப்பி",
      submitting: "சேமிக்கிறது...",
      backToEdit: "திருத்த பின்செல்",
      submittedTitle: "முன்பதிவு கோரிக்கை சேமிக்கப்பட்டது",
      submittedSubtitle:
        "உங்கள் கோரிக்கை 'உறுதிப்படுத்தல் நிலுவையில்' நிலையில் சேமிக்கப்பட்டுள்ளது. மருத்துவமனை நேரடியாக உறுதிப்படுத்தும் வரை இது உறுதியான முன்பதிவு அல்ல.",
      viewAppointmentStatusCta: "முன்பதிவு நிலையைப் பார்",
      quickLookupTitle: "ஏற்கனவே குறிப்பு எண் (Reference ID) உள்ளதா?",
      quickLookupDesc: "தனி முன்பதிவுகள் பக்கத்தில் உங்கள் கோரிக்கையின் தற்போதைய நிலையைப் பார்க்கவும்.",
    },
    appointments: {
      pageTitle: "முன்பதிவு கோரிக்கை நிலை",
      pageSubtitle:
        "தரவுத்தளத்தில் சேமிக்கப்பட்டுள்ள உங்கள் முன்பதிவு கோரிக்கையின் உண்மையான நிலையைப் பார்க்க குறிப்பு எண்ணை உள்ளிடவும்.",
      transparencyTitle: "முக்கிய முன்பதிவு அறிவிப்பு",
      transparencyBody:
        "முன்பதிவு கோரிக்கை என்பது உறுதியான மருத்துவமனை முன்பதிவு அல்ல. மருத்துவமனை அதிகாரப்பூர்வமாக மாற்றும் வரை நிலை 'உறுதிப்படுத்தல் நிலுவையில் (Pending Confirmation)' என்றே இருக்கும். உண்மையான தரவுத்தள பதிவுகள் மட்டுமே காட்டப்படும்.",
      searchTitle: "முன்பதிவு நிலையைத் தேடுங்கள்",
      searchDesc: "உங்கள் குறிப்பு எண்ணை உள்ளிடவும் (எ.கா., APT-20261206-A1B2C3).",
      refInputLabel: "முன்பதிவு குறிப்பு எண் (Reference ID)",
      refPlaceholder: "எ.கா., APT-20261206-A1B2C3",
      searchButton: "நிலையைத் தேடு",
      searchingButton: "நிலையை சரிபார்க்கிறது...",
      retryButton: "மீண்டும் முயற்சி",
      detailsTitle: "முன்பதிவு கோரிக்கை விவரங்கள்",
      refIdLabel: "குறிப்பு எண்",
      patientLabel: "நோயாளி (தனியுரிமை பாதுகாக்கப்பட்டது)",
      contactLabel: "மறைக்கப்பட்ட தொடர்பு எண்",
      hospitalLabel: "மருத்துவமனை & நகரம்",
      doctorLabel: "மருத்துவர் / சிறப்புப் பிரிவு",
      typeLabel: "முன்பதிவு வகை / துறை",
      dateLabel: "கோரப்பட்ட தேதி",
      timeLabel: "கோரப்பட்ட நேரம்",
      statusLabel: "தற்போதைய நிலை",
      createdLabel: "கோரிக்கை உருவாக்கப்பட்ட நேரம்",
      updatedLabel: "கடைசியாக புதுப்பிக்கப்பட்ட நேரம்",
      historyTitle: "நிலை வரலாறு",
      historyRecordedNote: "இந்தக் கோரிக்கைக்கு தரவுத்தளத்தில் பதிவான நேரங்கள்:",
      historyNotTrackedNote:
        "தனி நிலை மாற்ற வரலாற்றுப் பட்டியல் தற்போதைய தரவுத்தள அமைப்பில் இல்லை. தரவுத்தளத்தில் பதிவான உருவாக்கம் மற்றும் புதுப்பிப்பு நேரங்கள் மட்டுமே காட்டப்படுகின்றன.",
      emptyTitle: "உங்கள் முன்பதிவு கோரிக்கையைத் தேடுங்கள்",
      emptyDesc:
        "மருத்துவர்கள் & மருத்துவமனைகள் பக்கத்தில் கோரிக்கை சமர்ப்பித்த பிறகு கிடைத்த குறிப்பு எண்ணை உள்ளிடவும்.",
      bookNewLink: "புதிய முன்பதிவு கோரிக்கை சமர்ப்பி",
      errors: {
        emptyRef: "தேடுவதற்கு முன் உங்கள் முன்பதிவு குறிப்பு எண்ணை உள்ளிடவும்.",
        invalidRef422:
          "தவறான குறிப்பு எண் வடிவம். தயவுசெய்து APT-YYYYMMDD-XXXXXX வடிவத்தில் உள்ளிடவும் (எ.கா., APT-20261206-A1B2C3).",
        notFound404:
          "இந்த முன்பதிவு குறிப்பு எண் கிடைக்கவில்லை. குறிப்பு எண்ணை சரிபார்த்து மீண்டும் முயற்சிக்கவும்.",
        unavailable503:
          "முன்பதிவு தரவுத்தள சேவை தற்காலிகமாக கிடைக்கவில்லை. சற்று நேரம் கழித்து மீண்டும் முயற்சிக்கவும்.",
        networkError:
          "இணைய இணைப்புப் பிழையால் முன்பதிவு நிலை சேவையை அணுக முடியவில்லை. இணைப்பை சரிபார்த்து மீண்டும் முயற்சிக்கவும்.",
      },
    },
    components: {
      voiceInput: {
        title: "குரல் அறிகுறி உள்ளீடு",
        subtitle: "தமிழ் அல்லது ஆங்கிலத்தில் தெளிவாகப் பேசுங்கள். நீங்கள் பேசும் உரை மாற்றப்படாமல் பாதுகாக்கப்படும்.",
        languageLabel: "குரல் மொழி",
        startListening: "பேசத் தொடங்கு",
        stopListening: "நிறுத்து",
        clearTranscript: "அழி",
        useTranscript: "அடையாளம் கண்ட உரையைப் பயன்படுத்து",
        listeningStatus: "கேட்கிறது... இயல்பாகப் பேசுங்கள்",
        readyStatus: "பேசத் தயார்",
        unsupportedTitle: "உலாவியில் குரல் அங்கீகாரம் கிடைக்கவில்லை",
      },
      medicalDisclaimer: {
        medicalTitle: "மருத்துவ தகவல் மட்டுமே",
        medicalBody:
          "இந்த தளம் பொதுவான சுகாதாரக் கல்வி தகவல்களை மட்டுமே வழங்குகிறது; இது மருத்துவரின் நேரடி நோயறிதல் அல்லது சிகிச்சைக்கு மாற்றல்ல.",
        emergencyTitle: "அவசர வழிகாட்டுதல் (இந்தியா)",
        emergencyBody:
          "நெஞ்சு வலி, கடுமையான மூச்சுத் திணறல், பக்கவாத அறிகுறிகள் அல்லது உயிருக்கு ஆபத்தான நிலையில் உடனடியாக 112 (அல்லது 108) அழைக்கவும்.",
        aiTitle: "AI வரம்புகள்",
        aiBody:
          "AI உருவாக்கும் சுருக்கங்கள் முழுமையற்றதாக இருக்கலாம்; இது மருத்துவ நோயறிதல் செய்யாது அல்லது மருந்து பரிந்துரைக்காது.",
        medicineSafetyTitle: "மருத்துவர் / மருந்தாளர் சரிபார்ப்பு அவசியம்",
        medicineSafetyBody:
          "எந்த மருந்தையும் எடுத்துக்கொள்வதற்கு முன் மருந்துப் பெயர், வலிமை மற்றும் அளவை உரிமம் பெற்ற மருந்தாளர் அல்லது மருத்துவரிடம் உறுதிப்படுத்தவும்.",
      },
      emergencyAlert: {
        criticalTitle: "அவசரநிலை கண்டறியப்பட்டது — உடனடி மருத்துவ உதவி பெறுங்கள்",
        warningTitle: "அவசர அறிகுறி எச்சரிக்கை — விரைவான மருத்துவ பரிசோதனை அவசியம்",
        call112: "112 அழைக்கவும் (தேசிய அவசர எண்)",
        call108: "108 அழைக்கவும் (ஆம்புலன்ஸ்)",
        seekCareNote: "ஆன்லைன் கருவியைப் பயன்படுத்துவதால் அவசர மருத்துவ உதவியைத் தாமதிக்க வேண்டாம்.",
      },
      aiDocChat: {
        title: "AI சுகாதார உதவியாளர் உரையாடல்",
        subtitle: "தமிழ் அல்லது ஆங்கிலத்தில் பொதுவான சுகாதாரக் கேள்விகளைக் கேட்கவும்.",
        placeholder: "உங்கள் சுகாதாரக் கேள்வியை உள்ளிடவும்...",
        send: "அனுப்பு",
        thinking: "சிந்திக்கிறது...",
      },
      healthRisk: {
        title: "கல்வி சுகாதார மதிப்பீடு",
        subtitle: "வாழ்க்கை முறை தகவல் பார்வை — மருத்துவ ரீதியாக சரிபார்க்கப்படவில்லை.",
        disclaimer: "கல்வி விழிப்புணர்வுக்காக மட்டுமே; மருத்துவ ஆபத்து மதிப்பீட்டிற்கு மருத்துவரை அணுகவும்.",
        calculate: "மதிப்பீட்டைக் கணக்கிடு",
        reset: "மீட்டமை",
      },
    },
    auth: {
      signInTitle: "நோயாளி கணக்கில் உள்நுழைக",
      registerTitle: "புதிய நோயாளி கணக்கு உருவாக்கு",
      subtitle:
        "உங்கள் தனிப்பட்ட முகப்புப் பலகை, மருத்துவப் பதிவுகள் மற்றும் முன்பதிவு கோரிக்கைகளை அணுகவும்.",
      emailLabel: "மின்னஞ்சல் முகவரி",
      passwordLabel: "கடவுச்சொல்",
      passwordHint: "குறைந்தது 8 எழுத்துகள்",
      firstNameLabel: "முதல் பெயர்",
      lastNameLabel: "கடைசி பெயர்",
      phoneLabel: "மொபைல் எண் (விருப்பம்)",
      cityLabel: "நகரம் (விருப்பம்)",
      signInButton: "உள்நுழை",
      registerButton: "கணக்கு உருவாக்கு",
      signingIn: "உள்நுழைகிறது...",
      creatingAccount: "கணக்கு உருவாக்குகிறது...",
      switchToRegister: "புதிய பயனரா? கணக்கு உருவாக்கவும்",
      switchToSignIn: "ஏற்கனவே கணக்கு உள்ளதா? உள்நுழையவும்",
      privacyNote:
        "உங்கள் உள்நுழைவு விவரங்கள் பாதுகாப்பான JWT மற்றும் கடவுச்சொல் குறியாக்கம் மூலம் சரிபார்க்கப்படுகின்றன.",
    },
    dashboard: {
      welcomePrefix: "நல்வரவு,",
      subtitle: "உண்மையான தரவுத்தள பதிவுகளுடன் உங்கள் தனிப்பட்ட சுகாதார பார்வை.",
      signInRequiredTitle: "முகப்புப் பலகையைப் பார்க்க உள்நுழையவும்",
      signInRequiredDesc:
        "உங்கள் மருத்துவப் பதிவுகள், மருத்துவ வரலாறு மற்றும் அவசரத் தொடர்புகள் தனிப்பட்டவை; அணுக உள்நுழைவு அவசியம்.",
      goToSignIn: "உள்நுழை / பதிவு செய்",
      quickServicesTitle: "சுகாதார சேவைகள்",
      recordsOverviewTitle: "உங்கள் தரவுத்தள பதிவுகள்",
      noRecordsYet: "இன்னும் பதிவுகள் எதுவும் இல்லை — எப்போது வேண்டுமானாலும் மருத்துவ வரலாற்றைச் சேர்க்கலாம்.",
      manageRecordsCta: "மருத்துவப் பதிவுகளைத் திற",
      metricHistory: "மருத்துவ வரலாறு",
      metricRecords: "சுகாதாரப் பதிவுகள்",
      metricContacts: "அவசரத் தொடர்புகள்",
      metricPrescriptions: "மருந்துச்சீட்டுகள்",
      metricConsultations: "ஆலோசனைகள்",
    },
    records: {
      pageTitle: "நோயாளி மருத்துவப் பதிவுகள்",
      pageSubtitle:
        "உங்கள் மருத்துவ வரலாறு, அறிக்கைகள், ஒவ்வாமை மற்றும் அவசரத் தொடர்புகளை உங்கள் தனிப்பட்ட கணக்கில் பாதுகாப்பாக சேமிக்கவும்.",
      privacyNotice:
        "கடுமையான தனியுரிமை பாதுகாப்பு: உங்கள் உள்நுழைந்த கணக்கு மட்டுமே உங்கள் பதிவுகளை அணுகவோ மாற்றவோ முடியும். ஒவ்வொரு செயலும் கணினி பதிவில் சேமிக்கப்படும்.",
      tabHistory: "மருத்துவ வரலாறு",
      tabHealth: "சுகாதாரப் பதிவுகள்",
      tabContacts: "அவசரத் தொடர்புகள்",
      tabPrescriptions: "மருந்துச்சீட்டுகள்",
      tabConsultations: "ஆலோசனைகள்",
      addHistoryTitle: "மருத்துவ நிலை / வரலாற்றைச் சேர்",
      addRecordTitle: "சுகாதாரப் பதிவு / ஒவ்வாமை / அறிக்கை குறிப்பு சேர்",
      addContactTitle: "அவசரத் தொடர்பு சேர்",
      conditionLabel: "நோய் / நிலையின் பெயர்",
      statusLabel: "தற்போதைய நிலை",
      severityLabel: "தீவிரம்",
      notesLabel: "குறிப்புகள் (விருப்பம்)",
      titleLabel: "பதிவு தலைப்பு",
      typeLabel: "பதிவு வகை",
      descriptionLabel: "விவரங்கள் (விருப்பம்)",
      contactNameLabel: "தொடர்பு நபர் பெயர்",
      relationshipLabel: "உறவு (விருப்பம்)",
      phoneLabel: "தொலைபேசி எண்",
      saveButton: "பதிவைச் சேமி",
      savingButton: "சேமிக்கிறது...",
      deleteButton: "நீக்கு",
      emptySection: "இந்தப் பிரிவில் இன்னும் பதிவுகள் எதுவும் இல்லை.",
    },
    virtualDoctor: {
      badge: "3D WebGL அவதார் • தமிழ் & ஆங்கில குரல்",
      pageTitle: "AI மெய்நிகர் மருத்துவர் ஆலோசனை",
      pageSubtitle:
        "தமிழ் அல்லது ஆங்கிலத்தில் பேசி அல்லது தட்டச்சு செய்து, உதடு அசைவு மற்றும் தலைப்புகளுடன் AI மெய்நிகர் மருத்துவரிடம் வழிகாட்டுதல் பெறுங்கள்.",
      aiIdentityNotice:
        "பாதுகாப்பு அறிவிப்பு: இது AI மெய்நிகர் மருத்துவர், பதிவு செய்யப்பட்ட மனித மருத்துவர் அல்ல. இது நோயறிதல் செய்யாது அல்லது மருந்து பரிந்துரைக்காது. குரல் பதிவுகள் சேமிக்கப்படாது.",
      captionsLabel: "பேசப்படும் உரை (Captions)",
      voiceLanguageLabel: "ஆலோசனை குரல் மொழி",
      startConsultation: "ஆலோசனையைத் தொடங்கு",
      speakNow: "பேசுங்கள்",
      stopMic: "மைக்கை நிறுத்து",
      endConsultation: "முடித்து சுருக்கம் பெறு",
      transcriptTitle: "நேரடி ஆலோசனை உரையாடல்",
      noAudioStoredNote: "ஒலிப்பதிவுகள் சேமிக்கப்படாது; உங்கள் ஒப்புதலுடன் மட்டுமே உரை சுருக்கம் சேமிக்கப்படும்.",
      emptyTranscript: "தொடங்க 'ஆலோசனையைத் தொடங்கு' என்பதைக் கிளிக் செய்யவும் அல்லது கீழே தட்டச்சு செய்யவும்.",
      typeFallbackPlaceholder: "மைக்ரோஃபோன் இல்லையென்றால் இங்கே தட்டச்சு செய்யவும்...",
      summaryTitle: "வரைவு ஆலோசனை சுருக்கம்",
      draftNotSavedBadge: "இன்னும் சேமிக்கப்படவில்லை — வரைவு மட்டுமே",
      savedBadge: "கணக்கில் சேமிக்கப்பட்டது",
      summaryReviewHint: "கீழேயுள்ள உரை சுருக்கத்தைச் சரிபார்க்கவும். நீங்கள் ஒப்புதல் அளித்து சேமிக்கும் வரை எதுவும் சேமிக்கப்படாது.",
      consentCheckboxLabel:
        "இந்த AI மெய்நிகர் மருத்துவர் உரை சுருக்கத்தை எனது தனிப்பட்ட கணக்கில் சேமிக்க வெளிப்படையாக ஒப்புதல் அளிக்கிறேன்.",
      saveSummaryButton: "ஒப்புதலுடன் சுருக்கத்தை சேமி",
      retrySaveButton: "மீண்டும் சேமிக்க முயற்சி செய்",
      summarySavedSuccess: "உங்கள் வெளிப்படையான ஒப்புதலுடன் ஆலோசனை சுருக்கம் கணக்கில் பாதுகாப்பாக சேமிக்கப்பட்டது.",
      summaryAlreadySaved: "இந்த ஆலோசனை சுருக்கம் ஏற்கனவே உங்கள் கணக்கில் சேமிக்கப்பட்டுள்ளது.",
      migrationRequiredTitle: "தரவுத்தள அட்டவணை அமைப்பு தேவை (Migration 003)",
      migrationRequiredBody:
        "ai_doctor_db தரவுத்தளத்தில் 'consultation_summaries' அட்டவணை இன்னும் உருவாக்கப்படவில்லை. MySQL Workbench-இல் root@localhost மூலம் database/migrations/003_hospital_platform_extensions.sql கோப்பை இயக்கவும்.",
      summaryPreservedHint: "உங்கள் ஆலோசனை சுருக்க உரை மேலே பாதுகாப்பாக உள்ளது; தயாரானதும் மீண்டும் முயற்சிக்கலாம்.",
      summaryGenerateError: "ஆலோசனை சுருக்கத்தை இப்போது உருவாக்க முடியவில்லை. சிறிது நேரத்தில் மீண்டும் முயற்சிக்கவும்.",
      consentRequiredError: "சேமிப்பதற்கு முன் வெளிப்படையான ஒப்புதல் பெட்டியைத் தேர்ந்தெடுக்கவும்.",
      signInExpiredError: "உங்கள் அமர்வு காலாவதியானது அல்லது வெளியேறியுள்ளீர்கள். மீண்டும் உள்நுழைந்து சேமிக்கவும் — உங்கள் உரை பாதுகாப்பாக உள்ளது.",
      summaryTooShortError: "சேமிப்பதற்கு முன் சுருக்க உரை குறைந்தது 10 எழுத்துகளாவது இருக்க வேண்டும்.",
    },
    doctorPortal: {
      pageTitle: "சரிபார்க்கப்பட்ட மருத்துவர் & மருத்துவமனை தளம்",
      pageSubtitle:
        "வரும் நோயாளி முன்பதிவு கோரிக்கைகளைப் பார்த்து உண்மையான உறுதிப்படுத்தல் அல்லது நிறைவு நிலைகளைப் பதிவு செய்யவும்.",
      signInRequired: "சரிபார்க்கப்பட்ட மருத்துவர் கணக்கில் உள்நுழைக",
      doctorRoleRequiredTitle: "சரிபார்க்கப்பட்ட மருத்துவர் அல்லது நிர்வாகி அனுமதி தேவை",
      rbacNotice:
        "சரிபார்க்கப்பட்ட 'doctor' அல்லது 'admin' அனுமதி உள்ள கணக்குகள் மட்டுமே மருத்துவமனை முன்பதிவுகளை உறுதிப்படுத்தவோ நிராகரிக்கவோ முடியும்.",
      emptyQueue: "தற்போது முன்பதிவு கோரிக்கைகள் எதுவும் இல்லை.",
      confirmAction: "உறுதிப்படுத்து",
      completeAction: "நிறைவடைந்தது",
      rejectAction: "நிராகரி",
    },
    teleconsultation: {
      badge: "AI மெய்நிகர் மருத்துவரிடமிருந்து தனித்தனி",
      pageTitle: "மனித மருத்துவர் தொலைமருத்துவ ஆலோசனை",
      pageSubtitle:
        "உண்மையான மருத்துவ பரிசோதனை மற்றும் மருத்துவர் அங்கீகரித்த மருந்துச்சீட்டிற்கு பங்கேற்கும் மருத்துவமனை மருத்துவர்களுடன் இணையுங்கள்.",
      separationTitle: "போலி மனித மருத்துவர் அழைப்புகள் இல்லை",
      separationBody:
        "மனித மருத்துவர் வீடியோ ஆலோசனை AI மெய்நிகர் மருத்துவரிடமிருந்து முற்றிலும் தனிப்பட்டது; இதற்கு உண்மையான மருத்துவமனை மருத்துவர் மற்றும் பாதுகாப்பான வீடியோ சேவை தேவை. போலி அழைப்புகள் காட்டப்படாது.",
      workflowTitle: "சரிபார்க்கப்பட்ட மனித மருத்துவர் செயல்முறை",
      workflowSubtitle: "உண்மையான மருத்துவ ஆலோசனை செயல்படும் விதம்:",
      step1Title: "முன்பதிவு கோரிக்கை",
      step1Desc: "சரிபார்க்கப்பட்ட தமிழ்நாடு மருத்துவமனையைத் தேர்ந்தெடுத்து கோரிக்கை சமர்ப்பிக்கவும்.",
      step2Title: "மருத்துவமனை உறுதிப்படுத்தல்",
      step2Desc: "அங்கீகரிக்கப்பட்ட மருத்துவர் நேரத்தை சரிபார்த்து உறுதிப்படுத்துவார்.",
      step3Title: "பாதுகாப்பான வீடியோ ஆலோசனை",
      step3Desc: "மருத்துவமனை சரிபார்க்கப்பட்ட வீடியோ அறையில் நேரடி ஆலோசனை பெறுங்கள்.",
      step4Title: "மருத்துவர் அங்கீகரித்த பதிவு",
      step4Desc: "மருத்துவர் அங்கீகரித்த ஆலோசனை மற்றும் மருந்துச்சீட்டு உங்கள் பதிவில் சேமிக்கப்படும்.",
      tryAiVirtualDoctor: "AI மெய்நிகர் மருத்துவரைத் திற",
    },
    journey: {
      pageTitle: "நோயாளி சுகாதாரப் பயணக் கண்காணிப்பு",
      pageSubtitle: "உங்கள் பதிவான சுகாதார நிலைகள், ஆலோசனை சுருக்கங்கள் மற்றும் தொடர் நினைவூட்டல்களைப் பார்க்கவும்.",
      timelineTitle: "பதிவான சுகாதார நிலைகள்",
      realRecordsOnlyNote:
        "தரவுத்தளத்தில் உண்மையான பதிவு உள்ள நிலைகள் மட்டுமே நிறைவடைந்ததாகக் காட்டப்படும். போலி முன்னேற்றம் காட்டப்படாது.",
      stageProfile: "நோயாளி சுயவிவரம் உருவாக்கப்பட்டது",
      stageRecords: "மருத்துவ வரலாறு & சுகாதாரப் பதிவுகள்",
      stageVirtualSummary: "ஒப்புதலுடன் சேமிக்கப்பட்ட AI ஆலோசனை சுருக்கங்கள்",
      stageConsultations: "பதிவான ஆலோசனைகள்",
      stagePrescriptions: "மருந்துச்சீட்டுகள்",
      stageFollowUps: "திட்டமிடப்பட்ட தொடர் நினைவூட்டல்கள்",
      followUpsTitle: "தொடர் நினைவூட்டல்கள்",
      followUpReasonPlaceholder: "எ.கா., இரத்த அழுத்த தொடர் பரிசோதனை",
      addFollowUpButton: "நினைவூட்டல் சேர்",
    },
    dischargeSummary: {
      pageTitle: "AI மருத்துவமனை விடுவிப்பு சுருக்க உதவியாளர்",
      pageSubtitle:
        "அங்கீகரிக்கப்பட்ட மருத்துவமனை விடுவிப்பு குறிப்புகளை எளிய தமிழ் அல்லது ஆங்கில வரைவாக மாற்றி, மருத்துவர் அங்கீகரித்த மருந்துகளை மாற்றாமல் காட்டும்.",
      draftOnlyWarning:
        "மருத்துவர் ஒப்புதல் அவசியம்: AI உருவாக்கும் ஒவ்வொரு விடுவிப்பு சுருக்கமும் அங்கீகரிக்கப்பட்ட மருத்துவர் ஒப்புதல் அளிக்கும் வரை 'வரைவு (DRAFT)' நிலையிலேயே இருக்கும்.",
      inputCardTitle: "அங்கீகரிக்கப்பட்ட விடுவிப்பு விவரங்கள்",
      inputCardDesc: "மருத்துவ குறிப்புகள் மற்றும் மருத்துவர் அங்கீகரித்த மருந்து அறிவுறுத்தல்களை உள்ளிடவும்.",
      outputLangLabel: "வரைவு விளக்க மொழி",
      notesLabel: "விடுவிப்பு மருத்துவ குறிப்புகள்",
      notesPlaceholder: "அங்கீகரிக்கப்பட்ட மருத்துவமனை விடுவிப்பு குறிப்புகளை இங்கே ஒட்டவும்...",
      medsLabel: "மருத்துவர் அங்கீகரித்த மருந்துகள் (மாற்றப்படாமல் பாதுகாக்கப்படும்)",
      medsPlaceholder: "எ.கா., Tab. Metformin 500mg BD உணவுக்குப் பிறகு",
      followUpLabel: "தொடர் சிகிச்சை அறிவுறுத்தல்கள்",
      followUpPlaceholder: "எ.கா., 14 நாட்களுக்குப் பிறகு பரிசோதனை அறிக்கையுடன் வரவும்",
      generateButton: "வரைவு சுருக்கம் உருவாக்கு",
      generatingButton: "வரைவு உருவாக்குகிறது...",
      outputTitle: "நோயாளிக்கு எளிய விடுவிப்பு சுருக்கம்",
      draftBadge: "வரைவு (DRAFT) — மருத்துவர் ஒப்புதல் நிலுவையில்",
      approvedBadge: "மருத்துவர் அங்கீகரித்தது",
      verbatimMedsTitle: "மருத்துவர் அங்கீகரித்த மருந்துகள் (மாற்றமில்லை)",
      saveDraftButton: "வரைவை கணக்கில் சேமி",
      approveButton: "மருத்துவர் ஒப்புதல் அளி",
    },
  },
}

export function getDictionary(lang: Language): UiDictionary {
  return UI_TRANSLATIONS[lang] ?? UI_TRANSLATIONS.en
}

export function containsTamilScript(text: string): boolean {
  return /[\u0B80-\u0BFF]/.test(text)
}

export function formatAppointmentStatusLabel(status: string, lang: Language): string {
  const labels = getDictionary(lang).common.statusLabels
  const normalized = status.trim().toLowerCase()
  if (normalized === "pending confirmation") return labels.pendingConfirmation
  if (normalized === "confirmed") return labels.confirmed
  if (normalized === "rejected") return labels.rejected
  if (normalized === "cancelled" || normalized === "canceled") return labels.cancelled
  if (normalized === "completed") return labels.completed
  return status
}
