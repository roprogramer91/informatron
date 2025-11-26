const pdfParse = require('pdf-parse');
const fs = require('fs');

const dataBuffer = fs.readFileSync('../BARRIOS ANTONIA-P.pdf');

pdfParse(dataBuffer).then(data => {
    console.log('=== TEXTO COMPLETO DEL PDF ===');
    console.log(data.text);
    console.log('\n=== FIN DEL TEXTO ===');
}).catch(err => {
    console.error('Error:', err);
});
