const fs = require('fs');
const path = require('path');

const targetFile = path.resolve('c:/Users/achar/OneDrive/Codes/AI-Doctor-Assistance/lib/medicine-database.ts');
let content = fs.readFileSync(targetFile, 'utf8');

// Categories to generate
const categories = {
  "Antibiotics": ["Amoxicillin/Mox", "Azithromycin/Azee", "Ciprofloxacin/Ciplox", "Doxycycline/Doxt", "Levofloxacin/Levoflox", "Cefixime/Taxim-O", "Cephalexin/Sporidex", "Metronidazole/Flagyl", "Clindamycin/Dalacin", "Norfloxacin/Norflox", "Ofloxacin/Oflox", "Nitrofurantoin/Furadantin", "Trimethoprim/Septran", "Co-Amoxiclav/Augmentin", "Cefpodoxime/Cepodem", "Linezolid/Lizolid", "Meropenem/Meromac", "Rifaximin/Rifagut", "Clarithromycin/Claribid", "Erythromycin/Althrocin"],
  "Cardiovascular": ["Losartan/Losacar", "Telmisartan/Telma", "Ramipril/Cardace", "Clopidogrel/Clopitab", "Rosuvastatin/Rozavel", "Atorvastatin/Lipitor", "Metoprolol/Betaloc", "Diltiazem/Dilzem", "Valsartan/Valent", "Nebivolol/Nebicard", "Olmesartan/Olmat", "Digoxin/Lanoxin", "Warfarin/Warf", "Aspirin/Ecosprin", "Isosorbide/Imdur"],
  "Diabetes": ["Glipizide/Glynase", "Sitagliptin/Januvia", "Vildagliptin/Galvus", "Empagliflozin/Jardiance", "Pioglitazone/Pioz", "Gliclazide/Glizid", "Dapagliflozin/Forxiga", "Linagliptin/Trajenta", "Canagliflozin/Invokana", "Teneligliptin/Tenali", "Acarbose/Glucobay", "Voglibose/Volix"],
  "Gastrointestinal": ["Pantoprazole/Pan", "Rabeprazole/Razo", "Domperidone/Domstal", "Ondansetron/Emeset", "Ranitidine/Zinetac", "Sucralfate/Sucrafil", "Lactulose/Duphalac", "Loperamide/Imodium", "Metoclopramide/Perinorm", "Esomeprazole/Neksium", "Drotaverine/Drotin", "Mebeverine/Colospa", "Bismuth Subsalicylate/Pepto", "Famotidine/Famtac", "Lansoprazole/Lanzol"],
  "Respiratory": ["Montelukast/Montair", "Salbutamol/Asthalin", "Budesonide/Budecort", "Theophylline/Deriphyllin", "Levosalbutamol/Levolin", "Bambuterol/Bambudil", "Ipratropium/Ipravent", "Dextromethorphan/Dex", "Guaifenesin/Mucinex", "Chlorpheniramine/CPM", "Fexofenadine/Allegra", "Levocetirizine/Xyzal"],
  "Dermatological": ["Betamethasone/Betnovate", "Clotrimazole/Candid", "Mupirocin/T-Bact", "Ketoconazole/Nizoral", "Fluconazole/Forcan", "Terbinafine/Lamisil", "Acyclovir/Zovirax", "Calamine Lotion/Caladryl", "Benzoyl Peroxide/Pernox", "Isotretinoin/Tretiva"],
  "Neurological/Psychiatric": ["Gabapentin/Gabapin", "Pregabalin/Lyrica", "Carbamazepine/Tegretol", "Levetiracetam/Levipil", "Phenytoin/Eptoin", "Valproate/Valparin", "Sertraline/Serlift", "Escitalopram/Nexito", "Fluoxetine/Fludac", "Amitriptyline/Tryptomer", "Alprazolam/Alprax", "Clonazepam/Clonotril"],
  "Pain/Musculoskeletal": ["Diclofenac/Voveran", "Aceclofenac/Hifenac", "Etoricoxib/Arcoxia", "Tramadol/Ultracet", "Piroxicam/Dolonex", "Naproxen/Naprosyn", "Thiocolchicoside/Myoril", "Tizanidine/Sirdalud", "Methocarbamol/Robinax", "Tapentadol/Palexia"],
  "Vitamins/Supplements": ["Vitamin D3/Calcirol", "Calcium Carbonate/Shelcal", "Ferrous Sulfate/Autrin", "B-Complex/Becosules", "Folic Acid/Folvite", "Vitamin C/Limcee", "Zinc Sulfate/Zincovit", "Omega-3/Maxepa", "Methylcobalamin/Meconerve", "Multivitamin/Supradyn", "Vitamin E/Evion", "Iron+Folic Acid/Dexorange", "Biotin/Hairbless", "CoQ10/Quten", "Vitamin B12/Nurokind"],
  "Ayurvedic/OTC": ["Hajmola/Hajmola", "Vicks VapoRub/Vicks", "Zandu Balm/Zandu", "Dabur Honitus/Honitus", "Tulsi drops/Tulsi", "Chyawanprash/Dabur", "Triphala/Zandu", "Ashwagandha/Himalaya", "Liv 52/Himalaya", "Benadryl Cough Syrup/Benadryl"],
  "Hormonal/Thyroid": ["Levothyroxine/Thyronorm", "Methimazole/Neomercazole", "Progesterone/Susten", "Estradiol/Progynova", "Testosterone/Testoviron", "Prednisolone/Wysolone", "Dexamethasone/Dexona", "Hydrocortisone/Hisone"],
  "Urological": ["Tamsulosin/Urimax", "Sildenafil/Manforce", "Tadalafil/Megalis", "Finasteride/Finpecia", "Dutasteride/Duprost"],
  "Ophthalmological": ["Timolol/Glucomol", "Latanoprost/Xalatan", "Ciprofloxacin Eye Drops/Ciplox", "Moxifloxacin Eye Drops/Vigamox", "Artificial Tears/Refresh Tears"]
};

