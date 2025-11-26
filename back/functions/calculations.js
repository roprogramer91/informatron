/**
 * 📌 Cálculo de la clasificación de la presión arterial según AHA 2025
 * @param {number} sistolica - Presión arterial sistólica (PAS).
 * @param {number} diastolica - Presión arterial diastólica (PAD).
 * @returns {string} - Clasificación de la presión arterial.
 */
function clasificarPresionArterial(sistolica, diastolica) {
    if (!sistolica || !diastolica) return "Datos insuficientes para clasificar la presión arterial.";

    // Normal: PAS <120 mmHg y PAD <80 mmHg
    if (sistolica < 120 && diastolica < 80) {
        return "Presión arterial Normal";
    } 
    // Elevada: PAS 120-129 mmHg y PAD <80 mmHg
    else if (sistolica >= 120 && sistolica <= 129 && diastolica < 80) {
        return "Presión arterial Elevada";
    } 
    // Hipertensión Nivel 1: PAS 130-139 mmHg o PAD 80-89 mmHg
    else if ((sistolica >= 130 && sistolica <= 139) || (diastolica >= 80 && diastolica <= 89)) {
        return "Hipertensión Nivel 1";
    } 
    // Hipertensión Nivel 2: PAS ≥140 mmHg o PAD ≥90 mmHg
    else if (sistolica >= 140 || diastolica >= 90) {
        return "Hipertensión Nivel 2";
    } 
    else {
        return "Clasificación no encontrada.";
    }
}

/**
 * 📌 Ajusta la hora de la duración redondeando según los minutos.
 * Limita el máximo a 24 horas.
 * @param {string} duracion - Duración en formato "HHHMM" (ej: "22H57M")
 * @returns {number} - Hora ajustada (ej: 23 si minutos > 30), máximo 24
 */
function ajustarHoraDuracion(duracion) {
    if (!duracion) return null;

    // Extraer horas y minutos del formato "22H57M"
    const match = duracion.match(/(\d+)H(\d+)M/);
    if (!match) return null; // Si el formato no coincide, retornamos null

    let horas = parseInt(match[1], 10);
    let minutos = parseInt(match[2], 10);

    // Si los minutos son mayores a 30, aumentamos la hora en 1
    if (minutos > 30) {
        horas += 1;
    }

    // Limitar a un máximo de 24 horas
    if (horas > 24) {
        horas = 24;
    }

    return horas;
}

/**
 * 📌 Cálculo del patrón Dipper basado en la caída de presión nocturna
 * @param {number} caida - Porcentaje de caída de presión nocturna
 * @returns {string} - Clasificación del patrón Dipper
 */
function calcularPatronDipper(caida) {
    if (!caida) return "Datos insuficientes";

    if (caida >= 10 && caida <= 20) {
        return "Dipper (Normal)";
    } else if (caida > 20) {
        return "Extreme Dipper";
    } else if (caida > 0 && caida < 10) {
        return "Non-Dipper";
    } else if (caida <= 0) {
        return "Riser (Inverso)";
    }
    return "No clasificado";
}

/**
 * 📌 Obtiene la descripción completa del patrón Dipper
 * @param {string} tipo - Tipo de patrón (ej: "Dipper (Normal)")
 * @returns {string} - Descripción completa para el informe
 */
function obtenerDescripcionPatronDipper(tipo) {
    if (!tipo) return "Datos insuficientes.";
    
    if (tipo.includes("Dipper (Normal)") || tipo.includes("Extreme Dipper")) {
        return `Ritmo circadiano con disminución adecuada de la presión arterial sistólica durante la noche. Patrón ${tipo.split(" (")[0]}.`;
    } else if (tipo.includes("Non-Dipper")) {
        return `Ritmo circadiano sin disminución significativa de la presión arterial sistólica durante la noche. Patrón Non Dipper.`;
    } else if (tipo.includes("Riser")) {
        return `Ritmo circadiano con elevación paradójica de la presión arterial sistólica durante la noche. Patrón Riser.`;
    }
    return `Patrón ${tipo}.`;
}

/**
 * 📌 Cálculo de la presión de pulso
 * @param {number} sistolica - Presión arterial sistólica
 * @param {number} diastolica - Presión arterial diastólica
 * @returns {number} - Presión de pulso
 */
function calcularPresionPulso(sistolica, diastolica) {
    if (!sistolica || !diastolica) return null;
    return sistolica - diastolica;
}

/**
 * 📌 Clasifica la presión de pulso
 * @param {number} pp - Presión de pulso
 * @returns {string} - Texto descriptivo (ej: "Presión de pulso Elevada (54 mmHg)")
 */
function clasificarPresionPulsoTexto(pp) {
    if (!pp) return "";
    // Umbral común: > 50 mmHg se considera elevada en algunos contextos, o > 60 mmHg.
    // Basado en el ejemplo "Elevada (54 mmHg)", usaremos 50 como corte.
    if (pp > 50) {
        return `Presión de pulso Elevada (${pp} mmHg)`;
    } else {
        return `Presión de pulso Normal (${pp} mmHg)`;
    }
}

/**
 * 📌 Evalúa el riesgo cardiovascular adicional
 * @param {string} clasificacionPA - Clasificación de la PA
 * @param {string} patronDipper - Patrón Dipper
 * @param {number} pp - Presión de pulso
 * @returns {string} - Texto de riesgo o cadena vacía
 */
function evaluarRiesgoCardiovascular(clasificacionPA, patronDipper, pp) {
    // El riesgo adicional se señala si hay patrón no fisiológico (Non-Dipper/Riser)
    // o si la presión de pulso es elevada (>50).
    // La hipertensión per se ya se menciona en la línea anterior ("Examen compatible con..."),
    // por lo que no agrega este texto extra a menos que haya otros factores.
    const esNonDipperORiser = patronDipper && (patronDipper.includes("Non-Dipper") || patronDipper.includes("Riser"));
    const ppElevada = pp > 50;

    if (esNonDipperORiser || ppElevada) {
        return "Incremento del riesgo cardiovascular.";
    }
    return "";
}

module.exports = {
    clasificarPresionArterial,
    ajustarHoraDuracion,
    calcularPatronDipper,
    calcularPresionPulso,
    clasificarPresionPulsoTexto,
    evaluarRiesgoCardiovascular,
    obtenerDescripcionPatronDipper
};
