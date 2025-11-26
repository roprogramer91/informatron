const express = require("express"); // Git test
const cors = require("cors");

const informeRoutes = require("./routes/informeRoutes");
const pdfRoutes = require("./routes/pdfRoutes");
const medicionesRoutes = require("./routes/medicionesRoutes");

const app = express();
const port = process.env.PORT || 3000;

// 🌐 Configuración CORS para Railway
app.use(cors({
    origin: [
        'https://informesgeneradorapi-production-e182.up.railway.app', // Frontend Railway
        'https://informesgenerador.roprogrammer.online', // Hostinger (si lo usas)
        'http://localhost:8080', // Desarrollo local
        'http://localhost:5500', // Live Server
        'http://127.0.0.1:5500', // Live Server IP
        'http://localhost:3000', // Mismo puerto
    ],
    credentials: true,
    exposedHeaders: ["Content-Disposition"],
}));
app.use(express.json());

// Importar rutas
app.use("/api", pdfRoutes);

app.use("/api", informeRoutes);

app.use("/api",medicionesRoutes);


// Iniciar el servidor
app.listen(port, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${port}`);
});


app.get("/test", async (req, res) => {
    console.log("Servidor funcionando");
    res.send("✅ El servidor está corriendo correctamente.");
});
