const express = require("express");
const router = express.Router();
const multer = require("multer");
const { extraerDatosPDF } = require("../functions/pdfExtractor");

// Configurar multer para manejar archivos en memoria
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

/**
 * 📤 Ruta para subir y procesar el PDF
 */
router.post("/upload-pdf", upload.single("pdfFile"), async (req, res) => {
    try {
        console.log("📥 Recibiendo PDF...");

        if (!req.file) {
            return res.status(400).json({ success: false, message: "No se recibió ningún archivo PDF." });
        }

        // Extraer datos del PDF
        const paciente = await extraerDatosPDF(req.file.buffer);

        console.log("✅ PDF procesado correctamente.");
        res.json({ success: true, data: paciente });

    } catch (error) {
        console.error("❌ Error al procesar el PDF:", error);
        res.status(500).json({ success: false, message: "Error al procesar el PDF." });
    }
});

module.exports = router;
