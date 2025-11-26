const fs = require("fs");
const path = require("path");
const PizZip = require("pizzip");
const Docxtemplater = require("docxtemplater");
const { obtenerConfiguracionInstitucion, esInstitucionValida } = require("../config/config");

/**
 * Función para generar un informe Word basado en los datos del paciente.
 * Ahora soporta múltiples instituciones con diferentes plantillas.
 * @param {Object} paciente - Objeto con los datos del paciente.
 * @param {string} institucionId - ID de la institución (consultoriosMedicos o vitalNorte).
 * @returns {Buffer} - Archivo Word generado en buffer.
 */
function generarInforme(paciente, institucionId = 'consultoriosMedicos') {
    try {
        console.log(`📥 Generando informe Word para institución: ${institucionId}...`);

        // 📌 1. Validar que la institución sea válida
        if (!esInstitucionValida(institucionId)) {
            throw new Error(`Institución no válida: ${institucionId}`);
        }

        // 📌 2. Obtener la configuración de la institución
        const configInstitucion = obtenerConfiguracionInstitucion(institucionId);
        
        // 📌 3. Determinar qué plantilla usar según las horas de estudio
        const HORAS_MINIMAS = 18;
        const usarPlantillaFaltaInfo = paciente.duracionHoras < HORAS_MINIMAS;
        const plantillaAUsar = usarPlantillaFaltaInfo 
            ? configInstitucion.plantillaFaltaInfo 
            : configInstitucion.plantilla;

        console.log(`🏥 Institución: ${configInstitucion.nombre}`);
        console.log(`⏱️ Horas de estudio: ${paciente.duracionHoras}`);
        console.log(`📄 Usando plantilla: ${plantillaAUsar} ${usarPlantillaFaltaInfo ? '(Horas insuficientes)' : '(Normal)'}`);

        // 📌 4. Cargar la plantilla Word correspondiente desde memoria
        const templatePath = path.join(__dirname, "../templates", plantillaAUsar);

        // Verificar que la plantilla existe
        if (!fs.existsSync(templatePath)) {
            throw new Error(`Plantilla no encontrada: ${templatePath}`);
        }

        const content = fs.readFileSync(templatePath, "binary");
        const zip = new PizZip(content);
        const doc = new Docxtemplater(zip, { paragraphLoop: true, linebreaks: true });

        // 📌 5. Función helper para manejar valores undefined/null
        /**
         * Convierte valores undefined, null o vacíos en un guion "-"
         * @param {*} valor - Valor a validar
         * @param {string} valorPorDefecto - Valor por defecto si es undefined/null (default: "-")
         * @returns {string} - Valor limpio o guion
         */
        const limpiarValor = (valor, valorPorDefecto = "-") => {
            // Si el valor es undefined, null, o string vacío, retornar guion
            if (valor === undefined || valor === null || valor === "") {
                return valorPorDefecto;
            }
            // Si es un número (incluyendo 0), convertir a string
            if (typeof valor === "number") {
                return valor.toString();
            }
            // Retornar el valor como está
            return valor;
        };

        // 📌 6. Definir los valores a reemplazar según el tipo de plantilla
        let reemplazos;

        if (usarPlantillaFaltaInfo) {
            // Solo datos básicos para plantilla de horas insuficientes
            reemplazos = {
                NOMBRE: limpiarValor(paciente.nombre),
                EDAD: limpiarValor(paciente.edad),
                FECHA: limpiarValor(paciente.fechaFormateada),
                HORAS: limpiarValor(paciente.duracionHoras),
            };
            console.log("📋 Usando plantilla simplificada (horas insuficientes)");
        } else {
            // Todos los datos para plantilla normal con análisis completo
            reemplazos = {
                NOMBRE: limpiarValor(paciente.nombre),
                EDAD: limpiarValor(paciente.edad),
                FECHA: limpiarValor(paciente.fechaFormateada),
                HORAS: limpiarValor(paciente.duracionHoras),
                MEDICIONES_DIURNAS: limpiarValor(paciente.medicionesDiurnas),
                MEDICIONES_NOCTURNAS: limpiarValor(paciente.medicionesNocturnas),
                PRESION_PROMEDIO: limpiarValor(paciente.todasLasMediasPA),
                PRESION_DIURNA: limpiarValor(paciente.mediasPADia),
                PRESION_NOCTURNA: limpiarValor(paciente.mediasPANoche),
                PRESION_DIURNA_SISTOLICA: limpiarValor(paciente.valorCargaPADia?.SYS),
                PRESION_DIURNA_DIASTOLICA: limpiarValor(paciente.valorCargaPADia?.DIA),
                PRESION_NOCTURNA_SISTOLICA: limpiarValor(paciente.valorCargaPANoche?.SYS),
                PRESION_NOCTURNA_DIASTOLICA: limpiarValor(paciente.valorCargaPANoche?.DIA),
                PRESION_PULSO_D: limpiarValor(paciente.presionPulsoD),
                PATRON_DIPPER_D: limpiarValor(paciente.dipperD),
                PRESION_ARTERIAL: limpiarValor(paciente.clasificacionPA),
                PATRON_DIPPER_C: limpiarValor(paciente.dipperC),
                PRESION_PULSO_C: limpiarValor(paciente.presionPulsoC),
            };
            console.log("📋 Usando plantilla completa con análisis");
        }

        console.log("🔍 Variables enviadas al Word:", JSON.stringify(reemplazos, null, 2));

        // 📌 7. Aplicar los reemplazos en la plantilla
        doc.render(reemplazos);

        // 📌 8. Generar el archivo en memoria como Buffer
        const buffer = doc.getZip().generate({ type: "nodebuffer" });

        console.log(`✅ Informe generado en memoria correctamente usando ${plantillaAUsar}.`);

        // 📌 9. Retornar el buffer para ser usado en la respuesta HTTP
        return buffer;

    } catch (error) {
        console.error("❌ Error al generar el informe:", error);
        throw new Error("Error al generar el informe.");
    }
}
module.exports = { generarInforme };
