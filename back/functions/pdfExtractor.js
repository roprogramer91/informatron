const pdfParse = require("pdf-parse");
const { ajustarHoraDuracion, clasificarPresionArterial, calcularPatronDipper, calcularPresionPulso, clasificarPresionPulsoTexto, evaluarRiesgoCardiovascular, obtenerDescripcionPatronDipper } = require("./calculations");

/**
 * 📌 Función para extraer datos del PDF del MAPA
 * @param {Buffer} pdfBuffer - Buffer del archivo PDF
 * @returns {Object} - Datos extraídos del PDF
 */
async function extraerDatosPDF(pdfBuffer) {
    try {
        console.log("📄 Extrayendo datos del PDF...");
        
        const data = await pdfParse(pdfBuffer);
        const texto = data.text;

        console.log("📝 Texto extraído del PDF (primeros 500 caracteres):");
        console.log(texto.substring(0, 500));

        // 📌 Extraer datos del paciente
        // Regex mejorado para capturar nombres con caracteres especiales (Ñ, tildes)
        // Intenta capturar "Nombre paciente: VILLAFAÑE..." o formatos similares
        const nombreMatch = texto.match(/Nombre paciente:(.+)/i) || 
                           texto.match(/Nombre:\s*(.+)/i) ||
                           texto.match(/([A-ZÑÁÉÍÓÚ\s]+)\s+ID [Pp]aciente/);
                           
        let nombre = null;
        if (nombreMatch) {
            // Limpiamos el nombre
            let rawName = nombreMatch[1] || nombreMatch[0]; // Fallback para el tercer regex
            // Si capturó todo el bloque en el tercer regex, lo limpiamos
            if (rawName.includes("ID")) {
                rawName = rawName.split("ID")[0];
            }
            // Reemplazar saltos de línea con espacios y eliminar espacios múltiples
            nombre = rawName.replace("Nombre paciente:", "")
                           .replace(/\n/g, " ")  // Reemplazar saltos de línea por espacio
                           .replace(/\s+/g, " ") // Reemplazar múltiples espacios por uno solo
                           .trim();
        }
        
        const edad = extraerCampo(texto, /Edad:\s*(\d+)/i);
        
        // Fecha: buscar después de "Fin prueba:"
        let fecha = null;
        const finPruebaIndex = texto.indexOf('Fin prueba:');
        if (finPruebaIndex !== -1) {
            const textoDesdeFinPrueba = texto.substring(finPruebaIndex, finPruebaIndex + 200);
            const fechaMatch = textoDesdeFinPrueba.match(/(\d{4})\/(\d{2})\/(\d{2})\s+\d{2}:\d{2}/);
            if (fechaMatch) {
                const year = fechaMatch[1];
                const month = fechaMatch[2];
                const day = fechaMatch[3];
                fecha = `${day}/${month}/${year}`;
                console.log(`📅 Fecha extraída: ${fecha} (de Fin prueba)`);
            }
        }
        
        if (!fecha) {
            console.log("⚠️ No se pudo extraer la fecha de Fin prueba");
        }
        
        const duracion = extraerCampo(texto, /Duración:\s*(\d+H\d+M)/i);
        const duracionHoras = ajustarHoraDuracion(duracion);

        // 📌 Las mediciones vienen del frontend
        const medicionesDiurnas = 0;
        const medicionesNocturnas = 0;

        // 📌 Extraer presiones arteriales
        const todasLasMediasPA = extraerCampo(texto, /Todas las medias PA:\s*(\d+\/\d+mmHg)/i);
        const mediasPADia = extraerCampo(texto, /Medias PA dia:\s*(\d+\/\d+mmHg)/i) || 
                           extraerCampo(texto, /Medias PA día:\s*(\d+\/\d+mmHg)/i);
        const mediasPANoche = extraerCampo(texto, /Medias PA noche:\s*(\d+\/\d+mmHg)/i);

        // 📌 Extraer valores de carga PA
        let valorCargaPADia = { SYS: "-", DIA: "-" };
        let valorCargaPANoche = { SYS: "-", DIA: "-" };
        
        const cargaDiaMatch = texto.match(/SYS\(>135mmHg\)\s*(\d+\.?\d*)%.*?DIA\(>85mmHg\)\s*(\d+\.?\d*)%/is);
        if (cargaDiaMatch) {
            valorCargaPADia = { SYS: `${cargaDiaMatch[1]}%`, DIA: `${cargaDiaMatch[2]}%` };
        }
        
        const cargaNocheMatch = texto.match(/SYS\(>120mmHg\)\s*(\d+\.?\d*)%.*?DIA\(>70mmHg\)\s*(\d+\.?\d*)%/is);
        if (cargaNocheMatch) {
            valorCargaPANoche = { SYS: `${cargaNocheMatch[1]}%`, DIA: `${cargaNocheMatch[2]}%` };
        }

        // 📌 Calcular métricas derivadas
        const mediasPADiaParsed = parsearPresion(mediasPADia);
        const mediasPANocheParsed = parsearPresion(mediasPANoche);
        const todasLasMediasPAParsed = parsearPresion(todasLasMediasPA);

        // 1. Calcular Presión de Pulso (PP) usando el PROMEDIO DE 24 HORAS
        const ppValor = calcularPresionPulso(todasLasMediasPAParsed?.sistolica, todasLasMediasPAParsed?.diastolica);
        
        // Generar textos para el informe
        const presionPulsoD = ppValor ? `Promedio de la presión de pulso ${ppValor} mmHg.` : "-"; 
        const presionPulsoCTexto = clasificarPresionPulsoTexto(ppValor);

        // 2. Calcular Patrón Dipper
        const caidaNocturna = mediasPADiaParsed && mediasPANocheParsed 
            ? ((mediasPADiaParsed.sistolica - mediasPANocheParsed.sistolica) / mediasPADiaParsed.sistolica) * 100
            : null;

        const dipperClasificacion = calcularPatronDipper(caidaNocturna);
        const dipperD = obtenerDescripcionPatronDipper(dipperClasificacion);
        const dipperC = `Patrón ${dipperClasificacion.split(" (")[0]}.`;

        // 3. Clasificar presión arterial
        const clasificacionPA = clasificarPresionArterial(
            mediasPADiaParsed?.sistolica,
            mediasPADiaParsed?.diastolica
        );

        // 4. Evaluar riesgo cardiovascular
        const riesgoCV = evaluarRiesgoCardiovascular(clasificacionPA, dipperClasificacion, ppValor);

        // Combinar Presión de Pulso Conclusión + Riesgo
        const presionPulsoC = `${presionPulsoCTexto}. ${riesgoCV}`.trim();

        const paciente = {
            nombre,
            edad,
            fechaFormateada: fecha,
            duracionHoras,
            medicionesDiurnas,
            medicionesNocturnas,
            todasLasMediasPA,
            mediasPADia,
            mediasPANoche,
            valorCargaPADia,
            valorCargaPANoche,
            presionPulsoD,
            presionPulsoC,
            dipperD,
            dipperC,
            clasificacionPA
        };

        console.log("✅ Datos extraídos correctamente:", paciente);
        return paciente;

    } catch (error) {
        console.error("❌ Error al extraer datos del PDF:", error);
        throw new Error("Error al procesar el PDF.");
    }
}

/**
 * Helper: Extraer un campo del texto usando regex
 */
function extraerCampo(texto, regex) {
    const match = texto.match(regex);
    return match ? match[1].trim() : null;
}

/**
 * Helper: Parsear valores de carga PA (formato: "SYS: X%, DIA: Y%")
 */
function parsearCargaPA(texto) {
    if (!texto) return { SYS: "-", DIA: "-" };
    
    const sysMatch = texto.match(/SYS:\s*(\d+)%/i);
    const diaMatch = texto.match(/DIA:\s*(\d+)%/i);
    
    return {
        SYS: sysMatch ? `${sysMatch[1]}%` : "-",
        DIA: diaMatch ? `${diaMatch[1]}%` : "-"
    };
}

/**
 * Helper: Parsear presión arterial (formato: "120/80")
 */
function parsearPresion(texto) {
    if (!texto) return null;
    
    const match = texto.match(/(\d+)\/(\d+)/);
    if (!match) return null;
    
    return {
        sistolica: parseInt(match[1], 10),
        diastolica: parseInt(match[2], 10)
    };
}

module.exports = { extraerDatosPDF };
