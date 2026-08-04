const fs = require('fs');
let c = fs.readFileSync('gen_meds.js', 'utf8');
c = c.replace(/\\+'/g, ""); // Just remove the escaped quote to avoid parsing issues, so athlete\\'s becomes athletes.
// Wait, actually I can just do:
c = c.replace(/Dr\. Reddy\\+'s/g, 'Dr. Reddys');
c = c.replace(/Women\\+'s/g, 'Womens');
c = c.replace(/Swimmer\\+'s/g, 'Swimmers');
c = c.replace(/Athlete\\+'s/g, 'Athletes');
c = c.replace(/Meniere\\+'s/g, 'Menieres');
c = c.replace(/athlete\\+'s/g, 'athletes');
fs.writeFileSync('gen_meds_fixed2.js', c, 'utf8');
