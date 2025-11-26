const express = require("express");
const router = express.Router();
const { generarInforme } = require("../functions/crearInforme");

/**
 * 📑 Ruta para generar el informe Word
 */
router.post("/generar-informe", async (req, res) => {
    try {
        console.log("📝 Generando informe...");

        const { paciente, institucion } = req.body;

        if (!paciente) {
            return res.status(400).json({ success: false, message: "Datos del paciente no proporcionados." });
        }

        // Validar que se haya seleccionado una institución
        if (!institucion) {
            return res.status(400).json({ success: false, message: "Institución no seleccionada." });
        }

        console.log(`🏥 Generando informe para institución: ${institucion}`);

        // Generar el informe Word
        const buffer = generarInforme(paciente, institucion);

        // Configurar el nombre del archivo
        const nombreArchivo = `Informe_${paciente.nombre || "Paciente"}.docx`;

        // Enviar el archivo como respuesta
        res.setHeader("Content-Disposition", `attachment; filename="${encodeURIComponent(nombreArchivo)}"`);
        res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
        res.send(buffer);

        console.log(`✅ Informe generado y enviado: ${nombreArchivo}`);

    } catch (error) {
        console.error("❌ Error al generar el informe:", error);
        res.status(500).json({ success: false, message: "Error al generar el informe." });
    }
});

module.exports = router;
