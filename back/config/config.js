// 📂 config.js - Configuración de instituciones y plantillas

/**
 * Configuración centralizada para las instituciones médicas.
 * Cada institución tiene su propia plantilla de informe con logo personalizado.
 */

const INSTITUCIONES = {
    // 🏥 Consultorios Médicos
    consultoriosMedicos: {
        id: 'consultoriosMedicos',
        nombre: 'Consultorios Médicos',
        nombreCompleto: 'Consultorios Médicos',
        plantilla: 'PlantillaA.docx',
        plantillaFaltaInfo: 'PlantillaFaltaInfo-CM.docx',
        logo: 'consultorios_medicos.png',
        descripcion: 'Institución médica especializada en atención ambulatoria'
    },
    
    // 🏥 Vital Norte
    vitalNorte: {
        id: 'vitalNorte',
        nombre: 'Vital Norte',
        nombreCompleto: 'Vital Norte',
        plantilla: 'PlantillaB.docx',
        plantillaFaltaInfo: 'PlantillaFaltaInfo-VN.docx',
        logo: 'vital_norte.png',
        descripcion: 'Centro médico integral de atención primaria'
    }
};

/**
 * Obtiene la configuración de una institución por su ID
 * @param {string} institucionId - ID de la institución
 * @returns {Object|null} - Configuración de la institución o null si no existe
 */
function obtenerConfiguracionInstitucion(institucionId) {
    return INSTITUCIONES[institucionId] || null;
}

/**
 * Obtiene la lista de todas las instituciones disponibles
 * @returns {Array} - Array con todas las configuraciones de instituciones
 */
function obtenerTodasLasInstituciones() {
    return Object.values(INSTITUCIONES);
}

/**
 * Valida si un ID de institución es válido
 * @param {string} institucionId - ID de la institución a validar
 * @returns {boolean} - true si es válido, false si no
 */
function esInstitucionValida(institucionId) {
    return institucionId && INSTITUCIONES.hasOwnProperty(institucionId);
}

// Exportar configuración y funciones
module.exports = {
    INSTITUCIONES,
    obtenerConfiguracionInstitucion,
    obtenerTodasLasInstituciones,
    esInstitucionValida
};
