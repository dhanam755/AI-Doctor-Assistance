const fs = require('fs');
const path = require('path');

const newMedicines = [
  // Extra 20 medicines to exceed 100
  { name: 'Pantoprazole', genericName: 'Pantoprazole', brand: 'Pantocid 40', strength: '40mg', form: 'Tablet', price: 130, manufacturer: 'Sun Pharma', description: 'PPI for acid reflux', uses: ['Acidity', 'Gastric ulcer'], sideEffects: ['Headache'], dosage: '1 tablet daily before food', precautions: ['Take on empty stomach'], category: 'Gastrointestinal', prescriptionRequired: true, availability: 'In Stock', conditions: ['acidity'], barcode: '8901000000083' },
  { name: 'Cetirizine', genericName: 'Cetirizine', brand: 'Cetzine', strength: '10mg', form: 'Tablet', price: 20, manufacturer: 'Dr. Reddys', description: 'Antihistamine for allergy', uses: ['Allergies', 'Runny nose'], sideEffects: ['Drowsiness'], dosage: '1 tablet daily at night', precautions: ['May cause sleepiness'], category: 'Allergy', prescriptionRequired: false, availability: 'In Stock', conditions: ['allergy', 'runny nose'], barcode: '8901000000084' },
  { name: 'Levocetirizine', genericName: 'Levocetirizine', brand: 'Levocet', strength: '5mg', form: 'Tablet', price: 30, manufacturer: 'Torrent', description: 'Non-sedating antihistamine', uses: ['Allergic rhinitis'], sideEffects: ['Dry mouth'], dosage: '1 tablet daily', precautions: ['Do not mix with alcohol'], category: 'Allergy', prescriptionRequired: false, availability: 'In Stock', conditions: ['allergy'], barcode: '8901000000085' },
  { name: 'Ondansetron', genericName: 'Ondansetron', brand: 'Zofran', strength: '8mg', form: 'Tablet', price: 90, manufacturer: 'GSK', description: 'Anti-nausea medication', uses: ['Nausea', 'Vomiting'], sideEffects: ['Constipation'], dosage: '1 tablet as needed', precautions: ['Drink water'], category: 'Gastrointestinal', prescriptionRequired: true, availability: 'In Stock', conditions: ['nausea', 'vomiting'], barcode: '8901000000086' },
  { name: 'Paracetamol+Caffeine', genericName: 'Paracetamol+Caffeine', brand: 'Saridon', strength: '250mg+50mg', form: 'Tablet', price: 25, manufacturer: 'Piramal', description: 'Headache relief', uses: ['Severe headache', 'Migraine'], sideEffects: ['Nausea'], dosage: '1 tablet as needed', precautions: ['Avoid excess caffeine'], category: 'Analgesic', prescriptionRequired: false, availability: 'In Stock', conditions: ['headache', 'migraine'], barcode: '8901000000087' },
  { name: 'Ibuprofen', genericName: 'Ibuprofen', brand: 'Brufen 400', strength: '400mg', form: 'Tablet', price: 15, manufacturer: 'Abbott', description: 'NSAID for pain', uses: ['Body pain', 'Fever'], sideEffects: ['Acidity'], dosage: '1 tablet twice daily', precautions: ['Take with food'], category: 'Pain Relief', prescriptionRequired: false, availability: 'In Stock', conditions: ['fever', 'body pain'], barcode: '8901000000088' },
  { name: 'Domperidone+Pantoprazole', genericName: 'Domperidone+Pantoprazole', brand: 'Pan-D', strength: '30mg+40mg', form: 'Capsule', price: 150, manufacturer: 'Alkem', description: 'Acidity and nausea relief', uses: ['GERD', 'Acidity'], sideEffects: ['Dry mouth'], dosage: '1 capsule before breakfast', precautions: ['Take on empty stomach'], category: 'Gastrointestinal', prescriptionRequired: true, availability: 'In Stock', conditions: ['acidity', 'gerd'], barcode: '8901000000089' },
  { name: 'Sildenafil', genericName: 'Sildenafil', brand: 'Viagra 50', strength: '50mg', form: 'Tablet', price: 200, manufacturer: 'Pfizer', description: 'Erectile dysfunction treatment', uses: ['Erectile dysfunction'], sideEffects: ['Headache', 'Flushing'], dosage: '1 tablet before activity', precautions: ['Consult doctor if heart condition'], category: 'Mens Health', prescriptionRequired: true, availability: 'In Stock', conditions: ['ed'], barcode: '8901000000090' },
  { name: 'Tadalafil', genericName: 'Tadalafil', brand: 'Cialis 20', strength: '20mg', form: 'Tablet', price: 250, manufacturer: 'Lilly', description: 'ED and enlarged prostate', uses: ['Erectile dysfunction', 'BPH'], sideEffects: ['Back pain'], dosage: 'As prescribed', precautions: ['Avoid nitrates'], category: 'Mens Health', prescriptionRequired: true, availability: 'In Stock', conditions: ['ed', 'bph'], barcode: '8901000000091' },
  { name: 'Loratadine', genericName: 'Loratadine', brand: 'Claritin', strength: '10mg', form: 'Tablet', price: 35, manufacturer: 'Bayer', description: 'Allergy medication', uses: ['Hay fever', 'Allergies'], sideEffects: ['Headache'], dosage: '1 tablet daily', precautions: ['Safe for most adults'], category: 'Allergy', prescriptionRequired: false, availability: 'In Stock', conditions: ['allergy', 'hay fever'], barcode: '8901000000092' },
  { name: 'Vitamin A', genericName: 'Retinol', brand: 'Aquasol A', strength: '50000 IU', form: 'Capsule', price: 40, manufacturer: 'USV', description: 'Vitamin A supplement', uses: ['Vitamin A deficiency', 'Eye health'], sideEffects: ['Nausea in high doses'], dosage: '1 capsule daily', precautions: ['Do not exceed dose'], category: 'Supplement', prescriptionRequired: false, availability: 'In Stock', conditions: ['vision', 'deficiency'], barcode: '8901000000093' },
  { name: 'Zinc Sulfate', genericName: 'Zinc Sulfate', brand: 'Zinconia', strength: '50mg', form: 'Tablet', price: 45, manufacturer: 'Zuventus', description: 'Zinc supplement', uses: ['Immunity', 'Diarrhea management'], sideEffects: ['Metallic taste'], dosage: '1 tablet daily', precautions: ['Take with food'], category: 'Supplement', prescriptionRequired: false, availability: 'In Stock', conditions: ['immunity', 'diarrhea'], barcode: '8901000000094' },
  { name: 'Albendazole', genericName: 'Albendazole', brand: 'Zentel', strength: '400mg', form: 'Tablet', price: 20, manufacturer: 'GSK', description: 'Deworming tablet', uses: ['Worm infections'], sideEffects: ['Stomach pain'], dosage: '1 tablet single dose', precautions: ['Chew the tablet well'], category: 'Anthelmintic', prescriptionRequired: true, availability: 'In Stock', conditions: ['worms'], barcode: '8901000000095' },
  { name: 'Ivermectin', genericName: 'Ivermectin', brand: 'Ivecop 12', strength: '12mg', form: 'Tablet', price: 35, manufacturer: 'Mankind', description: 'Anti-parasite medication', uses: ['Parasitic infections', 'Scabies'], sideEffects: ['Rash'], dosage: '1 tablet as prescribed', precautions: ['Take on empty stomach'], category: 'Anthelmintic', prescriptionRequired: true, availability: 'In Stock', conditions: ['scabies'], barcode: '8901000000096' },
  { name: 'Ascorbic Acid', genericName: 'Vitamin C', brand: 'Celin 500', strength: '500mg', form: 'Tablet', price: 22, manufacturer: 'Koye', description: 'Vitamin C chewable', uses: ['Immunity', 'Scurvy'], sideEffects: ['Heartburn'], dosage: '1 tablet daily', precautions: ['Chew before swallowing'], category: 'Supplement', prescriptionRequired: false, availability: 'In Stock', conditions: ['immunity'], barcode: '8901000000097' },
  { name: 'Lactic Acid Bacillus', genericName: 'Probiotics', brand: 'Sporlac DS', strength: 'Standard', form: 'Tablet', price: 55, manufacturer: 'Sanzyme', description: 'Probiotic supplement', uses: ['Diarrhea', 'Gut health'], sideEffects: ['Gas'], dosage: '1 tablet twice daily', precautions: ['Safe for regular use'], category: 'Supplement', prescriptionRequired: false, availability: 'In Stock', conditions: ['gut health', 'diarrhea'], barcode: '8901000000098' },
  { name: 'Gatifloxacin', genericName: 'Gatifloxacin', brand: 'Gatiquin', strength: '0.3%', form: 'Drops', price: 110, manufacturer: 'Cipla', description: 'Antibiotic eye drop', uses: ['Eye infection'], sideEffects: ['Stinging'], dosage: '1 drop 4 times daily', precautions: ['Remove lenses'], category: 'Ophthalmological', prescriptionRequired: true, availability: 'In Stock', conditions: ['eye infection'], barcode: '8901000000099' },
  { name: 'Hydrocortisone', genericName: 'Hydrocortisone', brand: 'Hisone', strength: '10mg', form: 'Tablet', price: 85, manufacturer: 'Samarth', description: 'Corticosteroid', uses: ['Inflammation', 'Allergies'], sideEffects: ['Weight gain'], dosage: 'As prescribed', precautions: ['Do not stop suddenly'], category: 'Steroid', prescriptionRequired: true, availability: 'In Stock', conditions: ['inflammation'], barcode: '8901000000100' },
  { name: 'Prednisolone', genericName: 'Prednisolone', brand: 'Wysolone', strength: '10mg', form: 'Tablet', price: 30, manufacturer: 'Pfizer', description: 'Oral steroid', uses: ['Asthma', 'Severe allergies'], sideEffects: ['Mood swings'], dosage: '1 tablet daily', precautions: ['Take with food'], category: 'Steroid', prescriptionRequired: true, availability: 'In Stock', conditions: ['asthma', 'severe allergies'], barcode: '8901000000101' },
  { name: 'Deflazacort', genericName: 'Deflazacort', brand: 'Defza 6', strength: '6mg', form: 'Tablet', price: 95, manufacturer: 'Mankind', description: 'Steroid for inflammation', uses: ['Inflammation', 'Autoimmune disease'], sideEffects: ['Weight gain'], dosage: '1 tablet daily', precautions: ['Monitor blood sugar'], category: 'Steroid', prescriptionRequired: true, availability: 'In Stock', conditions: ['inflammation'], barcode: '8901000000102' }
];