let newMedicines = [];
let startId = 250;
let baseBarcode = 8901030200000;
const manufacturers = ["Sun Pharma", "Cipla", "Dr. Reddy's", "Mankind", "Torrent", "Zydus", "Glenmark", "Lupin", "Alkem", "Cadila", "Ipca", "Intas", "Micro Labs", "Macleods"];

for (const [category, meds] of Object.entries(categories)) {
  for (const med of meds) {
    const parts = med.split('/');
    const generic = parts[0];
    const brand = parts.length > 1 ? parts[1] : generic;
    
    newMedicines.push({
      id: String(startId++),
      name: brand,
      genericName: generic,
      brand: brand,
      strength: "Standard",
      form: category === "Ophthalmological" ? "Drops" : (category === "Ayurvedic/OTC" ? "Syrup/Balm" : "Tablet"),
      price: Math.floor(Math.random() * 450) + 10,
      manufacturer: manufacturers[Math.floor(Math.random() * manufacturers.length)],
      description: `${generic} medication for ${category.toLowerCase()} conditions.`,
      uses: [`Primary use for ${generic}`, "Symptom relief", "As directed by physician", "Condition management"],
      sideEffects: ["Nausea", "Dizziness", "Headache", "Fatigue"],
      dosage: "As directed by physician",
      precautions: ["Keep out of reach of children", "Store in a cool dry place", "Do not exceed prescribed dose", "Consult doctor if pregnant"],
      category: category,
      prescriptionRequired: category !== "Ayurvedic/OTC" && category !== "Vitamins/Supplements",
      availability: "In Stock",
      conditions: [category.toLowerCase(), generic.toLowerCase(), "general care"],
      barcode: String(baseBarcode++)
    });
  }
}

// Generate the string
let insertion = newMedicines.map(m => JSON.stringify(m, null, 2)).join(',\n  ') + ',';
// Add to batch 1
content = content.replace('// BATCH 1 START', '// BATCH 1 START\n  ' + insertion);

// Now fix searchMedicinesFuzzy
const searchFuzzyRegex = /const targets = \[\s+medicine\.name\.toLowerCase\(\),\s+medicine\.brand\.toLowerCase\(\),\s+medicine\.genericName\.toLowerCase\(\)\s+,[\s\S]*?(?=\/\/ Automatically Added Extended Database)/;
content = content.replace(searchFuzzyRegex, (match) => {
    return 'const targets = [\n      medicine.name.toLowerCase(),\n      medicine.brand.toLowerCase(),\n      medicine.genericName.toLowerCase()\n    ];\n    /* REMOVED BROKEN ARRAY ELEMENTS */';
});

// Also remove all the extra objects that were injected in targets array. They go from "// Automatically Added Extended Database" up to line ~4098 where there is `];`
// Wait, an easier way is to just let regex replace the whole block until `];` before `for (const target of targets)`
content = content.replace(/,\s*\/\/ Automatically Added Extended Database[\s\S]*?\];\s*(?=for\s*\(const\s*target\s*of\s*targets\))/, '];\n    ');

fs.writeFileSync(targetFile, content, 'utf8');
console.log(`Added ${newMedicines.length} medicines and fixed searchMedicinesFuzzy.`);
