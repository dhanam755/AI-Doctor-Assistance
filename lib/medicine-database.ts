export type MedicineVerificationStatus = "verified_openfda" | "unverified_local"

export interface Medicine {
  id: string
  name: string
  genericName: string
  activeIngredients?: string
  saltComposition?: string
  brand: string
  strength: string
  form: string
  manufacturer: string
  description: string
  uses: string[]
  sideEffects: string[]
  warnings?: string[]
  boxedWarning?: string
  contraindications?: string[]
  drugInteractions?: string[]
  allergyWarnings?: string[]
  pregnancyCaution?: string
  dosage: string
  precautions: string[]
  storageInstructions?: string
  category: string
  prescriptionStatus: "Not verified" | "Prescription Required" | "OTC" | string
  availability: "Not verified" | string
  conditions: string[]
  barcode: string
  rxcui?: string
  dailymedSetId?: string
  lastUpdatedAt?: string
  verificationStatus?: MedicineVerificationStatus
  sourceLabel?: string
  sourceUrl?: string
}

export interface FdaDrugLabel {
  effective_time?: string
  openfda?: {
    brand_name?: string[]
    generic_name?: string[]
    substance_name?: string[]
    route?: string[]
    dosage_form?: string[]
    manufacturer_name?: string[]
    pharm_class_epc?: string[]
    rxcui?: string[]
    spl_set_id?: string[]
  }
  active_ingredient?: string[]
  indications_and_usage?: string[]
  adverse_reactions?: string[]
  dosage_and_administration?: string[]
  warnings?: string[]
  boxed_warning?: string[]
  contraindications?: string[]
  drug_interactions?: string[]
  do_not_use?: string[]
  pregnancy_or_breast_feeding?: string[]
  storage_and_handling?: string[]
}