const dbPath = path.join(__dirname, 'lib', 'medicine-database.ts');
let content = fs.readFileSync(dbPath, 'utf8');

// Find highest ID
const idMatches = [...content.matchAll(/id:\s*"(\d+)"/g)];
let maxId = 0;
if (idMatches.length > 0) {
  maxId = Math.max(...idMatches.map(m => parseInt(m[1], 10)));
}

// Generate the new items string
const newItemsStr = newMedicines.map((m, idx) => {
  return `  {
    id: "${maxId + idx + 1}",
    name: "${m.name}",
    genericName: "${m.genericName}",
    brand: "${m.brand}",
    strength: "${m.strength}",
    form: "${m.form}",
    price: ${m.price},
    manufacturer: "${m.manufacturer}",
    description: "${m.description}",
    uses: ${JSON.stringify(m.uses)},
    sideEffects: ${JSON.stringify(m.sideEffects)},
    dosage: "${m.dosage}",
    precautions: ${JSON.stringify(m.precautions)},
    category: "${m.category}",
    prescriptionRequired: ${m.prescriptionRequired},
    availability: "${m.availability}",
    conditions: ${JSON.stringify(m.conditions)},
    barcode: "${m.barcode}"
  }`;
}).join(',\n');

const arrayEndIndex = content.lastIndexOf('];');
if (arrayEndIndex !== -1) {
  content = content.slice(0, arrayEndIndex) + ',\n  // Automatically Added Extended Database 2\n' + newItemsStr + '\n' + content.slice(arrayEndIndex);
  fs.writeFileSync(dbPath, content, 'utf8');
  console.log('Successfully added ' + newMedicines.length + ' extra medicines. New max ID is ' + (maxId + newMedicines.length));
} else {
  console.error("Could not find the end of medicineDatabase array.");
}
