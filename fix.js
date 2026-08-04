const fs = require('fs');
const path = require('path');

let content = fs.readFileSync('gen_meds.js', 'utf8');
content = content.replace(/'Dr\. Reddy\\\\'s'/g, '"Dr. Reddy\'s"');
content = content.replace(/'Women\\\\'s Health'/g, '"Women\'s Health"');
content = content.replace(/'Swimmer\\\\'s ear'/g, '"Swimmer\'s ear"');
content = content.replace(/'Athlete\\\\'s foot'/g, '"Athlete\'s foot"');
content = content.replace(/'Meniere\\\\'s disease'/g, '"Meniere\'s disease"');
fs.writeFileSync('gen_meds_fixed.js', content, 'utf8');