export const medicineDatabase: Medicine[] = [
  {
    id: "pand1",
    name: "Pan-D",
    genericName: "Pantoprazole and Domperidone",
    brand: "Alkem",
    strength: "40mg/30mg",
    form: "Capsule",
    manufacturer: "Alkem Laboratories Ltd",
    description: "Combination medicine used to treat gastroesophageal reflux disease (Acid reflux) and peptic ulcer disease",
    uses: ["Acid Reflux", "Heartburn", "Peptic Ulcer", "Nausea"],
    sideEffects: ["Diarrhea", "Stomach pain", "Flatulence", "Dryness in mouth", "Dizziness", "Headache"],
    dosage: "1 capsule once daily, preferably 30 minutes before breakfast",
    precautions: ["Avoid alcohol", "Take before food", "May cause dizziness"],
    category: "Antacid",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["acid reflux", "gerd", "acidity", "heartburn", "indigestion", "ulcer"],
    barcode: "",
  },
  {
    id: "1",
    name: "Paracetamol",
    genericName: "Acetaminophen",
    brand: "Crocin",
    strength: "500mg",
    form: "Tablet",
    manufacturer: "GSK",
    description: "Pain reliever and fever reducer",
    uses: ["Fever", "Headache", "Body pain", "Toothache"],
    sideEffects: ["Nausea", "Stomach upset", "Allergic reactions"],
    dosage: "1-2 tablets every 4-6 hours, max 8 tablets per day",
    precautions: ["Do not exceed recommended dose", "Avoid alcohol", "Consult doctor if pregnant"],
    category: "Analgesic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["fever", "headache", "pain", "toothache", "body ache", "muscle pain"],
    barcode: "",
  },
  {
    id: "2",
    name: "Ibuprofen",
    genericName: "Ibuprofen",
    brand: "Brufen",
    strength: "400mg",
    form: "Tablet",
    manufacturer: "Abbott",
    description: "Anti-inflammatory pain reliever",
    uses: ["Pain", "Inflammation", "Fever", "Arthritis"],
    sideEffects: ["Stomach irritation", "Nausea", "Dizziness"],
    dosage: "1 tablet every 6-8 hours with food",
    precautions: ["Take with food", "Avoid if stomach ulcers", "Monitor blood pressure"],
    category: "NSAID",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["joint pain", "arthritis", "inflammation", "back pain", "muscle strain", "sports injury"],
    barcode: "",
  },
  {
    id: "3",
    name: "Aspirin",
    genericName: "Acetylsalicylic Acid",
    brand: "Disprin",
    strength: "325mg",
    form: "Tablet",
    manufacturer: "Reckitt Benckiser",
    description: "Pain reliever and blood thinner",
    uses: ["Pain", "Fever", "Heart protection", "Stroke prevention"],
    sideEffects: ["Stomach bleeding", "Nausea", "Ringing in ears"],
    dosage: "1-2 tablets every 4 hours for pain, 1 tablet daily for heart protection",
    precautions: ["Not for children under 16", "Take with food", "Monitor for bleeding"],
    category: "Analgesic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["headache", "fever", "heart disease", "stroke prevention", "chest pain"],
    barcode: "",
  },
  {
    id: "4",
    name: "Metformin",
    genericName: "Metformin HCl",
    brand: "Glycomet",
    strength: "500mg",
    form: "Tablet",
    manufacturer: "USV",
    description: "Diabetes medication to control blood sugar",
    uses: ["Type 2 Diabetes", "PCOS", "Insulin resistance"],
    sideEffects: ["Nausea", "Diarrhea", "Metallic taste", "Vitamin B12 deficiency"],
    dosage: "500mg twice daily with meals",
    precautions: ["Monitor kidney function", "Take with food", "Regular blood sugar monitoring"],
    category: "Antidiabetic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["diabetes", "high blood sugar", "type 2 diabetes", "insulin resistance", "pcos"],
    barcode: "",
  },
  {
    id: "5",
    name: "Glimepiride",
    genericName: "Glimepiride",
    brand: "Amaryl",
    strength: "2mg",
    form: "Tablet",
    manufacturer: "Sanofi",
    description: "Sulfonylurea for diabetes management",
    uses: ["Type 2 Diabetes", "Blood sugar control"],
    sideEffects: ["Hypoglycemia", "Weight gain", "Nausea"],
    dosage: "1-2mg once daily with breakfast",
    precautions: ["Monitor blood sugar", "Risk of hypoglycemia", "Regular meal timing"],
    category: "Antidiabetic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["diabetes", "type 2 diabetes", "high blood sugar", "diabetic control"],
    barcode: "",
  },
  {
    id: "6",
    name: "Insulin Glargine",
    genericName: "Insulin Glargine",
    brand: "Lantus",
    strength: "100 units/ml",
    form: "Injection",
    manufacturer: "Sanofi",
    description: "Long-acting insulin for diabetes",
    uses: ["Type 1 Diabetes", "Type 2 Diabetes", "Insulin therapy"],
    sideEffects: ["Hypoglycemia", "Injection site reactions", "Weight gain"],
    dosage: "As prescribed by doctor, usually once daily",
    precautions: ["Proper injection technique", "Rotate injection sites", "Monitor blood sugar"],
    category: "Insulin",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["type 1 diabetes", "type 2 diabetes", "insulin dependent diabetes", "severe diabetes"],
    barcode: "",
  },
  {
    id: "7",
    name: "Amlodipine",
    genericName: "Amlodipine Besylate",
    brand: "Norvasc",
    strength: "5mg",
    form: "Tablet",
    manufacturer: "Pfizer",
    description: "Calcium channel blocker for hypertension",
    uses: ["High blood pressure", "Angina", "Coronary artery disease"],
    sideEffects: ["Ankle swelling", "Dizziness", "Flushing", "Fatigue"],
    dosage: "5-10mg once daily",
    precautions: ["Monitor blood pressure", "Rise slowly from sitting", "Regular heart checkups"],
    category: "Antihypertensive",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["high blood pressure", "hypertension", "angina", "chest pain", "heart disease"],
    barcode: "",
  },
  {
    id: "8",
    name: "Enalapril",
    genericName: "Enalapril Maleate",
    brand: "Envas",
    strength: "5mg",
    form: "Tablet",
    manufacturer: "Cadila",
    description: "ACE inhibitor for blood pressure control",
    uses: ["Hypertension", "Heart failure", "Kidney protection"],
    sideEffects: ["Dry cough", "Dizziness", "Hyperkalemia"],
    dosage: "5-10mg twice daily",
    precautions: ["Monitor kidney function", "Check potassium levels", "Avoid salt substitutes"],
    category: "ACE Inhibitor",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["high blood pressure", "hypertension", "heart failure", "kidney disease"],
    barcode: "",
  },
  {
    id: "9",
    name: "Atenolol",
    genericName: "Atenolol",
    brand: "Tenormin",
    strength: "50mg",
    form: "Tablet",
    manufacturer: "AstraZeneca",
    description: "Beta-blocker for heart conditions",
    uses: ["High blood pressure", "Angina", "Heart rhythm disorders"],
    sideEffects: ["Fatigue", "Cold hands/feet", "Slow heart rate"],
    dosage: "25-100mg once daily",
    precautions: ["Don't stop suddenly", "Monitor heart rate", "Caution in diabetes"],
    category: "Beta Blocker",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["high blood pressure", "angina", "heart rhythm problems", "palpitations"],
    barcode: "",
  },
  {
    id: "10",
    name: "Salbutamol",
    genericName: "Salbutamol Sulfate",
    brand: "Asthalin",
    strength: "100mcg",
    form: "Inhaler",
    manufacturer: "Cipla",
    description: "Bronchodilator for asthma and COPD",
    uses: ["Asthma", "COPD", "Bronchospasm", "Wheezing"],
    sideEffects: ["Tremor", "Palpitations", "Headache", "Nervousness"],
    dosage: "1-2 puffs every 4-6 hours as needed",
    precautions: ["Proper inhaler technique", "Rinse mouth after use", "Monitor heart rate"],
    category: "Bronchodilator",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["asthma", "wheezing", "shortness of breath", "copd", "bronchospasm", "cough"],
    barcode: "",
  },
  {
    id: "11",
    name: "Montelukast",
    genericName: "Montelukast Sodium",
    brand: "Montair",
    strength: "10mg",
    form: "Tablet",
    manufacturer: "Cipla",
    description: "Leukotriene receptor antagonist for asthma",
    uses: ["Asthma", "Allergic rhinitis", "Exercise-induced bronchospasm"],
    sideEffects: ["Headache", "Stomach pain", "Mood changes"],
    dosage: "10mg once daily in the evening",
    precautions: ["Monitor for mood changes", "Not for acute asthma attacks", "Take consistently"],
    category: "Anti-asthmatic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["asthma", "allergic rhinitis", "runny nose", "sneezing", "allergies"],
    barcode: "",
  },
  {
    id: "12",
    name: "Omeprazole",
    genericName: "Omeprazole",
    brand: "Prilosec",
    strength: "20mg",
    form: "Capsule",
    manufacturer: "Dr. Reddy's",
    description: "Proton pump inhibitor for acid-related disorders",
    uses: ["GERD", "Peptic ulcers", "Acid reflux", "Gastritis"],
    sideEffects: ["Headache", "Nausea", "Diarrhea", "Vitamin B12 deficiency"],
    dosage: "20-40mg once daily before breakfast",
    precautions: ["Take before meals", "Long-term use monitoring", "Calcium absorption"],
    category: "PPI",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["acid reflux", "heartburn", "stomach pain", "gastritis", "ulcer", "gerd"],
    barcode: "",
  },
  {
    id: "13",
    name: "Domperidone",
    genericName: "Domperidone",
    brand: "Motilium",
    strength: "10mg",
    form: "Tablet",
    manufacturer: "Johnson & Johnson",
    description: "Antiemetic and prokinetic agent",
    uses: ["Nausea", "Vomiting", "Gastroparesis", "Bloating"],
    sideEffects: ["Dry mouth", "Headache", "Breast tenderness"],
    dosage: "10mg three times daily before meals",
    precautions: ["Heart rhythm monitoring", "Avoid in liver disease", "Short-term use"],
    category: "Antiemetic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["nausea", "vomiting", "stomach upset", "bloating", "gastroparesis"],
    barcode: "",
  },
  {
    id: "14",
    name: "Loperamide",
    genericName: "Loperamide HCl",
    brand: "Imodium",
    strength: "2mg",
    form: "Capsule",
    manufacturer: "Johnson & Johnson",
    description: "Antidiarrheal medication",
    uses: ["Diarrhea", "IBS with diarrhea", "Traveler's diarrhea"],
    sideEffects: ["Constipation", "Dizziness", "Nausea"],
    dosage: "2mg after each loose stool, max 16mg per day",
    precautions: ["Don't use in bacterial infections", "Avoid in fever", "Short-term use only"],
    category: "Antidiarrheal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["diarrhea", "loose stools", "ibs", "stomach upset", "traveler's diarrhea"],
    barcode: "",
  },
  {
    id: "21",
    name: "Dolo 650",
    genericName: "Paracetamol",
    brand: "Dolo",
    strength: "650mg",
    form: "Tablet",
    manufacturer: "Micro Labs",
    description: "Analgesic and antipyretic for fever and pain",
    uses: ["Fever", "Headache", "Body pain"],
    sideEffects: ["Nausea", "Rash", "Liver issues on overdose"],
    dosage: "1 tablet every 6-8 hours; do not exceed 4g/day acetaminophen",
    precautions: ["Avoid alcohol", "Check other meds for acetaminophen"],
    category: "Analgesic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["fever", "headache", "body ache"],
    barcode: "",
  },
  {
    id: "22",
    name: "Azithromycin",
    genericName: "Azithromycin",
    brand: "Azithral",
    strength: "500mg",
    form: "Tablet",
    manufacturer: "Alembic",
    description: "Macrolide antibiotic",
    uses: ["Respiratory infections", "Skin infections"],
    sideEffects: ["Nausea", "Diarrhea", "Abdominal pain"],
    dosage: "500mg on day 1, then 250mg daily for 4 days (as advised)",
    precautions: ["Complete full course", "Drug interactions (QT prolongation)"],
    category: "Antibiotic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["bronchitis", "pneumonia", "skin infection"],
    barcode: "",
  },
  {
    id: "23",
    name: "Amoxicillin + Clavulanate",
    genericName: "Amoxicillin/Clavulanic Acid",
    brand: "Augmentin",
    strength: "625mg",
    form: "Tablet",
    manufacturer: "GSK",
    description: "Broad-spectrum antibiotic combo",
    uses: ["Bacterial infections", "ENT infections"],
    sideEffects: ["Diarrhea", "Rash", "Nausea"],
    dosage: "As prescribed; usually twice daily",
    precautions: ["Take with food", "Complete the course"],
    category: "Antibiotic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["throat infection", "sinusitis", "uti"],
    barcode: "",
  },
  {
    id: "24",
    name: "Cetirizine",
    genericName: "Cetirizine HCl",
    brand: "Cetzine",
    strength: "10mg",
    form: "Tablet",
    manufacturer: "GlaxoSmithKline",
    description: "Antihistamine for allergies",
    uses: ["Allergic rhinitis", "Urticaria"],
    sideEffects: ["Drowsiness", "Dry mouth"],
    dosage: "10mg once daily",
    precautions: ["Caution with driving if drowsy"],
    category: "Antihistamine",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["allergy", "runny nose", "itching"],
    barcode: "",
  },
  {
    id: "25",
    name: "Pantoprazole",
    genericName: "Pantoprazole",
    brand: "Pantocid",
    strength: "40mg",
    form: "Tablet",
    manufacturer: "Sun Pharma",
    description: "Proton pump inhibitor for acid suppression",
    uses: ["GERD", "Acid reflux", "Gastritis"],
    sideEffects: ["Headache", "Nausea"],
    dosage: "40mg once daily before breakfast",
    precautions: ["Long-term monitoring (B12, magnesium)"],
    category: "PPI",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["acid reflux", "heartburn", "gerd"],
    barcode: "",
  },
  {
    id: "26",
    name: "Atorvastatin",
    genericName: "Atorvastatin",
    brand: "Atorlip",
    strength: "10mg",
    form: "Tablet",
    manufacturer: "Cipla",
    description: "Statin to reduce cholesterol",
    uses: ["Hyperlipidemia", "Cardiovascular risk reduction"],
    sideEffects: ["Muscle pain", "Liver enzyme elevation"],
    dosage: "10-20mg once daily",
    precautions: ["Liver function monitoring", "Report muscle pain"],
    category: "Statin",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["high cholesterol", "cv risk"],
    barcode: "",
  },
  {
    id: "27",
    name: "Levocetirizine",
    genericName: "Levocetirizine",
    brand: "Levocet",
    strength: "5mg",
    form: "Tablet",
    manufacturer: "Torrent",
    description: "Non-sedating antihistamine",
    uses: ["Allergic rhinitis", "Chronic urticaria"],
    sideEffects: ["Drowsiness (less common)", "Dry mouth"],
    dosage: "5mg once daily in evening",
    precautions: ["Caution while driving"],
    category: "Antihistamine",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["allergy", "sneezing", "itching"],
    barcode: "",
  },
  {
    id: "28",
    name: "Losartan",
    genericName: "Losartan Potassium",
    brand: "Losar",
    strength: "50mg",
    form: "Tablet",
    manufacturer: "Unichem",
    description: "ARB for hypertension",
    uses: ["Hypertension", "Kidney protection in diabetes"],
    sideEffects: ["Dizziness", "High potassium"],
    dosage: "50mg once daily",
    precautions: ["Monitor kidney function and potassium"],
    category: "Antihypertensive",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["hypertension", "kidney protection"],
    barcode: "",
  },
  {
    id: "29",
    name: "Metronidazole",
    genericName: "Metronidazole",
    brand: "Flagyl",
    strength: "400mg",
    form: "Tablet",
    manufacturer: "Pfizer",
    description: "Antibiotic/antiprotozoal",
    uses: ["GI infections", "Anaerobic infections"],
    sideEffects: ["Metallic taste", "Nausea"],
    dosage: "As prescribed, often 2-3 times daily",
    precautions: ["Avoid alcohol", "Complete the course"],
    category: "Antibiotic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["diarrhea infection", "gi infection"],
    barcode: "",
  },
  {
    id: "30",
    name: "Vitamin D3",
    genericName: "Cholecalciferol",
    brand: "D-Rise",
    strength: "60,000 IU",
    form: "Capsule",
    manufacturer: "USV",
    description: "Vitamin supplementation",
    uses: ["Vitamin D deficiency", "Bone health"],
    sideEffects: ["Nausea (rare)", "Hypercalcemia (high doses)"],
    dosage: "Once weekly or as prescribed",
    precautions: ["Check levels if long-term"],
    category: "Supplement",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["vitamin d deficiency", "bone health"],
    barcode: "",
  },
  {
    id: "31",
    name: "Ciprofloxacin",
    genericName: "Ciprofloxacin HCl",
    brand: "Cipro",
    strength: "500mg",
    form: "Tablet",
    manufacturer: "Bayer",
    description: "Fluoroquinolone antibiotic for bacterial infections",
    uses: ["UTI", "Respiratory infections", "Ear infections"],
    sideEffects: ["Nausea", "Diarrhea", "Tendon problems"],
    dosage: "500mg twice daily for 5-7 days",
    precautions: ["Avoid if tendon issues", "Avoid dairy products"],
    category: "Antibiotic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["uti", "respiratory infection", "ear infection"],
    barcode: "",
  },
  {
    id: "32",
    name: "Loratadine",
    genericName: "Loratadine",
    brand: "Claritin",
    strength: "10mg",
    form: "Tablet",
    manufacturer: "Schering-Plough",
    description: "Non-drowsy antihistamine for allergies",
    uses: ["Allergic rhinitis", "Urticaria", "Seasonal allergies"],
    sideEffects: ["Dry mouth", "Headache"],
    dosage: "10mg once daily",
    precautions: ["Take same time daily"],
    category: "Antihistamine",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["allergy", "hay fever", "seasonal allergies"],
    barcode: "",
  },
  {
    id: "33",
    name: "Ranitidine",
    genericName: "Ranitidine HCl",
    brand: "Zantac",
    strength: "150mg",
    form: "Tablet",
    manufacturer: "GSK",
    description: "H2 receptor blocker for acid reflux",
    uses: ["Heartburn", "GERD", "Ulcers"],
    sideEffects: ["Headache", "Nausea"],
    dosage: "150mg twice daily",
    precautions: ["Take with water", "Regular monitoring"],
    category: "Antihistamine H2",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["heartburn", "acid reflux", "ulcer"],
    barcode: "",
  },
  {
    id: "34",
    name: "Fluconazole",
    genericName: "Fluconazole",
    brand: "Diflucan",
    strength: "150mg",
    form: "Tablet",
    manufacturer: "Pfizer",
    description: "Antifungal medication",
    uses: ["Yeast infections", "Fungal infections"],
    sideEffects: ["Headache", "Nausea", "Rash"],
    dosage: "150mg as single dose",
    precautions: ["Check liver function", "Avoid in pregnancy"],
    category: "Antifungal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["fungal infection", "yeast infection"],
    barcode: "",
  },
  {
    id: "35",
    name: "Diclofenac",
    genericName: "Diclofenac Sodium",
    brand: "Voveran",
    strength: "50mg",
    form: "Tablet",
    manufacturer: "Novartis",
    description: "NSAID for inflammation and pain",
    uses: ["Joint pain", "Muscle pain", "Fever"],
    sideEffects: ["Stomach upset", "Headache"],
    dosage: "50mg 2-3 times daily with food",
    precautions: ["Take with food", "Avoid alcohol"],
    category: "NSAID",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["joint pain", "muscle pain", "arthritis"],
    barcode: "",
  },
  {
    id: "36",
    name: "Amoxicillin",
    genericName: "Amoxicillin Trihydrate",
    brand: "Moxiflox",
    strength: "500mg",
    form: "Capsule",
    manufacturer: "Cipla",
    description: "Beta-lactam antibiotic",
    uses: ["Strep throat", "Ear infections", "Pneumonia"],
    sideEffects: ["Nausea", "Diarrhea", "Rash"],
    dosage: "500mg three times daily for 7-10 days",
    precautions: ["Complete full course", "Report rash"],
    category: "Antibiotic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["throat infection", "ear infection", "pneumonia"],
    barcode: "",
  },
  {
    id: "37",
    name: "Cefixime",
    genericName: "Cefixime Trihydrate",
    brand: "Suprax",
    strength: "200mg",
    form: "Tablet",
    manufacturer: "Lupin",
    description: "Third-generation cephalosporin antibiotic",
    uses: ["UTI", "Respiratory tract infections"],
    sideEffects: ["Nausea", "Diarrhea"],
    dosage: "200mg twice daily",
    precautions: ["Complete course", "Cross-reactivity in penicillin allergy"],
    category: "Antibiotic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["uti", "respiratory infection"],
    barcode: "",
  },
  {
    id: "38",
    name: "Mometasone",
    genericName: "Mometasone Furoate",
    brand: "Asmanex",
    strength: "220mcg",
    form: "Inhaler",
    manufacturer: "Merck",
    description: "Corticosteroid inhaler for asthma",
    uses: ["Asthma", "COPD", "Bronchitis"],
    sideEffects: ["Oral thrush", "Hoarseness"],
    dosage: "1-2 inhalations daily",
    precautions: ["Rinse mouth after use", "Regular monitoring"],
    category: "Corticosteroid",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["asthma", "copd", "wheezing"],
    barcode: "",
  },
  {
    id: "39",
    name: "Ketoconazole",
    genericName: "Ketoconazole",
    brand: "Nizoral",
    strength: "200mg",
    form: "Tablet",
    manufacturer: "Johnson & Johnson",
    description: "Antifungal for systemic infections",
    uses: ["Fungal infections", "Candidiasis"],
    sideEffects: ["Nausea", "Liver issues"],
    dosage: "200mg daily",
    precautions: ["Monitor liver enzymes", "Avoid alcohol"],
    category: "Antifungal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["fungal infection", "candida"],
    barcode: "",
  },
  {
    id: "40",
    name: "Sucralfate",
    genericName: "Sucralfate",
    brand: "Carafate",
    strength: "1g",
    form: "Tablet",
    manufacturer: "Allergan",
    description: "Protective medication for ulcers",
    uses: ["Peptic ulcers", "GERD", "Ulcer prevention"],
    sideEffects: ["Constipation", "Nausea"],
    dosage: "1g four times daily",
    precautions: ["Take on empty stomach", "Separate from other meds"],
    category: "Antacid",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["ulcer", "acid reflux"],
    barcode: "",
  },
  
  // -- NEWLY ADDED MEDICINES (41-70) --
  {
    id: "41",
    name: "Benadryl Cough Syrup",
    genericName: "Diphenhydramine + Ammonium Chloride",
    brand: "Benadryl",
    strength: "100ml",
    form: "Syrup",
    manufacturer: "Johnson & Johnson",
    description: "Cough syrup for wet cough and cold",
    uses: ["Cough", "Cold", "Allergy"],
    sideEffects: ["Drowsiness", "Dry mouth"],
    dosage: "5-10ml twice daily",
    precautions: ["Avoid driving", "Do not mix with alcohol"],
    category: "Antitussive",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["cough", "cold", "allergy"],
    barcode: "",
  },
  {
    id: "42",
    name: "Grilinctus",
    genericName: "Dextromethorphan + Chlorpheniramine",
    brand: "Grilinctus",
    strength: "100ml",
    form: "Syrup",
    manufacturer: "Franco-Indian",
    description: "Dry cough suppressant",
    uses: ["Dry cough", "Allergic cough"],
    sideEffects: ["Dizziness", "Drowsiness"],
    dosage: "5ml three times a day",
    precautions: ["May cause drowsiness"],
    category: "Antitussive",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["cough", "dry cough"],
    barcode: "",
  },
  {
    id: "43",
    name: "Moxifloxacin Eye Drops",
    genericName: "Moxifloxacin",
    brand: "Moxicip",
    strength: "0.5%",
    form: "Drops",
    manufacturer: "Cipla",
    description: "Antibiotic eye drops",
    uses: ["Bacterial conjunctivitis", "Eye infection"],
    sideEffects: ["Eye irritation", "Blurry vision temporarily"],
    dosage: "1 drop 3 times daily for 7 days",
    precautions: ["Do not wear contacts", "Wash hands before use"],
    category: "Antibiotic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["eye redness", "eye infection", "conjunctivitis"],
    barcode: "",
  },
  {
    id: "44",
    name: "Refresh Tears",
    genericName: "Carboxymethylcellulose",
    brand: "Refresh",
    strength: "0.5%",
    form: "Drops",
    manufacturer: "Allergan",
    description: "Lubricant eye drops for dry eyes",
    uses: ["Dry eyes", "Eye irritation"],
    sideEffects: ["Temporary blurring"],
    dosage: "1-2 drops as needed",
    precautions: ["Avoid touching dropper tip to eye"],
    category: "Lubricant",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["eye redness", "dry eye"],
    barcode: "",
  },
  {
    id: "45",
    name: "Otrivin",
    genericName: "Xylometazoline",
    brand: "Otrivin",
    strength: "0.1%",
    form: "Nasal Drops",
    manufacturer: "GSK",
    description: "Nasal decongestant",
    uses: ["Blocked nose", "Sinusitis", "Cold"],
    sideEffects: ["Nasal dryness", "Rebound congestion if overused"],
    dosage: "1-2 drops into each nostril 2-3 times daily",
    precautions: ["Do not use for more than 7 days"],
    category: "Decongestant",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["runny nose", "blocked nose", "sinusitis", "cold"],
    barcode: "",
  },
  {
    id: "46",
    name: "Clotrimazole Ear Drops",
    genericName: "Clotrimazole + Lignocaine",
    brand: "Candibiotic",
    strength: "1%",
    form: "Drops",
    manufacturer: "Glenmark",
    description: "Antifungal and anesthetic ear drops",
    uses: ["Ear infection", "Fungal ear infection", "Ear pain"],
    sideEffects: ["Mild irritation"],
    dosage: "3-4 drops 2-3 times a day",
    precautions: ["Consult doctor before use if eardrum is ruptured"],
    category: "Antifungal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["ear pain", "ear infection"],
    barcode: "",
  },
  {
    id: "47",
    name: "Betamethasone Cream",
    genericName: "Betamethasone Dipropionate",
    brand: "Betnovate",
    strength: "0.05%",
    form: "Cream",
    manufacturer: "GSK",
    description: "Topical steroid for skin inflammation",
    uses: ["Eczema", "Dermatitis", "Skin allergy"],
    sideEffects: ["Skin thinning", "Burning sensation"],
    dosage: "Apply thin layer once or twice daily",
    precautions: ["Do not use on face or open wounds", "Short-term use only"],
    category: "Corticosteroid",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["rash", "itching", "eczema", "skin allergy"],
    barcode: "",
  },
  {
    id: "48",
    name: "Electral ORS",
    genericName: "Oral Rehydration Salts",
    brand: "Electral",
    strength: "21.8g",
    form: "Powder",
    manufacturer: "FDC",
    description: "Electrolyte replacement formula",
    uses: ["Dehydration", "Diarrhea", "Vomiting"],
    sideEffects: [],
    dosage: "Dissolve 1 sachet in 1 liter of water and drink gradually",
    precautions: ["Use within 24 hours of mixing", "Consult doctor for severe dehydration"],
    category: "Supplement",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["diarrhea", "vomiting", "dehydration"],
    barcode: "",
  },
  {
    id: "49",
    name: "Gelusil",
    genericName: "Aluminium Hydroxide + Magnesium",
    brand: "Gelusil MPS",
    strength: "200ml",
    form: "Syrup",
    manufacturer: "Pfizer",
    description: "Antacid and antiflatulent",
    uses: ["Acidity", "Heartburn", "Indigestion", "Gas"],
    sideEffects: ["Constipation", "Diarrhea"],
    dosage: "1-2 teaspoons after meals",
    precautions: ["Space 2 hours from other medications"],
    category: "Antacid",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["heartburn", "stomach pain", "acid reflux"],
    barcode: "",
  },
  {
    id: "50",
    name: "Digene",
    genericName: "Magnesium Hydroxide + Simethicone",
    brand: "Digene",
    strength: "200ml",
    form: "Syrup",
    manufacturer: "Abbott",
    description: "Relief from acidity and gas",
    uses: ["Acid reflux", "Gas", "Bloating"],
    sideEffects: ["Mild laxative effect"],
    dosage: "2 teaspoons after meals",
    precautions: ["Avoid prolonged use"],
    category: "Antacid",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["acid reflux", "bloating", "heartburn"],
    barcode: "",
  },
  {
    id: "51",
    name: "Levothyroxine",
    genericName: "Levothyroxine Sodium",
    brand: "Thyronorm",
    strength: "50mcg",
    form: "Tablet",
    manufacturer: "Abbott",
    description: "Thyroid hormone replacement",
    uses: ["Hypothyroidism"],
    sideEffects: ["Palpitations", "Weight loss", "Sweating (if dose is too high)"],
    dosage: "1 tablet daily on empty stomach",
    precautions: ["Take 30 mins before breakfast", "Regular TSH monitoring"],
    category: "Hormone",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["thyroid disorder", "fatigue"],
    barcode: "",
  },
  {
    id: "52",
    name: "Alprazolam",
    genericName: "Alprazolam",
    brand: "Alprax",
    strength: "0.25mg",
    form: "Tablet",
    manufacturer: "Torrent",
    description: "Benzodiazepine for anxiety",
    uses: ["Anxiety", "Panic disorder"],
    sideEffects: ["Drowsiness", "Dizziness", "Dependence risk"],
    dosage: "As prescribed (usually 0.25mg - 0.5mg up to 3 times daily)",
    precautions: ["High risk of addiction", "Do not mix with alcohol"],
    category: "Anxiolytic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["anxiety", "insomnia", "panic attack"],
    barcode: "",
  },
  {
    id: "53",
    name: "Chlorzoxazone",
    genericName: "Chlorzoxazone + Diclofenac",
    brand: "Flexon MR",
    strength: "500mg",
    form: "Tablet",
    manufacturer: "Macleods",
    description: "Muscle relaxant and pain reliever",
    uses: ["Muscle spasms", "Back pain", "Sprains"],
    sideEffects: ["Drowsiness", "Dizziness", "Stomach upset"],
    dosage: "1 tablet twice daily",
    precautions: ["Avoid driving", "Take with food"],
    category: "Muscle Relaxant",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["muscle pain", "back pain", "spasm"],
    barcode: "",
  },
  {
    id: "54",
    name: "Artemisinin Combo",
    genericName: "Artemether + Lumefantrine",
    brand: "Lumerax",
    strength: "80mg/480mg",
    form: "Tablet",
    manufacturer: "Ipca",
    description: "Antimalarial medication",
    uses: ["Malaria"],
    sideEffects: ["Headache", "Dizziness", "Nausea"],
    dosage: "As prescribed (usually 6 doses over 3 days)",
    precautions: ["Take with fatty food/milk", "Complete full course"],
    category: "Antimalarial",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["malaria", "fever", "chills"],
    barcode: "",
  },
  {
    id: "55",
    name: "Vitamin B Complex",
    genericName: "B-Complex + Vitamin C",
    brand: "Becosules",
    strength: "Capsule",
    form: "Capsule",
    manufacturer: "Pfizer",
    description: "Vitamin supplement",
    uses: ["Vitamin deficiency", "Mouth ulcers", "Fatigue"],
    sideEffects: ["Yellow urine"],
    dosage: "1 capsule daily",
    precautions: ["Safe for general use"],
    category: "Supplement",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["fatigue", "mouth ulcer", "weakness"],
    barcode: "",
  },
  {
    id: "56",
    name: "Folic Acid",
    genericName: "Folic Acid",
    brand: "Folvite",
    strength: "5mg",
    form: "Tablet",
    manufacturer: "Pfizer",
    description: "B-vitamin supplement",
    uses: ["Anemia", "Pregnancy supplement"],
    sideEffects: [],
    dosage: "1 tablet daily",
    precautions: ["Essential during early pregnancy"],
    category: "Supplement",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["anemia", "pregnancy"],
    barcode: "",
  },
  {
    id: "57",
    name: "Calcium + D3",
    genericName: "Calcium Carbonate + Vit D3",
    brand: "Shelcal 500",
    strength: "500mg",
    form: "Tablet",
    manufacturer: "Torrent",
    description: "Calcium and vitamin D supplement",
    uses: ["Bone health", "Calcium deficiency"],
    sideEffects: ["Constipation", "Gas"],
    dosage: "1 tablet daily after meal",
    precautions: ["Drink plenty of water", "Avoid taking with iron supplements"],
    category: "Supplement",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["joint pain", "bone health", "vitamin d deficiency"],
    barcode: "",
  },
  {
    id: "58",
    name: "Terbinafine Cream",
    genericName: "Terbinafine",
    brand: "Terbinaforce",
    strength: "1%",
    form: "Cream",
    manufacturer: "Mankind",
    description: "Antifungal cream",
    uses: ["Ringworm", "Athlete's foot", "Fungal infection"],
    sideEffects: ["Mild burning or stinging"],
    dosage: "Apply once or twice daily to affected area",
    precautions: ["Continue for 1-2 weeks after symptoms clear"],
    category: "Antifungal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["fungal infection", "itching", "ringworm"],
    barcode: "",
  },
  {
    id: "59",
    name: "Benzoyl Peroxide",
    genericName: "Benzoyl Peroxide",
    brand: "Benzac AC",
    strength: "2.5%",
    form: "Gel",
    manufacturer: "Galderma",
    description: "Topical acne treatment",
    uses: ["Acne", "Pimples"],
    sideEffects: ["Skin dryness", "Peeling", "Redness"],
    dosage: "Apply thin layer once daily",
    precautions: ["Use sunscreen", "May bleach hair/clothes"],
    category: "Dermatological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["acne", "pimples"],
    barcode: "",
  },
  {
    id: "60",
    name: "Diclofenac Gel",
    genericName: "Diclofenac Diethylamine",
    brand: "Volini",
    strength: "30g",
    form: "Gel",
    manufacturer: "Sun Pharma",
    description: "Pain relief gel",
    uses: ["Joint pain", "Muscle pain", "Sprains"],
    sideEffects: ["Mild skin irritation"],
    dosage: "Apply 3-4 times daily to affected area",
    precautions: ["Do not apply to open wounds"],
    category: "Analgesic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["joint pain", "muscle pain", "back pain"],
    barcode: "",
  },
  {
    id: "61",
    name: "Nitrofurantoin",
    genericName: "Nitrofurantoin",
    brand: "Niftran",
    strength: "100mg",
    form: "Capsule",
    manufacturer: "Sun Pharma",
    description: "Antibiotic for urinary tract infections",
    uses: ["UTI"],
    sideEffects: ["Nausea", "Brown urine", "Headache"],
    dosage: "100mg twice daily with food for 5-7 days",
    precautions: ["Take with food", "May color urine brown"],
    category: "Antibiotic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["uti", "painful urination"],
    barcode: "",
  },
  {
    id: "62",
    name: "Combiflam",
    genericName: "Ibuprofen + Paracetamol",
    brand: "Combiflam",
    strength: "400mg/325mg",
    form: "Tablet",
    manufacturer: "Sanofi",
    description: "Combination pain reliever and fever reducer",
    uses: ["Pain", "Fever", "Inflammation"],
    sideEffects: ["Stomach upset", "Nausea"],
    dosage: "1 tablet up to 3 times a day with food",
    precautions: ["Do not exceed recommended dose", "Take with food"],
    category: "NSAID",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["pain", "fever", "muscle pain", "headache"],
    barcode: "",
  },
  // -- NEWLY ADDED 40+ MEDICINES --
  {
    id: "63",
    name: "Allegra",
    genericName: "Fexofenadine",
    brand: "Allegra",
    strength: "120mg",
    form: "Tablet",
    manufacturer: "Sanofi",
    description: "Non-drowsy antihistamine for allergies",
    uses: ["Allergic rhinitis", "Urticaria", "Hay fever"],
    sideEffects: ["Headache", "Dizziness", "Nausea"],
    dosage: "120mg once daily",
    precautions: ["Avoid fruit juices like grapefruit or apple", "Caution in kidney disease"],
    category: "Antihistamine",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["allergy", "sneezing", "runny nose", "itching", "hay fever"],
    barcode: "",
  },
  {
    id: "64",
    name: "Zincovit",
    genericName: "Multivitamins with Zinc",
    brand: "Zincovit",
    strength: "N/A",
    form: "Tablet",
    manufacturer: "Apex",
    description: "Multivitamin and multimineral supplement",
    uses: ["Nutritional deficiency", "Immunity booster", "Fatigue"],
    sideEffects: ["Nausea", "Stomach upset"],
    dosage: "1 tablet daily after meal",
    precautions: ["Do not exceed recommended dose"],
    category: "Supplement",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["weakness", "fatigue", "nutritional deficiency", "immunity booster"],
    barcode: "",
  },
  {
    id: "65",
    name: "Shelcal 500",
    genericName: "Calcium + Vitamin D3",
    brand: "Shelcal",
    strength: "500mg/250IU",
    form: "Tablet",
    manufacturer: "Torrent",
    description: "Calcium and Vitamin D supplement",
    uses: ["Calcium deficiency", "Osteoporosis", "Bone health"],
    sideEffects: ["Constipation", "Stomach upset"],
    dosage: "1-2 tablets daily",
    precautions: ["Monitor calcium levels if on long-term therapy", "Drink plenty of water"],
    category: "Supplement",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["calcium deficiency", "bone health", "osteoporosis", "joint pain"],
    barcode: "",
  },
  {
    id: "66",
    name: "Azee 500",
    genericName: "Azithromycin",
    brand: "Azee",
    strength: "500mg",
    form: "Tablet",
    manufacturer: "Cipla",
    description: "Macrolide antibiotic",
    uses: ["Respiratory tract infections", "Skin infections", "Ear infections"],
    sideEffects: ["Nausea", "Vomiting", "Diarrhea"],
    dosage: "500mg once daily for 3-5 days",
    precautions: ["Complete the full course", "Avoid antacids containing aluminum/magnesium"],
    category: "Antibiotic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["throat infection", "cough", "bronchitis", "ear infection", "pneumonia"],
    barcode: "",
  },
  {
    id: "67",
    name: "Betadine Ointment",
    genericName: "Povidone Iodine",
    brand: "Betadine",
    strength: "5%",
    form: "Ointment",
    manufacturer: "Win-Medicare",
    description: "Topical antiseptic ointment",
    uses: ["Minor cuts", "Wounds", "Burns", "Infections"],
    sideEffects: ["Skin irritation", "Redness"],
    dosage: "Apply to affected area 1-3 times daily",
    precautions: ["For external use only", "Avoid large open wounds without medical advice"],
    category: "Antiseptic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["wound", "cut", "burn", "skin infection"],
    barcode: "",
  },
  {
    id: "68",
    name: "Volini Gel",
    genericName: "Diclofenac + Linseed Oil + Menthol",
    brand: "Volini",
    strength: "1%",
    form: "Gel",
    manufacturer: "Sun Pharma",
    description: "Pain relief gel for topical application",
    uses: ["Muscle pain", "Joint pain", "Sprains", "Backache"],
    sideEffects: ["Skin irritation at application site"],
    dosage: "Apply 3-4 times daily on affected area",
    precautions: ["Do not apply on broken skin", "Wash hands after application"],
    category: "Analgesic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["muscle pain", "joint pain", "back pain", "sprain"],
    barcode: "",
  },
  {
    id: "69",
    name: "Soframycin",
    genericName: "Framycetin Sulfate",
    brand: "Soframycin",
    strength: "1%",
    form: "Cream",
    manufacturer: "Sanofi",
    description: "Antibacterial skin cream",
    uses: ["Bacterial skin infections", "Cuts", "Burns", "Wounds"],
    sideEffects: ["Burning sensation", "Itching", "Redness"],
    dosage: "Apply 1-2 times daily",
    precautions: ["For external use only", "Avoid prolonged use on large areas"],
    category: "Antibiotic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["skin infection", "wound", "cut", "burn"],
    barcode: "",
  },
  {
    id: "70",
    name: "O2 Tablet",
    genericName: "Ofloxacin + Ornidazole",
    brand: "O2",
    strength: "200mg/500mg",
    form: "Tablet",
    manufacturer: "Medley",
    description: "Combination antibiotic for bacterial and parasitic infections",
    uses: ["Diarrhea", "Dysentery", "Dental infections", "Gynecological infections"],
    sideEffects: ["Nausea", "Metallic taste", "Headache"],
    dosage: "1 tablet twice daily",
    precautions: ["Complete course", "Avoid alcohol", "Take with food"],
    category: "Antibiotic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["diarrhea", "loose motion", "stomach infection", "dental infection"],
    barcode: "",
  },
  {
    id: "71",
    name: "Limcee",
    genericName: "Vitamin C",
    brand: "Limcee",
    strength: "500mg",
    form: "Chewable Tablet",
    manufacturer: "Abbott",
    description: "Vitamin C supplement for immunity",
    uses: ["Vitamin C deficiency", "Immunity booster", "Wound healing"],
    sideEffects: ["Stomach upset on empty stomach"],
    dosage: "1 tablet daily",
    precautions: ["Chew before swallowing", "Do not exceed dosage"],
    category: "Supplement",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["vitamin c deficiency", "immunity booster", "scurvy", "weakness"],
    barcode: "",
  },
  {
    id: "72",
    name: "Ecosprin 75",
    genericName: "Aspirin",
    brand: "Ecosprin",
    strength: "75mg",
    form: "Tablet",
    manufacturer: "USV",
    description: "Low-dose aspirin for heart protection",
    uses: ["Prevention of heart attack", "Prevention of stroke"],
    sideEffects: ["Stomach upset", "Increased bleeding risk"],
    dosage: "1 tablet daily",
    precautions: ["Take after food", "Monitor for bleeding", "Consult before surgery"],
    category: "Antiplatelet",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["heart disease", "stroke prevention", "blood thinner"],
    barcode: "",
  },
  {
    id: "73",
    name: "Dexorange",
    genericName: "Iron + Folic Acid + Vitamin B12",
    brand: "Dexorange",
    strength: "200ml",
    form: "Syrup",
    manufacturer: "Franco-Indian",
    description: "Hematinic syrup for anemia",
    uses: ["Iron deficiency anemia", "Nutritional deficiency", "Pregnancy anemia"],
    sideEffects: ["Constipation", "Black stools", "Nausea"],
    dosage: "1 tablespoon twice daily after meals",
    precautions: ["Take after meals", "Avoid taking with dairy/tea/coffee"],
    category: "Supplement",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["anemia", "iron deficiency", "weakness", "fatigue"],
    barcode: "",
  },
  {
    id: "74",
    name: "Thyrox 50",
    genericName: "Levothyroxine",
    brand: "Thyrox",
    strength: "50mcg",
    form: "Tablet",
    manufacturer: "Macleods",
    description: "Thyroid hormone replacement",
    uses: ["Hypothyroidism"],
    sideEffects: ["Palpitations", "Weight loss", "Tremors (if dose is high)"],
    dosage: "1 tablet daily empty stomach in the morning",
    precautions: ["Take 30-60 mins before breakfast", "Regular thyroid function tests"],
    category: "Hormone",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["hypothyroidism", "thyroid disorder"],
    barcode: "",
  },
  {
    id: "75",
    name: "Ativan 1mg",
    genericName: "Lorazepam",
    brand: "Ativan",
    strength: "1mg",
    form: "Tablet",
    manufacturer: "Pfizer",
    description: "Benzodiazepine for anxiety",
    uses: ["Anxiety disorders", "Insomnia", "Status epilepticus"],
    sideEffects: ["Drowsiness", "Dizziness", "Weakness"],
    dosage: "As prescribed",
    precautions: ["Risk of dependence", "Do not stop abruptly", "Avoid alcohol"],
    category: "Anxiolytic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["anxiety", "insomnia", "sleeplessness", "panic attack"],
    barcode: "",
  },
  {
    id: "76",
    name: "Vicks VapoRub",
    genericName: "Menthol + Camphor + Eucalyptus Oil",
    brand: "Vicks",
    strength: "50g",
    form: "Ointment",
    manufacturer: "P&G",
    description: "Topical cough suppressant and analgesic",
    uses: ["Cold", "Cough", "Nasal congestion", "Muscle ache"],
    sideEffects: ["Skin irritation (rare)"],
    dosage: "Apply to chest, throat, or back",
    precautions: ["External use only", "Not for children under 2 years"],
    category: "Decongestant",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["cold", "cough", "nasal congestion", "blocked nose", "muscle ache"],
    barcode: "",
  },
  {
    id: "77",
    name: "Betnesol",
    genericName: "Betamethasone",
    brand: "Betnesol",
    strength: "0.5mg",
    form: "Tablet",
    manufacturer: "GSK",
    description: "Corticosteroid for inflammation and allergies",
    uses: ["Severe allergies", "Asthma", "Inflammatory conditions", "Skin disorders"],
    sideEffects: ["Weight gain", "Fluid retention", "Increased appetite"],
    dosage: "As prescribed by doctor",
    precautions: ["Do not stop suddenly", "Take with food", "Monitor blood sugar"],
    category: "Corticosteroid",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["allergy", "asthma", "inflammation", "skin rash"],
    barcode: "",
  },
  {
    id: "78",
    name: "Deriphyllin",
    genericName: "Etofylline + Theophylline",
    brand: "Deriphyllin",
    strength: "231mg/69mg",
    form: "Tablet",
    manufacturer: "Zydus",
    description: "Bronchodilator for respiratory issues",
    uses: ["Asthma", "COPD", "Bronchitis"],
    sideEffects: ["Nausea", "Headache", "Restlessness", "Palpitations"],
    dosage: "As prescribed",
    precautions: ["Monitor heart rate", "Take with food to avoid gastric irritation"],
    category: "Bronchodilator",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["asthma", "copd", "bronchitis", "shortness of breath", "wheezing"],
    barcode: "",
  },
  {
    id: "79",
    name: "Avil 25",
    genericName: "Pheniramine Maleate",
    brand: "Avil",
    strength: "25mg",
    form: "Tablet",
    manufacturer: "Sanofi",
    description: "First-generation antihistamine",
    uses: ["Allergies", "Hay fever", "Itching", "Motion sickness"],
    sideEffects: ["Drowsiness", "Dry mouth", "Dizziness"],
    dosage: "1 tablet 1-3 times daily",
    precautions: ["Causes extreme drowsiness", "Do not drive", "Avoid alcohol"],
    category: "Antihistamine",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["allergy", "itching", "hay fever", "motion sickness"],
    barcode: "",
  },
  {
    id: "80",
    name: "Ascoril LS",
    genericName: "Levosalbutamol + Ambroxol + Guaiphenesin",
    brand: "Ascoril",
    strength: "100ml",
    form: "Syrup",
    manufacturer: "Glenmark",
    description: "Expectorant and bronchodilator for wet cough",
    uses: ["Wet cough", "Bronchitis", "Asthma with mucus"],
    sideEffects: ["Tremors", "Palpitations", "Stomach upset"],
    dosage: "5-10ml three times daily",
    precautions: ["Monitor in cardiac patients", "Shake well before use"],
    category: "Expectorant",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["wet cough", "bronchitis", "mucus", "chest congestion"],
    barcode: "",
  },
  {
    id: "81",
    name: "Cyclopam",
    genericName: "Dicyclomine + Paracetamol",
    brand: "Cyclopam",
    strength: "20mg/500mg",
    form: "Tablet",
    manufacturer: "Indoco",
    description: "Antispasmodic and analgesic",
    uses: ["Abdominal cramps", "Stomach pain", "Menstrual cramps"],
    sideEffects: ["Dry mouth", "Dizziness", "Blurred vision"],
    dosage: "1 tablet as needed, max 3 times daily",
    precautions: ["Caution in glaucoma", "May cause drowsiness"],
    category: "Antispasmodic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["stomach pain", "abdominal cramp", "menstrual cramp", "colic"],
    barcode: "",
  },
  {
    id: "82",
    name: "Omez",
    genericName: "Omeprazole",
    brand: "Omez",
    strength: "20mg",
    form: "Capsule",
    manufacturer: "Dr. Reddy's",
    description: "Proton pump inhibitor for acidity",
    uses: ["Acidity", "Heartburn", "Stomach ulcers", "GERD"],
    sideEffects: ["Headache", "Nausea", "Diarrhea"],
    dosage: "20mg once daily before breakfast",
    precautions: ["Take on empty stomach", "Long-term use may reduce B12"],
    category: "PPI",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["acidity", "heartburn", "ulcer", "gerd", "stomach pain"],
    barcode: "",
  },
  {
    id: "83",
    name: "Digene",
    genericName: "Magnesium Hydroxide + Aluminum Hydroxide + Simethicone",
    brand: "Digene",
    strength: "200ml",
    form: "Gel/Syrup",
    manufacturer: "Abbott",
    description: "Antacid and antiflatulent gel",
    uses: ["Acidity", "Heartburn", "Gas", "Indigestion"],
    sideEffects: ["Constipation", "Diarrhea"],
    dosage: "1-2 teaspoonfuls after meals",
    precautions: ["Take 2 hours apart from other medications"],
    category: "Antacid",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["acidity", "gas", "heartburn", "indigestion", "bloating"],
    barcode: "",
  },
  {
    id: "84",
    name: "Gelusil MPS",
    genericName: "Aluminium Hydroxide + Magnesium Hydroxide + Dimethicone",
    brand: "Gelusil",
    strength: "200ml",
    form: "Liquid",
    manufacturer: "Pfizer",
    description: "Antacid liquid for acidity and gas",
    uses: ["Heartburn", "Acidity", "Stomach upset"],
    sideEffects: ["Constipation", "Diarrhea"],
    dosage: "1-2 teaspoons 30-60 mins after meals",
    precautions: ["Shake well before use", "Space out from other medicines"],
    category: "Antacid",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["acidity", "heartburn", "gas", "indigestion"],
    barcode: "",
  },
  {
    id: "85",
    name: "Emeset 4",
    genericName: "Ondansetron",
    brand: "Emeset",
    strength: "4mg",
    form: "Tablet",
    manufacturer: "Cipla",
    description: "Antiemetic to prevent nausea and vomiting",
    uses: ["Nausea", "Vomiting", "Chemotherapy-induced nausea"],
    sideEffects: ["Headache", "Constipation", "Fatigue"],
    dosage: "1 tablet as needed",
    precautions: ["Dissolve orally if using MD tablets", "Caution in QT prolongation"],
    category: "Antiemetic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["nausea", "vomiting", "motion sickness"],
    barcode: "",
  },
  {
    id: "86",
    name: "Meftal-Spas",
    genericName: "Mefenamic Acid + Dicyclomine",
    brand: "Meftal",
    strength: "250mg/10mg",
    form: "Tablet",
    manufacturer: "Blue Cross",
    description: "Antispasmodic and analgesic combination",
    uses: ["Menstrual cramps", "Stomach pain", "Colic pain"],
    sideEffects: ["Nausea", "Dry mouth", "Dizziness", "Stomach upset"],
    dosage: "1 tablet up to 3 times a day",
    precautions: ["Take with food", "Avoid in severe liver/kidney disease"],
    category: "Antispasmodic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["menstrual cramp", "stomach pain", "abdominal pain", "period pain"],
    barcode: "",
  },
  {
    id: "87",
    name: "Ciplox",
    genericName: "Ciprofloxacin",
    brand: "Ciplox",
    strength: "500mg",
    form: "Tablet",
    manufacturer: "Cipla",
    description: "Fluoroquinolone antibiotic",
    uses: ["Bacterial infections", "UTI", "Respiratory infections"],
    sideEffects: ["Nausea", "Diarrhea", "Dizziness", "Joint pain"],
    dosage: "500mg twice daily",
    precautions: ["Avoid dairy products simultaneously", "Drink plenty of fluids"],
    category: "Antibiotic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["uti", "urinary tract infection", "respiratory infection", "typhoid"],
    barcode: "",
  },
  {
    id: "88",
    name: "Telma 40",
    genericName: "Telmisartan",
    brand: "Telma",
    strength: "40mg",
    form: "Tablet",
    manufacturer: "Glenmark",
    description: "ARB for hypertension",
    uses: ["High blood pressure", "Heart failure", "Cardiovascular risk reduction"],
    sideEffects: ["Dizziness", "Back pain", "Sinus infection"],
    dosage: "40mg once daily",
    precautions: ["Monitor blood pressure", "Check kidney function", "Avoid in pregnancy"],
    category: "Antihypertensive",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["hypertension", "high blood pressure", "heart failure"],
    barcode: "",
  },
  {
    id: "89",
    name: "Concor 5",
    genericName: "Bisoprolol",
    brand: "Concor",
    strength: "5mg",
    form: "Tablet",
    manufacturer: "Merck",
    description: "Beta-blocker for heart conditions",
    uses: ["Hypertension", "Angina", "Heart failure"],
    sideEffects: ["Fatigue", "Slow heartbeat", "Dizziness"],
    dosage: "5mg once daily",
    precautions: ["Do not stop suddenly", "Monitor heart rate", "Caution in asthma"],
    category: "Beta Blocker",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["hypertension", "high blood pressure", "angina", "heart failure"],
    barcode: "",
  },
  {
    id: "90",
    name: "Calpol 250 Syrup",
    genericName: "Paracetamol",
    brand: "Calpol",
    strength: "250mg/5ml",
    form: "Syrup",
    manufacturer: "GSK",
    description: "Analgesic and antipyretic syrup for children",
    uses: ["Fever in children", "Mild pain", "Post-vaccination fever"],
    sideEffects: ["Nausea", "Rash"],
    dosage: "As per child's weight (consult doctor)",
    precautions: ["Do not exceed recommended dose", "Use measuring cup"],
    category: "Analgesic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["fever", "pain", "child fever"],
    barcode: "",
  },
  {
    id: "91",
    name: "Sinarest",
    genericName: "Paracetamol + Phenylephrine + Chlorpheniramine",
    brand: "Sinarest",
    strength: "500mg/10mg/2mg",
    form: "Tablet",
    manufacturer: "Centaur",
    description: "Cold and flu medication",
    uses: ["Common cold", "Fever", "Nasal congestion", "Allergy symptoms"],
    sideEffects: ["Drowsiness", "Dry mouth", "Nausea", "Dizziness"],
    dosage: "1 tablet 2-3 times daily",
    precautions: ["May cause drowsiness", "Avoid alcohol", "Caution in high BP"],
    category: "Cold/Cough",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["cold", "flu", "fever", "nasal congestion", "runny nose"],
    barcode: "",
  },
  {
    id: "92",
    name: "Dytor 10",
    genericName: "Torsemide",
    brand: "Dytor",
    strength: "10mg",
    form: "Tablet",
    manufacturer: "Cipla",
    description: "Loop diuretic or water pill",
    uses: ["Edema", "Heart failure", "Hypertension", "Kidney disease"],
    sideEffects: ["Frequent urination", "Dehydration", "Electrolyte imbalance", "Dizziness"],
    dosage: "10mg once daily in the morning",
    precautions: ["Take in morning to avoid night urination", "Monitor potassium levels"],
    category: "Diuretic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["edema", "swelling", "heart failure", "hypertension"],
    barcode: "",
  },
  {
    id: "93",
    name: "Evion 400",
    genericName: "Vitamin E",
    brand: "Evion",
    strength: "400mg",
    form: "Capsule",
    manufacturer: "Merck",
    description: "Vitamin E supplement for hair and skin",
    uses: ["Vitamin E deficiency", "Skin health", "Hair health", "Antioxidant"],
    sideEffects: ["Nausea", "Fatigue", "Headache (at high doses)"],
    dosage: "1 capsule daily",
    precautions: ["Do not exceed dosage", "Can interact with blood thinners"],
    category: "Supplement",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["vitamin e deficiency", "skin health", "hair fall"],
    barcode: "",
  },
  {
    id: "94",
    name: "Taxim-O 200",
    genericName: "Cefixime",
    brand: "Taxim-O",
    strength: "200mg",
    form: "Tablet",
    manufacturer: "Alkem",
    description: "Cephalosporin antibiotic",
    uses: ["Typhoid", "UTI", "Respiratory infections", "Ear infections"],
    sideEffects: ["Diarrhea", "Nausea", "Stomach pain"],
    dosage: "200mg twice daily",
    precautions: ["Complete course", "Caution in kidney disease"],
    category: "Antibiotic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["typhoid", "uti", "respiratory infection", "ear infection"],
    barcode: "",
  },
  {
    id: "95",
    name: "Zifi 200",
    genericName: "Cefixime",
    brand: "Zifi",
    strength: "200mg",
    form: "Tablet",
    manufacturer: "FDC",
    description: "Antibiotic for bacterial infections",
    uses: ["Throat infections", "Ear infections", "UTI", "Bronchitis"],
    sideEffects: ["Diarrhea", "Nausea", "Vomiting"],
    dosage: "200mg twice daily",
    precautions: ["Take with food", "Complete entire course"],
    category: "Antibiotic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["throat infection", "ear infection", "uti", "bronchitis"],
    barcode: "",
  },
  {
    id: "96",
    name: "Novamox 500",
    genericName: "Amoxicillin",
    brand: "Novamox",
    strength: "500mg",
    form: "Capsule",
    manufacturer: "Cipla",
    description: "Penicillin antibiotic",
    uses: ["Bacterial infections", "Dental infections", "Respiratory infections"],
    sideEffects: ["Nausea", "Vomiting", "Diarrhea", "Rash"],
    dosage: "500mg three times daily",
    precautions: ["Check for penicillin allergy", "Complete the course"],
    category: "Antibiotic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["dental infection", "respiratory infection", "skin infection", "fever infection"],
    barcode: "",
  },
  {
    id: "97",
    name: "Nise",
    genericName: "Nimesulide",
    brand: "Nise",
    strength: "100mg",
    form: "Tablet",
    manufacturer: "Dr. Reddy's",
    description: "NSAID for pain and inflammation",
    uses: ["Acute pain", "Osteoarthritis", "Fever"],
    sideEffects: ["Nausea", "Vomiting", "Liver issues (on prolonged use)"],
    dosage: "100mg twice daily",
    precautions: ["Avoid in children", "Monitor liver enzymes", "Short term use only"],
    category: "NSAID",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["acute pain", "osteoarthritis", "fever", "joint pain"],
    barcode: "",
  },
  {
    id: "98",
    name: "Candid-B Cream",
    genericName: "Clotrimazole + Beclometasone",
    brand: "Candid-B",
    strength: "1%",
    form: "Cream",
    manufacturer: "Glenmark",
    description: "Antifungal and steroid cream",
    uses: ["Fungal infections with inflammation", "Ringworm", "Jock itch"],
    sideEffects: ["Skin thinning (on prolonged use)", "Burning sensation", "Redness"],
    dosage: "Apply twice daily to affected area",
    precautions: ["For external use only", "Avoid long term use on face"],
    category: "Antifungal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["fungal infection", "ringworm", "jock itch", "skin inflammation"],
    barcode: "",
  },
  {
    id: "99",
    name: "Betadine Gargle",
    genericName: "Povidone Iodine",
    brand: "Betadine",
    strength: "2%",
    form: "Liquid",
    manufacturer: "Win-Medicare",
    description: "Antiseptic gargle for sore throat",
    uses: ["Sore throat", "Oral hygiene", "Tonsillitis"],
    sideEffects: ["Local irritation", "Tooth discoloration (temporary)"],
    dosage: "Dilute with water and gargle 2-4 times daily",
    precautions: ["Do not swallow", "Avoid in thyroid issues"],
    category: "Antiseptic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["sore throat", "tonsillitis", "oral infection", "throat pain"],
    barcode: "",
  },
  {
    id: "100",
    name: "Neurobion Forte",
    genericName: "Vitamin B Complex with B12",
    brand: "Neurobion",
    strength: "N/A",
    form: "Tablet",
    manufacturer: "Procter & Gamble",
    description: "B-complex vitamin supplement",
    uses: ["Vitamin B deficiency", "Nerve health", "Fatigue", "Mouth ulcers"],
    sideEffects: ["Mild stomach upset", "Yellow urine"],
    dosage: "1 tablet daily",
    precautions: ["Take with or after food"],
    category: "Supplement",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["nerve pain", "vitamin b deficiency", "fatigue", "mouth ulcer", "weakness"],
    barcode: "",
  },
  {
    id: "101",
    name: "Thyronorm 50",
    genericName: "Levothyroxine",
    brand: "Thyronorm",
    strength: "50mcg",
    form: "Tablet",
    manufacturer: "Abbott",
    description: "Thyroid hormone replacement",
    uses: ["Hypothyroidism", "Goiter"],
    sideEffects: ["Palpitations", "Weight loss", "Sweating"],
    dosage: "1 tablet daily empty stomach in the morning",
    precautions: ["Take 30-60 mins before breakfast", "Regular blood tests needed"],
    category: "Hormone",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["hypothyroidism", "thyroid disorder"],
    barcode: "",
  },
  {
    id: "102",
    name: "Crocin Advance",
    genericName: "Paracetamol",
    brand: "Crocin",
    strength: "500mg",
    form: "Tablet",
    manufacturer: "GSK",
    description: "Fast release paracetamol for pain and fever",
    uses: ["Fever", "Headache", "Body ache"],
    sideEffects: ["Nausea", "Allergic reaction"],
    dosage: "1-2 tablets every 4-6 hours",
    precautions: ["Avoid alcohol", "Do not exceed max dose"],
    category: "Analgesic",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: ["fever", "headache", "body ache", "pain"],
    barcode: "",
  },
  {
  "id": "250",
  "name": "Mox",
  "genericName": "Amoxicillin",
  "brand": "Mox",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Mankind",
  "description": "Amoxicillin medication for antibiotics conditions.",
  "uses": [
    "Primary use for Amoxicillin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Antibiotics",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "antibiotics",
    "amoxicillin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "251",
  "name": "Azee",
  "genericName": "Azithromycin",
  "brand": "Azee",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Micro Labs",
  "description": "Azithromycin medication for antibiotics conditions.",
  "uses": [
    "Primary use for Azithromycin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Antibiotics",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "antibiotics",
    "azithromycin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "252",
  "name": "Ciplox",
  "genericName": "Ciprofloxacin",
  "brand": "Ciplox",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Alkem",
  "description": "Ciprofloxacin medication for antibiotics conditions.",
  "uses": [
    "Primary use for Ciprofloxacin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Antibiotics",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "antibiotics",
    "ciprofloxacin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "253",
  "name": "Doxt",
  "genericName": "Doxycycline",
  "brand": "Doxt",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Ipca",
  "description": "Doxycycline medication for antibiotics conditions.",
  "uses": [
    "Primary use for Doxycycline",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Antibiotics",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "antibiotics",
    "doxycycline",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "254",
  "name": "Levoflox",
  "genericName": "Levofloxacin",
  "brand": "Levoflox",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Zydus",
  "description": "Levofloxacin medication for antibiotics conditions.",
  "uses": [
    "Primary use for Levofloxacin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Antibiotics",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "antibiotics",
    "levofloxacin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "255",
  "name": "Taxim-O",
  "genericName": "Cefixime",
  "brand": "Taxim-O",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Alkem",
  "description": "Cefixime medication for antibiotics conditions.",
  "uses": [
    "Primary use for Cefixime",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Antibiotics",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "antibiotics",
    "cefixime",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "256",
  "name": "Sporidex",
  "genericName": "Cephalexin",
  "brand": "Sporidex",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Glenmark",
  "description": "Cephalexin medication for antibiotics conditions.",
  "uses": [
    "Primary use for Cephalexin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Antibiotics",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "antibiotics",
    "cephalexin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "257",
  "name": "Flagyl",
  "genericName": "Metronidazole",
  "brand": "Flagyl",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Alkem",
  "description": "Metronidazole medication for antibiotics conditions.",
  "uses": [
    "Primary use for Metronidazole",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Antibiotics",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "antibiotics",
    "metronidazole",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "258",
  "name": "Dalacin",
  "genericName": "Clindamycin",
  "brand": "Dalacin",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Macleods",
  "description": "Clindamycin medication for antibiotics conditions.",
  "uses": [
    "Primary use for Clindamycin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Antibiotics",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "antibiotics",
    "clindamycin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "259",
  "name": "Norflox",
  "genericName": "Norfloxacin",
  "brand": "Norflox",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Zydus",
  "description": "Norfloxacin medication for antibiotics conditions.",
  "uses": [
    "Primary use for Norfloxacin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Antibiotics",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "antibiotics",
    "norfloxacin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "260",
  "name": "Oflox",
  "genericName": "Ofloxacin",
  "brand": "Oflox",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Alkem",
  "description": "Ofloxacin medication for antibiotics conditions.",
  "uses": [
    "Primary use for Ofloxacin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Antibiotics",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "antibiotics",
    "ofloxacin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "261",
  "name": "Furadantin",
  "genericName": "Nitrofurantoin",
  "brand": "Furadantin",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Lupin",
  "description": "Nitrofurantoin medication for antibiotics conditions.",
  "uses": [
    "Primary use for Nitrofurantoin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Antibiotics",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "antibiotics",
    "nitrofurantoin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "262",
  "name": "Septran",
  "genericName": "Trimethoprim",
  "brand": "Septran",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Macleods",
  "description": "Trimethoprim medication for antibiotics conditions.",
  "uses": [
    "Primary use for Trimethoprim",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Antibiotics",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "antibiotics",
    "trimethoprim",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "263",
  "name": "Augmentin",
  "genericName": "Co-Amoxiclav",
  "brand": "Augmentin",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Macleods",
  "description": "Co-Amoxiclav medication for antibiotics conditions.",
  "uses": [
    "Primary use for Co-Amoxiclav",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Antibiotics",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "antibiotics",
    "co-amoxiclav",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "264",
  "name": "Cepodem",
  "genericName": "Cefpodoxime",
  "brand": "Cepodem",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Glenmark",
  "description": "Cefpodoxime medication for antibiotics conditions.",
  "uses": [
    "Primary use for Cefpodoxime",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Antibiotics",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "antibiotics",
    "cefpodoxime",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "265",
  "name": "Lizolid",
  "genericName": "Linezolid",
  "brand": "Lizolid",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Ipca",
  "description": "Linezolid medication for antibiotics conditions.",
  "uses": [
    "Primary use for Linezolid",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Antibiotics",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "antibiotics",
    "linezolid",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "266",
  "name": "Meromac",
  "genericName": "Meropenem",
  "brand": "Meromac",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Cadila",
  "description": "Meropenem medication for antibiotics conditions.",
  "uses": [
    "Primary use for Meropenem",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Antibiotics",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "antibiotics",
    "meropenem",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "267",
  "name": "Rifagut",
  "genericName": "Rifaximin",
  "brand": "Rifagut",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Torrent",
  "description": "Rifaximin medication for antibiotics conditions.",
  "uses": [
    "Primary use for Rifaximin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Antibiotics",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "antibiotics",
    "rifaximin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "268",
  "name": "Claribid",
  "genericName": "Clarithromycin",
  "brand": "Claribid",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Cadila",
  "description": "Clarithromycin medication for antibiotics conditions.",
  "uses": [
    "Primary use for Clarithromycin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Antibiotics",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "antibiotics",
    "clarithromycin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "269",
  "name": "Althrocin",
  "genericName": "Erythromycin",
  "brand": "Althrocin",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Dr. Reddy's",
  "description": "Erythromycin medication for antibiotics conditions.",
  "uses": [
    "Primary use for Erythromycin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Antibiotics",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "antibiotics",
    "erythromycin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "270",
  "name": "Losacar",
  "genericName": "Losartan",
  "brand": "Losacar",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Zydus",
  "description": "Losartan medication for cardiovascular conditions.",
  "uses": [
    "Primary use for Losartan",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Cardiovascular",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "cardiovascular",
    "losartan",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "271",
  "name": "Telma",
  "genericName": "Telmisartan",
  "brand": "Telma",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Cipla",
  "description": "Telmisartan medication for cardiovascular conditions.",
  "uses": [
    "Primary use for Telmisartan",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Cardiovascular",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "cardiovascular",
    "telmisartan",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "272",
  "name": "Cardace",
  "genericName": "Ramipril",
  "brand": "Cardace",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Intas",
  "description": "Ramipril medication for cardiovascular conditions.",
  "uses": [
    "Primary use for Ramipril",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Cardiovascular",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "cardiovascular",
    "ramipril",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "273",
  "name": "Clopitab",
  "genericName": "Clopidogrel",
  "brand": "Clopitab",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Intas",
  "description": "Clopidogrel medication for cardiovascular conditions.",
  "uses": [
    "Primary use for Clopidogrel",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Cardiovascular",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "cardiovascular",
    "clopidogrel",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "274",
  "name": "Rozavel",
  "genericName": "Rosuvastatin",
  "brand": "Rozavel",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Glenmark",
  "description": "Rosuvastatin medication for cardiovascular conditions.",
  "uses": [
    "Primary use for Rosuvastatin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Cardiovascular",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "cardiovascular",
    "rosuvastatin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "275",
  "name": "Lipitor",
  "genericName": "Atorvastatin",
  "brand": "Lipitor",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Cipla",
  "description": "Atorvastatin medication for cardiovascular conditions.",
  "uses": [
    "Primary use for Atorvastatin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Cardiovascular",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "cardiovascular",
    "atorvastatin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "276",
  "name": "Betaloc",
  "genericName": "Metoprolol",
  "brand": "Betaloc",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Micro Labs",
  "description": "Metoprolol medication for cardiovascular conditions.",
  "uses": [
    "Primary use for Metoprolol",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Cardiovascular",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "cardiovascular",
    "metoprolol",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "277",
  "name": "Dilzem",
  "genericName": "Diltiazem",
  "brand": "Dilzem",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Ipca",
  "description": "Diltiazem medication for cardiovascular conditions.",
  "uses": [
    "Primary use for Diltiazem",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Cardiovascular",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "cardiovascular",
    "diltiazem",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "278",
  "name": "Valent",
  "genericName": "Valsartan",
  "brand": "Valent",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Ipca",
  "description": "Valsartan medication for cardiovascular conditions.",
  "uses": [
    "Primary use for Valsartan",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Cardiovascular",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "cardiovascular",
    "valsartan",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "279",
  "name": "Nebicard",
  "genericName": "Nebivolol",
  "brand": "Nebicard",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Cipla",
  "description": "Nebivolol medication for cardiovascular conditions.",
  "uses": [
    "Primary use for Nebivolol",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Cardiovascular",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "cardiovascular",
    "nebivolol",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "280",
  "name": "Olmat",
  "genericName": "Olmesartan",
  "brand": "Olmat",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Mankind",
  "description": "Olmesartan medication for cardiovascular conditions.",
  "uses": [
    "Primary use for Olmesartan",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Cardiovascular",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "cardiovascular",
    "olmesartan",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "281",
  "name": "Lanoxin",
  "genericName": "Digoxin",
  "brand": "Lanoxin",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Macleods",
  "description": "Digoxin medication for cardiovascular conditions.",
  "uses": [
    "Primary use for Digoxin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Cardiovascular",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "cardiovascular",
    "digoxin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "282",
  "name": "Warf",
  "genericName": "Warfarin",
  "brand": "Warf",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Micro Labs",
  "description": "Warfarin medication for cardiovascular conditions.",
  "uses": [
    "Primary use for Warfarin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Cardiovascular",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "cardiovascular",
    "warfarin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "283",
  "name": "Ecosprin",
  "genericName": "Aspirin",
  "brand": "Ecosprin",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Mankind",
  "description": "Aspirin medication for cardiovascular conditions.",
  "uses": [
    "Primary use for Aspirin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Cardiovascular",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "cardiovascular",
    "aspirin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "284",
  "name": "Imdur",
  "genericName": "Isosorbide",
  "brand": "Imdur",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Lupin",
  "description": "Isosorbide medication for cardiovascular conditions.",
  "uses": [
    "Primary use for Isosorbide",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Cardiovascular",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "cardiovascular",
    "isosorbide",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "285",
  "name": "Glynase",
  "genericName": "Glipizide",
  "brand": "Glynase",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Macleods",
  "description": "Glipizide medication for diabetes conditions.",
  "uses": [
    "Primary use for Glipizide",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Diabetes",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "diabetes",
    "glipizide",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "286",
  "name": "Januvia",
  "genericName": "Sitagliptin",
  "brand": "Januvia",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Dr. Reddy's",
  "description": "Sitagliptin medication for diabetes conditions.",
  "uses": [
    "Primary use for Sitagliptin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Diabetes",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "diabetes",
    "sitagliptin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "287",
  "name": "Galvus",
  "genericName": "Vildagliptin",
  "brand": "Galvus",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Ipca",
  "description": "Vildagliptin medication for diabetes conditions.",
  "uses": [
    "Primary use for Vildagliptin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Diabetes",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "diabetes",
    "vildagliptin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "288",
  "name": "Jardiance",
  "genericName": "Empagliflozin",
  "brand": "Jardiance",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Zydus",
  "description": "Empagliflozin medication for diabetes conditions.",
  "uses": [
    "Primary use for Empagliflozin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Diabetes",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "diabetes",
    "empagliflozin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "289",
  "name": "Pioz",
  "genericName": "Pioglitazone",
  "brand": "Pioz",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Cadila",
  "description": "Pioglitazone medication for diabetes conditions.",
  "uses": [
    "Primary use for Pioglitazone",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Diabetes",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "diabetes",
    "pioglitazone",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "290",
  "name": "Glizid",
  "genericName": "Gliclazide",
  "brand": "Glizid",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Cadila",
  "description": "Gliclazide medication for diabetes conditions.",
  "uses": [
    "Primary use for Gliclazide",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Diabetes",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "diabetes",
    "gliclazide",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "291",
  "name": "Forxiga",
  "genericName": "Dapagliflozin",
  "brand": "Forxiga",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Torrent",
  "description": "Dapagliflozin medication for diabetes conditions.",
  "uses": [
    "Primary use for Dapagliflozin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Diabetes",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "diabetes",
    "dapagliflozin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "292",
  "name": "Trajenta",
  "genericName": "Linagliptin",
  "brand": "Trajenta",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Intas",
  "description": "Linagliptin medication for diabetes conditions.",
  "uses": [
    "Primary use for Linagliptin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Diabetes",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "diabetes",
    "linagliptin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "293",
  "name": "Invokana",
  "genericName": "Canagliflozin",
  "brand": "Invokana",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Ipca",
  "description": "Canagliflozin medication for diabetes conditions.",
  "uses": [
    "Primary use for Canagliflozin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Diabetes",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "diabetes",
    "canagliflozin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "294",
  "name": "Tenali",
  "genericName": "Teneligliptin",
  "brand": "Tenali",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Sun Pharma",
  "description": "Teneligliptin medication for diabetes conditions.",
  "uses": [
    "Primary use for Teneligliptin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Diabetes",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "diabetes",
    "teneligliptin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "295",
  "name": "Glucobay",
  "genericName": "Acarbose",
  "brand": "Glucobay",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Ipca",
  "description": "Acarbose medication for diabetes conditions.",
  "uses": [
    "Primary use for Acarbose",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Diabetes",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "diabetes",
    "acarbose",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "296",
  "name": "Volix",
  "genericName": "Voglibose",
  "brand": "Volix",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Cadila",
  "description": "Voglibose medication for diabetes conditions.",
  "uses": [
    "Primary use for Voglibose",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Diabetes",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "diabetes",
    "voglibose",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "297",
  "name": "Pan",
  "genericName": "Pantoprazole",
  "brand": "Pan",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Dr. Reddy's",
  "description": "Pantoprazole medication for gastrointestinal conditions.",
  "uses": [
    "Primary use for Pantoprazole",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Gastrointestinal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "gastrointestinal",
    "pantoprazole",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "298",
  "name": "Razo",
  "genericName": "Rabeprazole",
  "brand": "Razo",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Ipca",
  "description": "Rabeprazole medication for gastrointestinal conditions.",
  "uses": [
    "Primary use for Rabeprazole",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Gastrointestinal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "gastrointestinal",
    "rabeprazole",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "299",
  "name": "Domstal",
  "genericName": "Domperidone",
  "brand": "Domstal",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Ipca",
  "description": "Domperidone medication for gastrointestinal conditions.",
  "uses": [
    "Primary use for Domperidone",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Gastrointestinal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "gastrointestinal",
    "domperidone",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "300",
  "name": "Emeset",
  "genericName": "Ondansetron",
  "brand": "Emeset",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Dr. Reddy's",
  "description": "Ondansetron medication for gastrointestinal conditions.",
  "uses": [
    "Primary use for Ondansetron",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Gastrointestinal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "gastrointestinal",
    "ondansetron",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "301",
  "name": "Zinetac",
  "genericName": "Ranitidine",
  "brand": "Zinetac",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Mankind",
  "description": "Ranitidine medication for gastrointestinal conditions.",
  "uses": [
    "Primary use for Ranitidine",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Gastrointestinal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "gastrointestinal",
    "ranitidine",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "302",
  "name": "Sucrafil",
  "genericName": "Sucralfate",
  "brand": "Sucrafil",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Dr. Reddy's",
  "description": "Sucralfate medication for gastrointestinal conditions.",
  "uses": [
    "Primary use for Sucralfate",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Gastrointestinal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "gastrointestinal",
    "sucralfate",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "303",
  "name": "Duphalac",
  "genericName": "Lactulose",
  "brand": "Duphalac",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Macleods",
  "description": "Lactulose medication for gastrointestinal conditions.",
  "uses": [
    "Primary use for Lactulose",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Gastrointestinal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "gastrointestinal",
    "lactulose",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "304",
  "name": "Imodium",
  "genericName": "Loperamide",
  "brand": "Imodium",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Intas",
  "description": "Loperamide medication for gastrointestinal conditions.",
  "uses": [
    "Primary use for Loperamide",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Gastrointestinal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "gastrointestinal",
    "loperamide",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "305",
  "name": "Perinorm",
  "genericName": "Metoclopramide",
  "brand": "Perinorm",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Dr. Reddy's",
  "description": "Metoclopramide medication for gastrointestinal conditions.",
  "uses": [
    "Primary use for Metoclopramide",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Gastrointestinal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "gastrointestinal",
    "metoclopramide",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "306",
  "name": "Neksium",
  "genericName": "Esomeprazole",
  "brand": "Neksium",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Glenmark",
  "description": "Esomeprazole medication for gastrointestinal conditions.",
  "uses": [
    "Primary use for Esomeprazole",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Gastrointestinal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "gastrointestinal",
    "esomeprazole",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "307",
  "name": "Drotin",
  "genericName": "Drotaverine",
  "brand": "Drotin",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Zydus",
  "description": "Drotaverine medication for gastrointestinal conditions.",
  "uses": [
    "Primary use for Drotaverine",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Gastrointestinal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "gastrointestinal",
    "drotaverine",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "308",
  "name": "Colospa",
  "genericName": "Mebeverine",
  "brand": "Colospa",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Lupin",
  "description": "Mebeverine medication for gastrointestinal conditions.",
  "uses": [
    "Primary use for Mebeverine",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Gastrointestinal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "gastrointestinal",
    "mebeverine",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "309",
  "name": "Pepto",
  "genericName": "Bismuth Subsalicylate",
  "brand": "Pepto",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Cipla",
  "description": "Bismuth Subsalicylate medication for gastrointestinal conditions.",
  "uses": [
    "Primary use for Bismuth Subsalicylate",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Gastrointestinal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "gastrointestinal",
    "bismuth subsalicylate",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "310",
  "name": "Famtac",
  "genericName": "Famotidine",
  "brand": "Famtac",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Lupin",
  "description": "Famotidine medication for gastrointestinal conditions.",
  "uses": [
    "Primary use for Famotidine",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Gastrointestinal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "gastrointestinal",
    "famotidine",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "311",
  "name": "Lanzol",
  "genericName": "Lansoprazole",
  "brand": "Lanzol",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Alkem",
  "description": "Lansoprazole medication for gastrointestinal conditions.",
  "uses": [
    "Primary use for Lansoprazole",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Gastrointestinal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "gastrointestinal",
    "lansoprazole",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "312",
  "name": "Montair",
  "genericName": "Montelukast",
  "brand": "Montair",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Macleods",
  "description": "Montelukast medication for respiratory conditions.",
  "uses": [
    "Primary use for Montelukast",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Respiratory",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "respiratory",
    "montelukast",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "313",
  "name": "Asthalin",
  "genericName": "Salbutamol",
  "brand": "Asthalin",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Ipca",
  "description": "Salbutamol medication for respiratory conditions.",
  "uses": [
    "Primary use for Salbutamol",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Respiratory",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "respiratory",
    "salbutamol",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "314",
  "name": "Budecort",
  "genericName": "Budesonide",
  "brand": "Budecort",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Cadila",
  "description": "Budesonide medication for respiratory conditions.",
  "uses": [
    "Primary use for Budesonide",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Respiratory",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "respiratory",
    "budesonide",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "315",
  "name": "Deriphyllin",
  "genericName": "Theophylline",
  "brand": "Deriphyllin",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Torrent",
  "description": "Theophylline medication for respiratory conditions.",
  "uses": [
    "Primary use for Theophylline",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Respiratory",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "respiratory",
    "theophylline",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "316",
  "name": "Levolin",
  "genericName": "Levosalbutamol",
  "brand": "Levolin",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Sun Pharma",
  "description": "Levosalbutamol medication for respiratory conditions.",
  "uses": [
    "Primary use for Levosalbutamol",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Respiratory",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "respiratory",
    "levosalbutamol",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "317",
  "name": "Bambudil",
  "genericName": "Bambuterol",
  "brand": "Bambudil",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Cipla",
  "description": "Bambuterol medication for respiratory conditions.",
  "uses": [
    "Primary use for Bambuterol",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Respiratory",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "respiratory",
    "bambuterol",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "318",
  "name": "Ipravent",
  "genericName": "Ipratropium",
  "brand": "Ipravent",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Intas",
  "description": "Ipratropium medication for respiratory conditions.",
  "uses": [
    "Primary use for Ipratropium",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Respiratory",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "respiratory",
    "ipratropium",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "319",
  "name": "Dex",
  "genericName": "Dextromethorphan",
  "brand": "Dex",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Cadila",
  "description": "Dextromethorphan medication for respiratory conditions.",
  "uses": [
    "Primary use for Dextromethorphan",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Respiratory",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "respiratory",
    "dextromethorphan",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "320",
  "name": "Mucinex",
  "genericName": "Guaifenesin",
  "brand": "Mucinex",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Sun Pharma",
  "description": "Guaifenesin medication for respiratory conditions.",
  "uses": [
    "Primary use for Guaifenesin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Respiratory",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "respiratory",
    "guaifenesin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "321",
  "name": "CPM",
  "genericName": "Chlorpheniramine",
  "brand": "CPM",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Cadila",
  "description": "Chlorpheniramine medication for respiratory conditions.",
  "uses": [
    "Primary use for Chlorpheniramine",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Respiratory",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "respiratory",
    "chlorpheniramine",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "322",
  "name": "Allegra",
  "genericName": "Fexofenadine",
  "brand": "Allegra",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Intas",
  "description": "Fexofenadine medication for respiratory conditions.",
  "uses": [
    "Primary use for Fexofenadine",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Respiratory",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "respiratory",
    "fexofenadine",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "323",
  "name": "Xyzal",
  "genericName": "Levocetirizine",
  "brand": "Xyzal",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Mankind",
  "description": "Levocetirizine medication for respiratory conditions.",
  "uses": [
    "Primary use for Levocetirizine",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Respiratory",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "respiratory",
    "levocetirizine",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "324",
  "name": "Betnovate",
  "genericName": "Betamethasone",
  "brand": "Betnovate",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Intas",
  "description": "Betamethasone medication for dermatological conditions.",
  "uses": [
    "Primary use for Betamethasone",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Dermatological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "dermatological",
    "betamethasone",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "325",
  "name": "Candid",
  "genericName": "Clotrimazole",
  "brand": "Candid",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Macleods",
  "description": "Clotrimazole medication for dermatological conditions.",
  "uses": [
    "Primary use for Clotrimazole",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Dermatological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "dermatological",
    "clotrimazole",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "326",
  "name": "T-Bact",
  "genericName": "Mupirocin",
  "brand": "T-Bact",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Zydus",
  "description": "Mupirocin medication for dermatological conditions.",
  "uses": [
    "Primary use for Mupirocin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Dermatological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "dermatological",
    "mupirocin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "327",
  "name": "Nizoral",
  "genericName": "Ketoconazole",
  "brand": "Nizoral",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Intas",
  "description": "Ketoconazole medication for dermatological conditions.",
  "uses": [
    "Primary use for Ketoconazole",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Dermatological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "dermatological",
    "ketoconazole",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "328",
  "name": "Forcan",
  "genericName": "Fluconazole",
  "brand": "Forcan",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Ipca",
  "description": "Fluconazole medication for dermatological conditions.",
  "uses": [
    "Primary use for Fluconazole",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Dermatological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "dermatological",
    "fluconazole",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "329",
  "name": "Lamisil",
  "genericName": "Terbinafine",
  "brand": "Lamisil",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Mankind",
  "description": "Terbinafine medication for dermatological conditions.",
  "uses": [
    "Primary use for Terbinafine",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Dermatological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "dermatological",
    "terbinafine",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "330",
  "name": "Zovirax",
  "genericName": "Acyclovir",
  "brand": "Zovirax",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Ipca",
  "description": "Acyclovir medication for dermatological conditions.",
  "uses": [
    "Primary use for Acyclovir",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Dermatological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "dermatological",
    "acyclovir",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "331",
  "name": "Caladryl",
  "genericName": "Calamine Lotion",
  "brand": "Caladryl",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Lupin",
  "description": "Calamine Lotion medication for dermatological conditions.",
  "uses": [
    "Primary use for Calamine Lotion",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Dermatological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "dermatological",
    "calamine lotion",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "332",
  "name": "Pernox",
  "genericName": "Benzoyl Peroxide",
  "brand": "Pernox",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Glenmark",
  "description": "Benzoyl Peroxide medication for dermatological conditions.",
  "uses": [
    "Primary use for Benzoyl Peroxide",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Dermatological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "dermatological",
    "benzoyl peroxide",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "333",
  "name": "Tretiva",
  "genericName": "Isotretinoin",
  "brand": "Tretiva",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Lupin",
  "description": "Isotretinoin medication for dermatological conditions.",
  "uses": [
    "Primary use for Isotretinoin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Dermatological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "dermatological",
    "isotretinoin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "334",
  "name": "Gabapin",
  "genericName": "Gabapentin",
  "brand": "Gabapin",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Intas",
  "description": "Gabapentin medication for neurological/psychiatric conditions.",
  "uses": [
    "Primary use for Gabapentin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Neurological/Psychiatric",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "neurological/psychiatric",
    "gabapentin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "335",
  "name": "Lyrica",
  "genericName": "Pregabalin",
  "brand": "Lyrica",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Alkem",
  "description": "Pregabalin medication for neurological/psychiatric conditions.",
  "uses": [
    "Primary use for Pregabalin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Neurological/Psychiatric",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "neurological/psychiatric",
    "pregabalin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "336",
  "name": "Tegretol",
  "genericName": "Carbamazepine",
  "brand": "Tegretol",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Cipla",
  "description": "Carbamazepine medication for neurological/psychiatric conditions.",
  "uses": [
    "Primary use for Carbamazepine",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Neurological/Psychiatric",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "neurological/psychiatric",
    "carbamazepine",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "337",
  "name": "Levipil",
  "genericName": "Levetiracetam",
  "brand": "Levipil",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Alkem",
  "description": "Levetiracetam medication for neurological/psychiatric conditions.",
  "uses": [
    "Primary use for Levetiracetam",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Neurological/Psychiatric",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "neurological/psychiatric",
    "levetiracetam",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "338",
  "name": "Eptoin",
  "genericName": "Phenytoin",
  "brand": "Eptoin",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Zydus",
  "description": "Phenytoin medication for neurological/psychiatric conditions.",
  "uses": [
    "Primary use for Phenytoin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Neurological/Psychiatric",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "neurological/psychiatric",
    "phenytoin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "339",
  "name": "Valparin",
  "genericName": "Valproate",
  "brand": "Valparin",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Ipca",
  "description": "Valproate medication for neurological/psychiatric conditions.",
  "uses": [
    "Primary use for Valproate",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Neurological/Psychiatric",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "neurological/psychiatric",
    "valproate",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "340",
  "name": "Serlift",
  "genericName": "Sertraline",
  "brand": "Serlift",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Macleods",
  "description": "Sertraline medication for neurological/psychiatric conditions.",
  "uses": [
    "Primary use for Sertraline",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Neurological/Psychiatric",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "neurological/psychiatric",
    "sertraline",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "341",
  "name": "Nexito",
  "genericName": "Escitalopram",
  "brand": "Nexito",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Zydus",
  "description": "Escitalopram medication for neurological/psychiatric conditions.",
  "uses": [
    "Primary use for Escitalopram",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Neurological/Psychiatric",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "neurological/psychiatric",
    "escitalopram",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "342",
  "name": "Fludac",
  "genericName": "Fluoxetine",
  "brand": "Fludac",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Torrent",
  "description": "Fluoxetine medication for neurological/psychiatric conditions.",
  "uses": [
    "Primary use for Fluoxetine",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Neurological/Psychiatric",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "neurological/psychiatric",
    "fluoxetine",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "343",
  "name": "Tryptomer",
  "genericName": "Amitriptyline",
  "brand": "Tryptomer",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Macleods",
  "description": "Amitriptyline medication for neurological/psychiatric conditions.",
  "uses": [
    "Primary use for Amitriptyline",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Neurological/Psychiatric",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "neurological/psychiatric",
    "amitriptyline",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "344",
  "name": "Alprax",
  "genericName": "Alprazolam",
  "brand": "Alprax",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Lupin",
  "description": "Alprazolam medication for neurological/psychiatric conditions.",
  "uses": [
    "Primary use for Alprazolam",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Neurological/Psychiatric",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "neurological/psychiatric",
    "alprazolam",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "345",
  "name": "Clonotril",
  "genericName": "Clonazepam",
  "brand": "Clonotril",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Sun Pharma",
  "description": "Clonazepam medication for neurological/psychiatric conditions.",
  "uses": [
    "Primary use for Clonazepam",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Neurological/Psychiatric",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "neurological/psychiatric",
    "clonazepam",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "346",
  "name": "Voveran",
  "genericName": "Diclofenac",
  "brand": "Voveran",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Zydus",
  "description": "Diclofenac medication for pain/musculoskeletal conditions.",
  "uses": [
    "Primary use for Diclofenac",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Pain/Musculoskeletal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "pain/musculoskeletal",
    "diclofenac",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "347",
  "name": "Hifenac",
  "genericName": "Aceclofenac",
  "brand": "Hifenac",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Cipla",
  "description": "Aceclofenac medication for pain/musculoskeletal conditions.",
  "uses": [
    "Primary use for Aceclofenac",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Pain/Musculoskeletal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "pain/musculoskeletal",
    "aceclofenac",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "348",
  "name": "Arcoxia",
  "genericName": "Etoricoxib",
  "brand": "Arcoxia",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Micro Labs",
  "description": "Etoricoxib medication for pain/musculoskeletal conditions.",
  "uses": [
    "Primary use for Etoricoxib",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Pain/Musculoskeletal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "pain/musculoskeletal",
    "etoricoxib",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "349",
  "name": "Ultracet",
  "genericName": "Tramadol",
  "brand": "Ultracet",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Lupin",
  "description": "Tramadol medication for pain/musculoskeletal conditions.",
  "uses": [
    "Primary use for Tramadol",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Pain/Musculoskeletal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "pain/musculoskeletal",
    "tramadol",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "350",
  "name": "Dolonex",
  "genericName": "Piroxicam",
  "brand": "Dolonex",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Macleods",
  "description": "Piroxicam medication for pain/musculoskeletal conditions.",
  "uses": [
    "Primary use for Piroxicam",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Pain/Musculoskeletal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "pain/musculoskeletal",
    "piroxicam",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "351",
  "name": "Naprosyn",
  "genericName": "Naproxen",
  "brand": "Naprosyn",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Dr. Reddy's",
  "description": "Naproxen medication for pain/musculoskeletal conditions.",
  "uses": [
    "Primary use for Naproxen",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Pain/Musculoskeletal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "pain/musculoskeletal",
    "naproxen",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "352",
  "name": "Myoril",
  "genericName": "Thiocolchicoside",
  "brand": "Myoril",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Torrent",
  "description": "Thiocolchicoside medication for pain/musculoskeletal conditions.",
  "uses": [
    "Primary use for Thiocolchicoside",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Pain/Musculoskeletal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "pain/musculoskeletal",
    "thiocolchicoside",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "353",
  "name": "Sirdalud",
  "genericName": "Tizanidine",
  "brand": "Sirdalud",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Cipla",
  "description": "Tizanidine medication for pain/musculoskeletal conditions.",
  "uses": [
    "Primary use for Tizanidine",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Pain/Musculoskeletal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "pain/musculoskeletal",
    "tizanidine",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "354",
  "name": "Robinax",
  "genericName": "Methocarbamol",
  "brand": "Robinax",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Cipla",
  "description": "Methocarbamol medication for pain/musculoskeletal conditions.",
  "uses": [
    "Primary use for Methocarbamol",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Pain/Musculoskeletal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "pain/musculoskeletal",
    "methocarbamol",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "355",
  "name": "Palexia",
  "genericName": "Tapentadol",
  "brand": "Palexia",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Alkem",
  "description": "Tapentadol medication for pain/musculoskeletal conditions.",
  "uses": [
    "Primary use for Tapentadol",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Pain/Musculoskeletal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "pain/musculoskeletal",
    "tapentadol",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "356",
  "name": "Calcirol",
  "genericName": "Vitamin D3",
  "brand": "Calcirol",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Torrent",
  "description": "Vitamin D3 medication for vitamins/supplements conditions.",
  "uses": [
    "Primary use for Vitamin D3",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Vitamins/Supplements",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "vitamins/supplements",
    "vitamin d3",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "357",
  "name": "Shelcal",
  "genericName": "Calcium Carbonate",
  "brand": "Shelcal",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Cadila",
  "description": "Calcium Carbonate medication for vitamins/supplements conditions.",
  "uses": [
    "Primary use for Calcium Carbonate",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Vitamins/Supplements",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "vitamins/supplements",
    "calcium carbonate",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "358",
  "name": "Autrin",
  "genericName": "Ferrous Sulfate",
  "brand": "Autrin",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Macleods",
  "description": "Ferrous Sulfate medication for vitamins/supplements conditions.",
  "uses": [
    "Primary use for Ferrous Sulfate",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Vitamins/Supplements",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "vitamins/supplements",
    "ferrous sulfate",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "359",
  "name": "Becosules",
  "genericName": "B-Complex",
  "brand": "Becosules",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Macleods",
  "description": "B-Complex medication for vitamins/supplements conditions.",
  "uses": [
    "Primary use for B-Complex",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Vitamins/Supplements",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "vitamins/supplements",
    "b-complex",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "360",
  "name": "Folvite",
  "genericName": "Folic Acid",
  "brand": "Folvite",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Zydus",
  "description": "Folic Acid medication for vitamins/supplements conditions.",
  "uses": [
    "Primary use for Folic Acid",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Vitamins/Supplements",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "vitamins/supplements",
    "folic acid",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "361",
  "name": "Limcee",
  "genericName": "Vitamin C",
  "brand": "Limcee",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Cadila",
  "description": "Vitamin C medication for vitamins/supplements conditions.",
  "uses": [
    "Primary use for Vitamin C",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Vitamins/Supplements",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "vitamins/supplements",
    "vitamin c",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "362",
  "name": "Zincovit",
  "genericName": "Zinc Sulfate",
  "brand": "Zincovit",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Cipla",
  "description": "Zinc Sulfate medication for vitamins/supplements conditions.",
  "uses": [
    "Primary use for Zinc Sulfate",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Vitamins/Supplements",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "vitamins/supplements",
    "zinc sulfate",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "363",
  "name": "Maxepa",
  "genericName": "Omega-3",
  "brand": "Maxepa",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Ipca",
  "description": "Omega-3 medication for vitamins/supplements conditions.",
  "uses": [
    "Primary use for Omega-3",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Vitamins/Supplements",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "vitamins/supplements",
    "omega-3",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "364",
  "name": "Meconerve",
  "genericName": "Methylcobalamin",
  "brand": "Meconerve",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Mankind",
  "description": "Methylcobalamin medication for vitamins/supplements conditions.",
  "uses": [
    "Primary use for Methylcobalamin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Vitamins/Supplements",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "vitamins/supplements",
    "methylcobalamin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "365",
  "name": "Supradyn",
  "genericName": "Multivitamin",
  "brand": "Supradyn",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Macleods",
  "description": "Multivitamin medication for vitamins/supplements conditions.",
  "uses": [
    "Primary use for Multivitamin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Vitamins/Supplements",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "vitamins/supplements",
    "multivitamin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "366",
  "name": "Evion",
  "genericName": "Vitamin E",
  "brand": "Evion",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Torrent",
  "description": "Vitamin E medication for vitamins/supplements conditions.",
  "uses": [
    "Primary use for Vitamin E",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Vitamins/Supplements",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "vitamins/supplements",
    "vitamin e",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "367",
  "name": "Dexorange",
  "genericName": "Iron+Folic Acid",
  "brand": "Dexorange",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Alkem",
  "description": "Iron+Folic Acid medication for vitamins/supplements conditions.",
  "uses": [
    "Primary use for Iron+Folic Acid",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Vitamins/Supplements",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "vitamins/supplements",
    "iron+folic acid",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "368",
  "name": "Hairbless",
  "genericName": "Biotin",
  "brand": "Hairbless",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Dr. Reddy's",
  "description": "Biotin medication for vitamins/supplements conditions.",
  "uses": [
    "Primary use for Biotin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Vitamins/Supplements",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "vitamins/supplements",
    "biotin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "369",
  "name": "Quten",
  "genericName": "CoQ10",
  "brand": "Quten",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Ipca",
  "description": "CoQ10 medication for vitamins/supplements conditions.",
  "uses": [
    "Primary use for CoQ10",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Vitamins/Supplements",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "vitamins/supplements",
    "coq10",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "370",
  "name": "Nurokind",
  "genericName": "Vitamin B12",
  "brand": "Nurokind",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Intas",
  "description": "Vitamin B12 medication for vitamins/supplements conditions.",
  "uses": [
    "Primary use for Vitamin B12",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Vitamins/Supplements",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "vitamins/supplements",
    "vitamin b12",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "371",
  "name": "Hajmola",
  "genericName": "Hajmola",
  "brand": "Hajmola",
  "strength": "Standard",
  "form": "Syrup/Balm",
  "manufacturer": "Lupin",
  "description": "Hajmola medication for ayurvedic/otc conditions.",
  "uses": [
    "Primary use for Hajmola",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Ayurvedic/OTC",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "ayurvedic/otc",
    "hajmola",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "372",
  "name": "Vicks",
  "genericName": "Vicks VapoRub",
  "brand": "Vicks",
  "strength": "Standard",
  "form": "Syrup/Balm",
  "manufacturer": "Torrent",
  "description": "Vicks VapoRub medication for ayurvedic/otc conditions.",
  "uses": [
    "Primary use for Vicks VapoRub",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Ayurvedic/OTC",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "ayurvedic/otc",
    "vicks vaporub",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "373",
  "name": "Zandu",
  "genericName": "Zandu Balm",
  "brand": "Zandu",
  "strength": "Standard",
  "form": "Syrup/Balm",
  "manufacturer": "Ipca",
  "description": "Zandu Balm medication for ayurvedic/otc conditions.",
  "uses": [
    "Primary use for Zandu Balm",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Ayurvedic/OTC",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "ayurvedic/otc",
    "zandu balm",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "374",
  "name": "Honitus",
  "genericName": "Dabur Honitus",
  "brand": "Honitus",
  "strength": "Standard",
  "form": "Syrup/Balm",
  "manufacturer": "Micro Labs",
  "description": "Dabur Honitus medication for ayurvedic/otc conditions.",
  "uses": [
    "Primary use for Dabur Honitus",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Ayurvedic/OTC",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "ayurvedic/otc",
    "dabur honitus",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "375",
  "name": "Tulsi",
  "genericName": "Tulsi drops",
  "brand": "Tulsi",
  "strength": "Standard",
  "form": "Syrup/Balm",
  "manufacturer": "Glenmark",
  "description": "Tulsi drops medication for ayurvedic/otc conditions.",
  "uses": [
    "Primary use for Tulsi drops",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Ayurvedic/OTC",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "ayurvedic/otc",
    "tulsi drops",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "376",
  "name": "Dabur",
  "genericName": "Chyawanprash",
  "brand": "Dabur",
  "strength": "Standard",
  "form": "Syrup/Balm",
  "manufacturer": "Glenmark",
  "description": "Chyawanprash medication for ayurvedic/otc conditions.",
  "uses": [
    "Primary use for Chyawanprash",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Ayurvedic/OTC",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "ayurvedic/otc",
    "chyawanprash",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "377",
  "name": "Zandu",
  "genericName": "Triphala",
  "brand": "Zandu",
  "strength": "Standard",
  "form": "Syrup/Balm",
  "manufacturer": "Zydus",
  "description": "Triphala medication for ayurvedic/otc conditions.",
  "uses": [
    "Primary use for Triphala",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Ayurvedic/OTC",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "ayurvedic/otc",
    "triphala",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "378",
  "name": "Himalaya",
  "genericName": "Ashwagandha",
  "brand": "Himalaya",
  "strength": "Standard",
  "form": "Syrup/Balm",
  "manufacturer": "Ipca",
  "description": "Ashwagandha medication for ayurvedic/otc conditions.",
  "uses": [
    "Primary use for Ashwagandha",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Ayurvedic/OTC",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "ayurvedic/otc",
    "ashwagandha",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "379",
  "name": "Himalaya",
  "genericName": "Liv 52",
  "brand": "Himalaya",
  "strength": "Standard",
  "form": "Syrup/Balm",
  "manufacturer": "Cadila",
  "description": "Liv 52 medication for ayurvedic/otc conditions.",
  "uses": [
    "Primary use for Liv 52",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Ayurvedic/OTC",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "ayurvedic/otc",
    "liv 52",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "380",
  "name": "Benadryl",
  "genericName": "Benadryl Cough Syrup",
  "brand": "Benadryl",
  "strength": "Standard",
  "form": "Syrup/Balm",
  "manufacturer": "Ipca",
  "description": "Benadryl Cough Syrup medication for ayurvedic/otc conditions.",
  "uses": [
    "Primary use for Benadryl Cough Syrup",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Ayurvedic/OTC",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "ayurvedic/otc",
    "benadryl cough syrup",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "381",
  "name": "Thyronorm",
  "genericName": "Levothyroxine",
  "brand": "Thyronorm",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Dr. Reddy's",
  "description": "Levothyroxine medication for hormonal/thyroid conditions.",
  "uses": [
    "Primary use for Levothyroxine",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Hormonal/Thyroid",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "hormonal/thyroid",
    "levothyroxine",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "382",
  "name": "Neomercazole",
  "genericName": "Methimazole",
  "brand": "Neomercazole",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Ipca",
  "description": "Methimazole medication for hormonal/thyroid conditions.",
  "uses": [
    "Primary use for Methimazole",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Hormonal/Thyroid",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "hormonal/thyroid",
    "methimazole",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "383",
  "name": "Susten",
  "genericName": "Progesterone",
  "brand": "Susten",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Intas",
  "description": "Progesterone medication for hormonal/thyroid conditions.",
  "uses": [
    "Primary use for Progesterone",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Hormonal/Thyroid",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "hormonal/thyroid",
    "progesterone",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "384",
  "name": "Progynova",
  "genericName": "Estradiol",
  "brand": "Progynova",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Sun Pharma",
  "description": "Estradiol medication for hormonal/thyroid conditions.",
  "uses": [
    "Primary use for Estradiol",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Hormonal/Thyroid",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "hormonal/thyroid",
    "estradiol",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "385",
  "name": "Testoviron",
  "genericName": "Testosterone",
  "brand": "Testoviron",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Mankind",
  "description": "Testosterone medication for hormonal/thyroid conditions.",
  "uses": [
    "Primary use for Testosterone",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Hormonal/Thyroid",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "hormonal/thyroid",
    "testosterone",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "386",
  "name": "Wysolone",
  "genericName": "Prednisolone",
  "brand": "Wysolone",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Dr. Reddy's",
  "description": "Prednisolone medication for hormonal/thyroid conditions.",
  "uses": [
    "Primary use for Prednisolone",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Hormonal/Thyroid",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "hormonal/thyroid",
    "prednisolone",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "387",
  "name": "Dexona",
  "genericName": "Dexamethasone",
  "brand": "Dexona",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Sun Pharma",
  "description": "Dexamethasone medication for hormonal/thyroid conditions.",
  "uses": [
    "Primary use for Dexamethasone",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Hormonal/Thyroid",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "hormonal/thyroid",
    "dexamethasone",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "388",
  "name": "Hisone",
  "genericName": "Hydrocortisone",
  "brand": "Hisone",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Micro Labs",
  "description": "Hydrocortisone medication for hormonal/thyroid conditions.",
  "uses": [
    "Primary use for Hydrocortisone",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Hormonal/Thyroid",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "hormonal/thyroid",
    "hydrocortisone",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "389",
  "name": "Urimax",
  "genericName": "Tamsulosin",
  "brand": "Urimax",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Intas",
  "description": "Tamsulosin medication for urological conditions.",
  "uses": [
    "Primary use for Tamsulosin",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Urological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "urological",
    "tamsulosin",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "390",
  "name": "Manforce",
  "genericName": "Sildenafil",
  "brand": "Manforce",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Cipla",
  "description": "Sildenafil medication for urological conditions.",
  "uses": [
    "Primary use for Sildenafil",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Urological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "urological",
    "sildenafil",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "391",
  "name": "Megalis",
  "genericName": "Tadalafil",
  "brand": "Megalis",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Torrent",
  "description": "Tadalafil medication for urological conditions.",
  "uses": [
    "Primary use for Tadalafil",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Urological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "urological",
    "tadalafil",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "392",
  "name": "Finpecia",
  "genericName": "Finasteride",
  "brand": "Finpecia",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Glenmark",
  "description": "Finasteride medication for urological conditions.",
  "uses": [
    "Primary use for Finasteride",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Urological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "urological",
    "finasteride",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "393",
  "name": "Duprost",
  "genericName": "Dutasteride",
  "brand": "Duprost",
  "strength": "Standard",
  "form": "Tablet",
  "manufacturer": "Macleods",
  "description": "Dutasteride medication for urological conditions.",
  "uses": [
    "Primary use for Dutasteride",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Urological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "urological",
    "dutasteride",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "394",
  "name": "Glucomol",
  "genericName": "Timolol",
  "brand": "Glucomol",
  "strength": "Standard",
  "form": "Drops",
  "manufacturer": "Cadila",
  "description": "Timolol medication for ophthalmological conditions.",
  "uses": [
    "Primary use for Timolol",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Ophthalmological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "ophthalmological",
    "timolol",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "395",
  "name": "Xalatan",
  "genericName": "Latanoprost",
  "brand": "Xalatan",
  "strength": "Standard",
  "form": "Drops",
  "manufacturer": "Torrent",
  "description": "Latanoprost medication for ophthalmological conditions.",
  "uses": [
    "Primary use for Latanoprost",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Ophthalmological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "ophthalmological",
    "latanoprost",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "396",
  "name": "Ciplox",
  "genericName": "Ciprofloxacin Eye Drops",
  "brand": "Ciplox",
  "strength": "Standard",
  "form": "Drops",
  "manufacturer": "Ipca",
  "description": "Ciprofloxacin Eye Drops medication for ophthalmological conditions.",
  "uses": [
    "Primary use for Ciprofloxacin Eye Drops",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Ophthalmological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "ophthalmological",
    "ciprofloxacin eye drops",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "397",
  "name": "Vigamox",
  "genericName": "Moxifloxacin Eye Drops",
  "brand": "Vigamox",
  "strength": "Standard",
  "form": "Drops",
  "manufacturer": "Ipca",
  "description": "Moxifloxacin Eye Drops medication for ophthalmological conditions.",
  "uses": [
    "Primary use for Moxifloxacin Eye Drops",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Ophthalmological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "ophthalmological",
    "moxifloxacin eye drops",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "398",
  "name": "Refresh Tears",
  "genericName": "Artificial Tears",
  "brand": "Refresh Tears",
  "strength": "Standard",
  "form": "Drops",
  "manufacturer": "Alkem",
  "description": "Artificial Tears medication for ophthalmological conditions.",
  "uses": [
    "Primary use for Artificial Tears",
    "Symptom relief",
    "As directed by physician",
    "Condition management"
  ],
  "sideEffects": [
    "Nausea",
    "Dizziness",
    "Headache",
    "Fatigue"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Keep out of reach of children",
    "Store in a cool dry place",
    "Do not exceed prescribed dose",
    "Consult doctor if pregnant"
  ],
  "category": "Ophthalmological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "ophthalmological",
    "artificial tears",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "400",
  "name": "Minoz",
  "genericName": "Minocycline",
  "brand": "Minoz",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Glenmark",
  "description": "Minocycline prescribed for antibiotics health.",
  "uses": [
    "Treats antibiotics conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Antibiotics",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "antibiotics",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "401",
  "name": "Zefu",
  "genericName": "Cefuroxime",
  "brand": "Zefu",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Dr. Reddy's",
  "description": "Cefuroxime prescribed for antibiotics health.",
  "uses": [
    "Treats antibiotics conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Antibiotics",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "antibiotics",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "402",
  "name": "Farobact",
  "genericName": "Faropenem",
  "brand": "Farobact",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Glenmark",
  "description": "Faropenem prescribed for antibiotics health.",
  "uses": [
    "Treats antibiotics conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Antibiotics",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "antibiotics",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "403",
  "name": "Sparmac",
  "genericName": "Sparfloxacin",
  "brand": "Sparmac",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Micro Labs",
  "description": "Sparfloxacin prescribed for antibiotics health.",
  "uses": [
    "Treats antibiotics conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Antibiotics",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "antibiotics",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "404",
  "name": "Sefdin",
  "genericName": "Cefdinir",
  "brand": "Sefdin",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Ipca",
  "description": "Cefdinir prescribed for antibiotics health.",
  "uses": [
    "Treats antibiotics conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Antibiotics",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "antibiotics",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "405",
  "name": "Roxid",
  "genericName": "Roxythromycin",
  "brand": "Roxid",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Mankind",
  "description": "Roxythromycin prescribed for antibiotics health.",
  "uses": [
    "Treats antibiotics conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Antibiotics",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "antibiotics",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "406",
  "name": "Cordarone",
  "genericName": "Amiodarone",
  "brand": "Cordarone",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Lupin",
  "description": "Amiodarone prescribed for cardiovascular health.",
  "uses": [
    "Treats cardiovascular conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Cardiovascular",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "cardiovascular",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "407",
  "name": "Concor",
  "genericName": "Bisoprolol",
  "brand": "Concor",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Torrent",
  "description": "Bisoprolol prescribed for cardiovascular health.",
  "uses": [
    "Treats cardiovascular conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Cardiovascular",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "cardiovascular",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "408",
  "name": "Minipress",
  "genericName": "Prazosin",
  "brand": "Minipress",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Intas",
  "description": "Prazosin prescribed for cardiovascular health.",
  "uses": [
    "Treats cardiovascular conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Cardiovascular",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "cardiovascular",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "409",
  "name": "Aquazide",
  "genericName": "Hydrochlorothiazide",
  "brand": "Aquazide",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Cadila",
  "description": "Hydrochlorothiazide prescribed for cardiovascular health.",
  "uses": [
    "Treats cardiovascular conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Cardiovascular",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "cardiovascular",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "410",
  "name": "Eptus",
  "genericName": "Eplerenone",
  "brand": "Eptus",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Sun Pharma",
  "description": "Eplerenone prescribed for cardiovascular health.",
  "uses": [
    "Treats cardiovascular conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Cardiovascular",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "cardiovascular",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "411",
  "name": "Eurepa",
  "genericName": "Repaglinide",
  "brand": "Eurepa",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Sun Pharma",
  "description": "Repaglinide prescribed for diabetes health.",
  "uses": [
    "Treats diabetes conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Diabetes",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "diabetes",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "412",
  "name": "Amaryl M",
  "genericName": "Glimepiride+Metformin",
  "brand": "Amaryl M",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Zydus",
  "description": "Glimepiride+Metformin prescribed for diabetes health.",
  "uses": [
    "Treats diabetes conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Diabetes",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "diabetes",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "413",
  "name": "Daonil",
  "genericName": "Glibenclamide",
  "brand": "Daonil",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Intas",
  "description": "Glibenclamide prescribed for diabetes health.",
  "uses": [
    "Treats diabetes conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Diabetes",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "diabetes",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "414",
  "name": "Victoza",
  "genericName": "Liraglutide",
  "brand": "Victoza",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Ipca",
  "description": "Liraglutide prescribed for diabetes health.",
  "uses": [
    "Treats diabetes conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Diabetes",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "diabetes",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "415",
  "name": "Trulicity",
  "genericName": "Dulaglutide",
  "brand": "Trulicity",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Zydus",
  "description": "Dulaglutide prescribed for diabetes health.",
  "uses": [
    "Treats diabetes conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Diabetes",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "diabetes",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "416",
  "name": "Cintapro",
  "genericName": "Cinitapride",
  "brand": "Cintapro",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Alkem",
  "description": "Cinitapride prescribed for gastrointestinal health.",
  "uses": [
    "Treats gastrointestinal conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Gastrointestinal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "gastrointestinal",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "417",
  "name": "Moza",
  "genericName": "Mosapride",
  "brand": "Moza",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Ipca",
  "description": "Mosapride prescribed for gastrointestinal health.",
  "uses": [
    "Treats gastrointestinal conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Gastrointestinal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "gastrointestinal",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "418",
  "name": "Ganaton",
  "genericName": "Itopride",
  "brand": "Ganaton",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Ipca",
  "description": "Itopride prescribed for gastrointestinal health.",
  "uses": [
    "Treats gastrointestinal conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Gastrointestinal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "gastrointestinal",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "419",
  "name": "Sibofix",
  "genericName": "Rifaximin",
  "brand": "Sibofix",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Alkem",
  "description": "Rifaximin prescribed for gastrointestinal health.",
  "uses": [
    "Treats gastrointestinal conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Gastrointestinal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "gastrointestinal",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "420",
  "name": "Bifilac",
  "genericName": "Bifidobacterium",
  "brand": "Bifilac",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Zydus",
  "description": "Bifidobacterium prescribed for gastrointestinal health.",
  "uses": [
    "Treats gastrointestinal conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Gastrointestinal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "gastrointestinal",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "421",
  "name": "Floric",
  "genericName": "Saccharomyces",
  "brand": "Floric",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Intas",
  "description": "Saccharomyces prescribed for gastrointestinal health.",
  "uses": [
    "Treats gastrointestinal conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Gastrointestinal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "gastrointestinal",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "422",
  "name": "Milk of Magnesia",
  "genericName": "Magnesium Hydroxide",
  "brand": "Milk of Magnesia",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Cipla",
  "description": "Magnesium Hydroxide prescribed for gastrointestinal health.",
  "uses": [
    "Treats gastrointestinal conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Gastrointestinal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "gastrointestinal",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "423",
  "name": "Foracort",
  "genericName": "Formoterol",
  "brand": "Foracort",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Macleods",
  "description": "Formoterol prescribed for respiratory health.",
  "uses": [
    "Treats respiratory conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Respiratory",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "respiratory",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "424",
  "name": "Flohale",
  "genericName": "Fluticasone",
  "brand": "Flohale",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Cadila",
  "description": "Fluticasone prescribed for respiratory health.",
  "uses": [
    "Treats respiratory conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Respiratory",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "respiratory",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "425",
  "name": "AB Phylline",
  "genericName": "Acebrophylline",
  "brand": "AB Phylline",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Alkem",
  "description": "Acebrophylline prescribed for respiratory health.",
  "uses": [
    "Treats respiratory conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Respiratory",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "respiratory",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "426",
  "name": "Bromhexine",
  "genericName": "Bromhexine",
  "brand": "Bromhexine",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Cipla",
  "description": "Bromhexine prescribed for respiratory health.",
  "uses": [
    "Treats respiratory conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Respiratory",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "respiratory",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "427",
  "name": "Ambrodil",
  "genericName": "Ambroxol",
  "brand": "Ambrodil",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Cadila",
  "description": "Ambroxol prescribed for respiratory health.",
  "uses": [
    "Treats respiratory conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Respiratory",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "respiratory",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "428",
  "name": "Ephedrine",
  "genericName": "Ephedrine",
  "brand": "Ephedrine",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Intas",
  "description": "Ephedrine prescribed for respiratory health.",
  "uses": [
    "Treats respiratory conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Respiratory",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "respiratory",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "429",
  "name": "Salicylix",
  "genericName": "Salicylic Acid",
  "brand": "Salicylix",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Cipla",
  "description": "Salicylic Acid prescribed for dermatological health.",
  "uses": [
    "Treats dermatological conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Dermatological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "dermatological",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "430",
  "name": "Takfa",
  "genericName": "Tacrolimus",
  "brand": "Takfa",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Glenmark",
  "description": "Tacrolimus prescribed for dermatological health.",
  "uses": [
    "Treats dermatological conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Dermatological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "dermatological",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "431",
  "name": "Fucidin",
  "genericName": "Fusidic Acid",
  "brand": "Fucidin",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Cipla",
  "description": "Fusidic Acid prescribed for dermatological health.",
  "uses": [
    "Treats dermatological conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Dermatological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "dermatological",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "432",
  "name": "Lulican",
  "genericName": "Luliconazole",
  "brand": "Lulican",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Zydus",
  "description": "Luliconazole prescribed for dermatological health.",
  "uses": [
    "Treats dermatological conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Dermatological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "dermatological",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "433",
  "name": "Loceryl",
  "genericName": "Amorolfine",
  "brand": "Loceryl",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Lupin",
  "description": "Amorolfine prescribed for dermatological health.",
  "uses": [
    "Treats dermatological conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Dermatological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "dermatological",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "434",
  "name": "Duzela",
  "genericName": "Duloxetine",
  "brand": "Duzela",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Macleods",
  "description": "Duloxetine prescribed for neurological/psychiatric health.",
  "uses": [
    "Treats neurological/psychiatric conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Neurological/Psychiatric",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "neurological/psychiatric",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "435",
  "name": "D-Veniz",
  "genericName": "Desvenlafaxine",
  "brand": "D-Veniz",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Sun Pharma",
  "description": "Desvenlafaxine prescribed for neurological/psychiatric health.",
  "uses": [
    "Treats neurological/psychiatric conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Neurological/Psychiatric",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "neurological/psychiatric",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "436",
  "name": "Oleanz",
  "genericName": "Olanzapine",
  "brand": "Oleanz",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Lupin",
  "description": "Olanzapine prescribed for neurological/psychiatric health.",
  "uses": [
    "Treats neurological/psychiatric conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Neurological/Psychiatric",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "neurological/psychiatric",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "437",
  "name": "Sizodon",
  "genericName": "Risperidone",
  "brand": "Sizodon",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Glenmark",
  "description": "Risperidone prescribed for neurological/psychiatric health.",
  "uses": [
    "Treats neurological/psychiatric conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Neurological/Psychiatric",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "neurological/psychiatric",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "438",
  "name": "Qutan",
  "genericName": "Quetiapine",
  "brand": "Qutan",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Torrent",
  "description": "Quetiapine prescribed for neurological/psychiatric health.",
  "uses": [
    "Treats neurological/psychiatric conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Neurological/Psychiatric",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "neurological/psychiatric",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "439",
  "name": "Frisium",
  "genericName": "Clobazam",
  "brand": "Frisium",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Cadila",
  "description": "Clobazam prescribed for neurological/psychiatric health.",
  "uses": [
    "Treats neurological/psychiatric conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Neurological/Psychiatric",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "neurological/psychiatric",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "440",
  "name": "Lornoxi",
  "genericName": "Lornoxicam",
  "brand": "Lornoxi",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Zydus",
  "description": "Lornoxicam prescribed for pain/musculoskeletal health.",
  "uses": [
    "Treats pain/musculoskeletal conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Pain/Musculoskeletal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "pain/musculoskeletal",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "441",
  "name": "Celact",
  "genericName": "Celecoxib",
  "brand": "Celact",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Cipla",
  "description": "Celecoxib prescribed for pain/musculoskeletal health.",
  "uses": [
    "Treats pain/musculoskeletal conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Pain/Musculoskeletal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "pain/musculoskeletal",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "442",
  "name": "Katrol",
  "genericName": "Flupirtine",
  "brand": "Katrol",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Micro Labs",
  "description": "Flupirtine prescribed for pain/musculoskeletal health.",
  "uses": [
    "Treats pain/musculoskeletal conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Pain/Musculoskeletal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "pain/musculoskeletal",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "443",
  "name": "Dycerin",
  "genericName": "Diacerein",
  "brand": "Dycerin",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Micro Labs",
  "description": "Diacerein prescribed for pain/musculoskeletal health.",
  "uses": [
    "Treats pain/musculoskeletal conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Pain/Musculoskeletal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "pain/musculoskeletal",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "444",
  "name": "Cartigen",
  "genericName": "Glucosamine",
  "brand": "Cartigen",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Cadila",
  "description": "Glucosamine prescribed for pain/musculoskeletal health.",
  "uses": [
    "Treats pain/musculoskeletal conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Pain/Musculoskeletal",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "pain/musculoskeletal",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "445",
  "name": "Alamin",
  "genericName": "Alpha Lipoic Acid",
  "brand": "Alamin",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Glenmark",
  "description": "Alpha Lipoic Acid prescribed for vitamins/supplements health.",
  "uses": [
    "Treats vitamins/supplements conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Vitamins/Supplements",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "vitamins/supplements",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "446",
  "name": "Revital",
  "genericName": "Ginseng",
  "brand": "Revital",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Cadila",
  "description": "Ginseng prescribed for vitamins/supplements health.",
  "uses": [
    "Treats vitamins/supplements conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Vitamins/Supplements",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "vitamins/supplements",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "447",
  "name": "Protinex",
  "genericName": "Protein Supplement",
  "brand": "Protinex",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Alkem",
  "description": "Protein Supplement prescribed for vitamins/supplements health.",
  "uses": [
    "Treats vitamins/supplements conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Vitamins/Supplements",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "vitamins/supplements",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "448",
  "name": "Darolac",
  "genericName": "Probiotics",
  "brand": "Darolac",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Glenmark",
  "description": "Probiotics prescribed for vitamins/supplements health.",
  "uses": [
    "Treats vitamins/supplements conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Vitamins/Supplements",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "vitamins/supplements",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "449",
  "name": "Orofer",
  "genericName": "Iron Sucrose",
  "brand": "Orofer",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Zydus",
  "description": "Iron Sucrose prescribed for vitamins/supplements health.",
  "uses": [
    "Treats vitamins/supplements conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Vitamins/Supplements",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "vitamins/supplements",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "450",
  "name": "Ccm",
  "genericName": "Calcium Citrate",
  "brand": "Ccm",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Ipca",
  "description": "Calcium Citrate prescribed for vitamins/supplements health.",
  "uses": [
    "Treats vitamins/supplements conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Vitamins/Supplements",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "vitamins/supplements",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "451",
  "name": "Eno",
  "genericName": "Eno",
  "brand": "Eno",
  "strength": "Standard",
  "form": "Powder/Syrup",
  "manufacturer": "Glenmark",
  "description": "Eno prescribed for ayurvedic/otc health.",
  "uses": [
    "Treats ayurvedic/otc conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Ayurvedic/OTC",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "ayurvedic/otc",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "452",
  "name": "Pudin",
  "genericName": "Pudin Hara",
  "brand": "Pudin",
  "strength": "Standard",
  "form": "Powder/Syrup",
  "manufacturer": "Glenmark",
  "description": "Pudin Hara prescribed for ayurvedic/otc health.",
  "uses": [
    "Treats ayurvedic/otc conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Ayurvedic/OTC",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "ayurvedic/otc",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "453",
  "name": "Kayam",
  "genericName": "Kayam Churna",
  "brand": "Kayam",
  "strength": "Standard",
  "form": "Powder/Syrup",
  "manufacturer": "Cadila",
  "description": "Kayam Churna prescribed for ayurvedic/otc health.",
  "uses": [
    "Treats ayurvedic/otc conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Ayurvedic/OTC",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "ayurvedic/otc",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "454",
  "name": "Safola",
  "genericName": "Safola Immuniveda",
  "brand": "Safola",
  "strength": "Standard",
  "form": "Powder/Syrup",
  "manufacturer": "Cadila",
  "description": "Safola Immuniveda prescribed for ayurvedic/otc health.",
  "uses": [
    "Treats ayurvedic/otc conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Ayurvedic/OTC",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "ayurvedic/otc",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "455",
  "name": "Baidyanath",
  "genericName": "Baidyanath Shankhpushpi",
  "brand": "Baidyanath",
  "strength": "Standard",
  "form": "Powder/Syrup",
  "manufacturer": "Sun Pharma",
  "description": "Baidyanath Shankhpushpi prescribed for ayurvedic/otc health.",
  "uses": [
    "Treats ayurvedic/otc conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Ayurvedic/OTC",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "ayurvedic/otc",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "456",
  "name": "Cabgolin",
  "genericName": "Cabergoline",
  "brand": "Cabgolin",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Dr. Reddy's",
  "description": "Cabergoline prescribed for hormonal/thyroid health.",
  "uses": [
    "Treats hormonal/thyroid conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Hormonal/Thyroid",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "hormonal/thyroid",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "457",
  "name": "CCQ",
  "genericName": "Clomiphene",
  "brand": "CCQ",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Cipla",
  "description": "Clomiphene prescribed for hormonal/thyroid health.",
  "uses": [
    "Treats hormonal/thyroid conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Hormonal/Thyroid",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "hormonal/thyroid",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "458",
  "name": "Letroz",
  "genericName": "Letrozole",
  "brand": "Letroz",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Cadila",
  "description": "Letrozole prescribed for hormonal/thyroid health.",
  "uses": [
    "Treats hormonal/thyroid conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Hormonal/Thyroid",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "hormonal/thyroid",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "459",
  "name": "Mifegest",
  "genericName": "Mifepristone",
  "brand": "Mifegest",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Alkem",
  "description": "Mifepristone prescribed for hormonal/thyroid health.",
  "uses": [
    "Treats hormonal/thyroid conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Hormonal/Thyroid",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "hormonal/thyroid",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "460",
  "name": "Misoprost",
  "genericName": "Misoprostol",
  "brand": "Misoprost",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Ipca",
  "description": "Misoprostol prescribed for hormonal/thyroid health.",
  "uses": [
    "Treats hormonal/thyroid conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Hormonal/Thyroid",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "hormonal/thyroid",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "461",
  "name": "Urispas",
  "genericName": "Flavoxate",
  "brand": "Urispas",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Cipla",
  "description": "Flavoxate prescribed for urological health.",
  "uses": [
    "Treats urological conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Urological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "urological",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "462",
  "name": "Mirago",
  "genericName": "Mirabegron",
  "brand": "Mirago",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Zydus",
  "description": "Mirabegron prescribed for urological health.",
  "uses": [
    "Treats urological conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Urological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "urological",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "463",
  "name": "Soliten",
  "genericName": "Solifenacin",
  "brand": "Soliten",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Lupin",
  "description": "Solifenacin prescribed for urological health.",
  "uses": [
    "Treats urological conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Urological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "urological",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "464",
  "name": "Alfuzosin",
  "genericName": "Alfuzosin",
  "brand": "Alfuzosin",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Torrent",
  "description": "Alfuzosin prescribed for urological health.",
  "uses": [
    "Treats urological conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Urological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "urological",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "465",
  "name": "Silodal",
  "genericName": "Silodosin",
  "brand": "Silodal",
  "strength": "Standard",
  "form": "Tablet/Capsule",
  "manufacturer": "Alkem",
  "description": "Silodosin prescribed for urological health.",
  "uses": [
    "Treats urological conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Urological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "urological",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "466",
  "name": "Lumigan",
  "genericName": "Bimatoprost",
  "brand": "Lumigan",
  "strength": "Standard",
  "form": "Drops",
  "manufacturer": "Micro Labs",
  "description": "Bimatoprost prescribed for ophthalmological health.",
  "uses": [
    "Treats ophthalmological conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Ophthalmological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "ophthalmological",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "467",
  "name": "Travatan",
  "genericName": "Travoprost",
  "brand": "Travatan",
  "strength": "Standard",
  "form": "Drops",
  "manufacturer": "Torrent",
  "description": "Travoprost prescribed for ophthalmological health.",
  "uses": [
    "Treats ophthalmological conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Ophthalmological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "ophthalmological",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "468",
  "name": "Pataday",
  "genericName": "Olopatadine",
  "brand": "Pataday",
  "strength": "Standard",
  "form": "Drops",
  "manufacturer": "Mankind",
  "description": "Olopatadine prescribed for ophthalmological health.",
  "uses": [
    "Treats ophthalmological conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Ophthalmological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "ophthalmological",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "469",
  "name": "Acular",
  "genericName": "Ketorolac Eye Drops",
  "brand": "Acular",
  "strength": "Standard",
  "form": "Drops",
  "manufacturer": "Sun Pharma",
  "description": "Ketorolac Eye Drops prescribed for ophthalmological health.",
  "uses": [
    "Treats ophthalmological conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Ophthalmological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "ophthalmological",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "470",
  "name": "Nepavan",
  "genericName": "Nepafenac",
  "brand": "Nepavan",
  "strength": "Standard",
  "form": "Drops",
  "manufacturer": "Intas",
  "description": "Nepafenac prescribed for ophthalmological health.",
  "uses": [
    "Treats ophthalmological conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Ophthalmological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "ophthalmological",
    "general care"
  ],
    barcode: "",
},
  {
  "id": "471",
  "name": "FML",
  "genericName": "Fluorometholone",
  "brand": "FML",
  "strength": "Standard",
  "form": "Drops",
  "manufacturer": "Zydus",
  "description": "Fluorometholone prescribed for ophthalmological health.",
  "uses": [
    "Treats ophthalmological conditions",
    "Relieves symptoms",
    "Disease management"
  ],
  "sideEffects": [
    "Mild discomfort",
    "Nausea",
    "Drowsiness"
  ],
  "dosage": "As directed by physician",
  "precautions": [
    "Follow doctor's advice",
    "Do not overdose",
    "Keep away from children",
    "Consult if pregnant"
  ],
  "category": "Ophthalmological",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
  "conditions": [
    "ophthalmological",
    "general care"
  ],
    barcode: "",
}
]

// Helper functions for autocomplete and suggestions
export function getMedicineSuggestions(query: string): string[] {
  if (!query.trim()) return []

  const searchTerm = query.toLowerCase()
  const suggestions = new Set<string>()

  medicineDatabase.forEach((medicine) => {
    if (medicine.name.toLowerCase().includes(searchTerm)) {
      suggestions.add(medicine.name)
    }
    if (medicine.genericName.toLowerCase().includes(searchTerm)) {
      suggestions.add(medicine.genericName)
    }
    if (medicine.brand.toLowerCase().includes(searchTerm)) {
      suggestions.add(medicine.brand)
    }
  })

  return Array.from(suggestions).slice(0, 10).sort()
}

export function getConditionSuggestions(query: string): string[] {
  if (!query.trim()) return []

  const searchTerm = query.toLowerCase()
  const suggestions = new Set<string>()

  medicineDatabase.forEach((medicine) => {
    medicine.conditions.forEach((condition) => {
      if (condition.toLowerCase().includes(searchTerm)) {
        suggestions.add(condition)
      }
    })
  })

  return Array.from(suggestions).slice(0, 10).sort()
}

export function searchMedicines(query: string): Medicine[] {
  if (!query.trim()) return medicineDatabase

  const searchTerm = query.toLowerCase().trim()

  return medicineDatabase.filter((medicine) => {
    const searchFields = [
      medicine.name.toLowerCase(),
      medicine.genericName.toLowerCase(),
      medicine.brand.toLowerCase(),
      medicine.category.toLowerCase(),
      ...medicine.uses.map((use) => use.toLowerCase()),
      ...medicine.conditions.map((condition) => condition.toLowerCase()),
    ]

    return searchFields.some(
      (field) => field.includes(searchTerm) || searchTerm.split(" ").every((term) => field.includes(term)),
    )
  })
}

// Simple Levenshtein distance for fuzzy matching
function levenshteinDistance(a: string, b: string): number {
  const matrix = []

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i]
  }

  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1]
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          Math.min(
            matrix[i][j - 1] + 1, // insertion
            matrix[i - 1][j] + 1, // deletion
          )
        )
      }
    }
  }

  return matrix[b.length][a.length]
}

// Fuzzy search useful for OCR outputs with typos
export function searchMedicinesFuzzy(query: string): Medicine[] {
  if (!query.trim()) return [];
  const words = query.toLowerCase().trim().split(/\W+/).filter(w => w.length > 2);
  
  if (words.length === 0) return searchMedicines(query);

  const scoredMedicines = medicineDatabase.map(medicine => {
    let bestScore = Infinity;
    
    // Check against important fields
    const targets = [
      medicine.name.toLowerCase(),
      medicine.brand.toLowerCase(),
      medicine.genericName.toLowerCase()
    ];
    
    for (const target of targets) {
      const targetWords = target.split(/\W+/);
      for (const queryWord of words) {
        for (const targetWord of targetWords) {
          // Exact substring match is considered very good
          if (targetWord.includes(queryWord) || queryWord.includes(targetWord)) {
             bestScore = Math.min(bestScore, 0.5);
          } else {
             // Otherwise use Levenshtein distance
             const dist = levenshteinDistance(queryWord, targetWord);
             // Normalize score by word length
             const normalizedDist = dist / Math.max(queryWord.length, targetWord.length);
             bestScore = Math.min(bestScore, normalizedDist);
          }
        }
      }
    }
    
    return { medicine, score: bestScore };
  });

  // Filter for good matches (score < 0.4 means at most 40% of letters are different)
  const matches = scoredMedicines
    .filter(item => item.score < 0.4)
    .sort((a, b) => a.score - b.score)
    .map(item => item.medicine);

  return matches;
}

export function searchMedicinesByCondition(condition: string): Medicine[] {
  if (!condition.trim()) return []

  const conditionTerm = condition.toLowerCase().trim()

  return medicineDatabase
    .filter((medicine) =>
      medicine.conditions.some(
        (cond) => cond.toLowerCase().includes(conditionTerm) || conditionTerm.includes(cond.toLowerCase()),
      ),
    )
    .sort((a, b) => {
      const aExactMatch = a.conditions.some((cond) => cond.toLowerCase() === conditionTerm)
      const bExactMatch = b.conditions.some((cond) => cond.toLowerCase() === conditionTerm)
      if (aExactMatch && !bExactMatch) return -1
      if (!aExactMatch && bExactMatch) return 1
      return 0
    })
}

export function searchMedicineByBarcode(barcode: string): Medicine | null {
  const trimmed = barcode.trim()
  if (!trimmed) return null
  return medicineDatabase.find((medicine) => medicine.barcode === trimmed) || null
}

export function getMedicineById(id: string): Medicine | null {
  return medicineDatabase.find((medicine) => medicine.id === id) || null
}

export function getMedicinesByCategory(category: string): Medicine[] {
  return medicineDatabase.filter((medicine) => medicine.category.toLowerCase() === category.toLowerCase())
}

export function getAvailableMedicines(): Medicine[] {
  return medicineDatabase
}

export interface MedicineVerificationInfo {
  isVerified: boolean
  status: MedicineVerificationStatus
  badgeLabel: string
  sourceDescription: string
  dosageNote: string
  prescriptionNote: string
  availabilityNote: string
}

export function getMedicineVerificationInfo(medicine: Medicine): MedicineVerificationInfo {
  const isVerified = medicine.verificationStatus === "verified_openfda"
  if (isVerified) {
    return {
      isVerified: true,
      status: "verified_openfda",
      badgeLabel: "Verified Source: OpenFDA Drug Label",
      sourceDescription:
        "Information retrieved from the U.S. FDA Drug Label API (open.fda.gov). Local Indian branding, pricing, and prescription rules may differ.",
      dosageNote:
        "Excerpt from official FDA label. Always follow your prescribing doctor or licensed pharmacist's instructions.",
      prescriptionNote:
        "Prescription/OTC classification in India is not verified here — confirm with a licensed pharmacist.",
      availabilityNote: "Price and stock availability are not verified locally.",
    }
  }

  return {
    isVerified: false,
    status: "unverified_local",
    badgeLabel: "Unverified Local Reference",
    sourceDescription:
      "General catalog entry not yet verified against an official regulatory drug label. Confirm details with a doctor, pharmacist, or package insert.",
    dosageNote:
      "Dosage is not clinically verified here — never self-dose without guidance from a qualified doctor, pharmacist, or official package leaflet.",
    prescriptionNote:
      "Prescription/OTC status is not verified — confirm with a licensed pharmacist.",
    availabilityNote: "Price and stock availability are not verified locally.",
  }
}

function cleanLabelExcerpt(raw: string | undefined, maxLength: number): string | null {
  if (!raw || typeof raw !== "string") return null
  const normalized = raw.replace(/\s+/g, " ").trim()
  if (!normalized) return null
  return normalized.length > maxLength ? `${normalized.slice(0, maxLength).trim()}...` : normalized
}

/**
 * Map a raw OpenFDA drug label entry to our Medicine shape without inventing
 * missing strength, form, dosage, price, availability, or prescription status.
 */
export function mapFdaDrugLabelToMedicine(
  label: FdaDrugLabel,
  query: string,
  idx: number,
): Medicine {
  const brand = label.openfda?.brand_name?.[0]?.trim() || ""
  const generic = label.openfda?.generic_name?.[0]?.trim() || ""
  const name = brand || generic || query.trim()

  const indications = cleanLabelExcerpt(label.indications_and_usage?.[0], 260)
  const dosageExcerpt = cleanLabelExcerpt(label.dosage_and_administration?.[0], 220)
  const adverseExcerpt = cleanLabelExcerpt(label.adverse_reactions?.[0], 200)
  const warningExcerpt = cleanLabelExcerpt(label.warnings?.[0], 240)
  const boxedExcerpt = cleanLabelExcerpt(label.boxed_warning?.[0], 260)
  const contraExcerpt = cleanLabelExcerpt(label.contraindications?.[0], 240)
  const interactionExcerpt = cleanLabelExcerpt(label.drug_interactions?.[0], 240)
  const allergyExcerpt = cleanLabelExcerpt(label.do_not_use?.[0], 200)
  const pregnancyExcerpt = cleanLabelExcerpt(label.pregnancy_or_breast_feeding?.[0], 220)
  const storageExcerpt = cleanLabelExcerpt(label.storage_and_handling?.[0], 180)
  const rawActive = cleanLabelExcerpt(label.active_ingredient?.[0], 140)
  const substanceJoined = label.openfda?.substance_name?.join(", ")

  return {
    id: `fda-${idx}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    name,
    genericName: generic || "Not listed in OpenFDA label",
    activeIngredients: rawActive || substanceJoined || generic || "Not listed in OpenFDA label",
    saltComposition: substanceJoined || generic || "Not listed in OpenFDA label",
    brand: brand || "Not listed in OpenFDA label",
    strength: rawActive || "Not listed in OpenFDA label",
    form: label.openfda?.dosage_form?.[0]?.trim() || label.openfda?.route?.[0]?.trim() || "Not listed in OpenFDA label",
    manufacturer: label.openfda?.manufacturer_name?.[0]?.trim() || "Not listed in OpenFDA label",
    description: indications || "No indication summary listed in this OpenFDA label record.",
    uses: indications ? ["See FDA label indications above"] : ["Not listed in OpenFDA label"],
    sideEffects: adverseExcerpt ? [adverseExcerpt] : ["Not listed in OpenFDA label"],
    warnings: warningExcerpt ? [warningExcerpt] : undefined,
    boxedWarning: boxedExcerpt || undefined,
    contraindications: contraExcerpt ? [contraExcerpt] : undefined,
    drugInteractions: interactionExcerpt ? [interactionExcerpt] : undefined,
    allergyWarnings: allergyExcerpt ? [allergyExcerpt] : undefined,
    pregnancyCaution: pregnancyExcerpt || undefined,
    storageInstructions: storageExcerpt || undefined,
    rxcui: label.openfda?.rxcui?.[0]?.trim() || undefined,
    dailymedSetId: label.openfda?.spl_set_id?.[0]?.trim() || undefined,
    lastUpdatedAt: label.effective_time
      ? `${label.effective_time.slice(0, 4)}-${label.effective_time.slice(4, 6)}-${label.effective_time.slice(6, 8)}`
      : undefined,
    dosage: dosageExcerpt || "Not listed in OpenFDA label — consult a doctor or pharmacist.",
    precautions: warningExcerpt ? [warningExcerpt] : ["Not listed in OpenFDA label — consult a doctor or pharmacist."],
    category: label.openfda?.pharm_class_epc?.[0]?.trim() || "Not listed in OpenFDA label",
    prescriptionStatus: "Not verified",
    availability: "Not verified",
    conditions: query.trim() ? [query.trim().toLowerCase()] : [],
    barcode: "",
    verificationStatus: "verified_openfda",
    sourceLabel: "OpenFDA Drug Label API",
    sourceUrl: "https://open.fda.gov/apis/drug/label/",
  }
}

export async function lookupOpenFdaMedicine(
  query: string,
  options?: { fetchImpl?: typeof fetch; timeoutMs?: number },
): Promise<Medicine[]> {
  const cleaned = query.trim()
  if (!cleaned) return []

  const fetchFn = options?.fetchImpl ?? fetch
  const timeoutMs = options?.timeoutMs ?? 6000
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const safeQuery = encodeURIComponent(cleaned.toLowerCase())
    const res = await fetchFn(
      `https://api.fda.gov/drug/label.json?search=openfda.brand_name:"${safeQuery}"+openfda.generic_name:"${safeQuery}"&limit=5`,
      { signal: controller.signal },
    )
    if (!res.ok) return []
    const data = await res.json()
    if (!Array.isArray(data?.results) || data.results.length === 0) return []

    return data.results.map((r: FdaDrugLabel, idx: number) =>
      mapFdaDrugLabelToMedicine(r, cleaned, idx),
    )
  } catch (err) {
    console.error("OpenFDA fetch error:", err instanceof Error ? err.message : "Request failed")
    return []
  } finally {
    clearTimeout(timer)
  }
}

export async function searchMedicinesAsync(
  query: string,
  options?: { fetchImpl?: typeof fetch; timeoutMs?: number },
): Promise<Medicine[]> {
  const localResults = searchMedicines(query)
  if (localResults.length > 0) return localResults

  if (!query.trim()) return []
  return lookupOpenFdaMedicine(query, options)
}
