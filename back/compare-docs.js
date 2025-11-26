const fs = require('fs');
const PizZip = require('pizzip');
const Docxtemplater = require('docxtemplater');

console.log('=== INFORME CORRECTO ===\n');
try {
    const correctoContent = fs.readFileSync('../InformeCorrecto.docx', 'binary');
    const correctoZip = new PizZip(correctoContent);
    const correctoDoc = new Docxtemplater(correctoZip, { paragraphLoop: true, linebreaks: true });
    console.log(correctoDoc.getFullText().substring(0, 2000));
} catch (err) {
    console.error('Error leyendo correcto:', err.message);
}

console.log('\n\n=== INFORME INCORRECTO ===\n');
try {
    const incorrectoContent = fs.readFileSync('../InformeIncorrecto.docx', 'binary');
    const incorrectoZip = new PizZip(incorrectoContent);
    const incorrectoDoc = new Docxtemplater(incorrectoZip, { paragraphLoop: true, linebreaks: true });
    console.log(incorrectoDoc.getFullText().substring(0, 2000));
} catch (err) {
    console.error('Error leyendo incorrecto:', err.message);
}
