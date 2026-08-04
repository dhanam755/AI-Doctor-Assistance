const fs = require('fs');
const path = require('path');

const targetFile = path.resolve('c:/Users/achar/OneDrive/Codes/AI-Doctor-Assistance/lib/medicine-database.ts');
let content = fs.readFileSync(targetFile, 'utf8');

const additionalCategories = {
  "Antibiotics": ["Minocycline/Minoz", "Cefuroxime/Zefu", "Faropenem/Farobact", "Sparfloxacin/Sparmac", "Cefdinir/Sefdin", "Roxythromycin/Roxid"],
  "Cardiovascular": ["Amiodarone/Cordarone", "Bisoprolol/Concor", "Prazosin/Minipress", "Hydrochlorothiazide/Aquazide", "Eplerenone/Eptus"],
  "Diabetes": ["Repaglinide/Eurepa", "Glimepiride+Metformin/Amaryl M", "Glibenclamide/Daonil", "Liraglutide/Victoza", "Dulaglutide/Trulicity"],
  "Gastrointestinal": ["Cinitapride/Cintapro", "Mosapride/Moza", "Itopride/Ganaton", "Rifaximin/Sibofix", "Bifidobacterium/Bifilac", "Saccharomyces/Floric", "Magnesium Hydroxide/Milk of Magnesia"],
  "Respiratory": ["Formoterol/Foracort", "Fluticasone/Flohale", "Acebrophylline/AB Phylline", "Bromhexine/Bromhexine", "Ambroxol/Ambrodil", "Ephedrine/Ephedrine"],
  "Dermatological": ["Salicylic Acid/Salicylix", "Tacrolimus/Takfa", "Fusidic Acid/Fucidin", "Luliconazole/Lulican", "Amorolfine/Loceryl"],
  "Neurological/Psychiatric": ["Duloxetine/Duzela", "Desvenlafaxine/D-Veniz", "Olanzapine/Oleanz", "Risperidone/Sizodon", "Quetiapine/Qutan", "Clobazam/Frisium"],
  "Pain/Musculoskeletal": ["Lornoxicam/Lornoxi", "Celecoxib/Celact", "Flupirtine/Katrol", "Diacerein/Dycerin", "Glucosamine/Cartigen"],
  "Vitamins/Supplements": ["Alpha Lipoic Acid/Alamin", "Ginseng/Revital", "Protein Supplement/Protinex", "Probiotics/Darolac", "Iron Sucrose/Orofer", "Calcium Citrate/Ccm"],
  "Ayurvedic/OTC": ["Eno/Eno", "Pudin Hara/Pudin", "Kayam Churna/Kayam", "Safola Immuniveda/Safola", "Baidyanath Shankhpushpi/Baidyanath"],
  "Hormonal/Thyroid": ["Cabergoline/Cabgolin", "Clomiphene/CCQ", "Letrozole/Letroz", "Mifepristone/Mifegest", "Misoprostol/Misoprost"],
  "Urological": ["Flavoxate/Urispas", "Mirabegron/Mirago", "Solifenacin/Soliten", "Alfuzosin/Alfuzosin", "Silodosin/Silodal"],
  "Ophthalmological": ["Bimatoprost/Lumigan", "Travoprost/Travatan", "Olopatadine/Pataday", "Ketorolac Eye Drops/Acular", "Nepafenac/Nepavan", "Fluorometholone/FML"]
};

let newMedicines = [];
let startId = 400; // So we don't overlap with previous ones
let baseBarcode = 8901030300000;
const manufacturers = ["Sun Pharma", "Cipla", "Dr. Reddy's", "Mankind", "Torrent", "Zydus", "Glenmark", "Lupin", "Alkem", "Cadila", "Ipca", "Intas", "Micro Labs", "Macleods"];

for (const [category, meds] of Object.entries(additionalCategories)) {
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
      form: category === "Ophthalmological" ? "Drops" : (category === "Ayurvedic/OTC" ? "Powder/Syrup" : "Tablet/Capsule"),
      price: Math.floor(Math.random() * 450) + 10,
      manufacturer: manufacturers[Math.floor(Math.random() * manufacturers.length)],
      description: `${generic} prescribed for ${category.toLowerCase()} health.`,
      uses: [`Treats ${category.toLowerCase()} conditions`, "Relieves symptoms", "Disease management"],
      sideEffects: ["Mild discomfort", "Nausea", "Drowsiness"],
      dosage: "As directed by physician",
      precautions: ["Follow doctor's advice", "Do not overdose", "Keep away from children", "Consult if pregnant"],
      category: category,
      prescriptionRequired: category !== "Ayurvedic/OTC" && category !== "Vitamins/Supplements",
      availability: "In Stock",
      conditions: [category.toLowerCase(), "general care"],
      barcode: String(baseBarcode++)
    });
  }
}

// Generate the string
let insertion = newMedicines.map(m => JSON.stringify(m, null, 2)).join(',\n  ') + ',';
content = content.replace('// BATCH 1 END', insertion + '\n  // BATCH 1 END');

fs.writeFileSync(targetFile, content, 'utf8');
console.log(`Added ${newMedicines.length} more medicines.`);
