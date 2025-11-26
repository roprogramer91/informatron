const express = require("express");
const router = express.Router();
const { clasificarPresionArterial, calcularPatronDipper, calcularPresionPulso } = require("../functions/calculations");

/**
 * 📊 Ruta para actualizar mediciones y recalcular datos
 */
router.post("/actualizar-mediciones", async (req, res) => {
    try {
        console.log("🔄 Actualizando mediciones...");

        const { paciente } = req.body;

        if (!paciente) {
            return res.status(400).json({ success: false, message: "Datos del paciente no proporcionados." });
        }

        // Las mediciones vienen del frontend, simplemente las retornamos actualizadas
        // El frontend ya actualizó pacienteData.medicionesDiurnas y pacienteData.medicionesNocturnas
        
        console.log("📊 Mediciones recibidas:", {
            diurnas: paciente.medicionesDiurnas,
            nocturnas: paciente.medicionesNocturnas
        });

        console.log("✅ Mediciones actualizadas correctamente.");
        res.json({ success: true, data: paciente });

    } catch (error) {
        console.error("❌ Error al actualizar mediciones:", error);
        res.status(500).json({ success: false, message: "Error al actualizar mediciones." });
    }
});

module.exports = router;
