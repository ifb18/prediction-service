const express = require("express");
const ort = require("onnxruntime-node");
const path = require("path");
const fs = require("fs");

const app = express();
app.use(express.json());

const PORT = 3002;
const modelPath = path.join(__dirname, "modelo", "modelo.onnx");
const normPath = path.join(__dirname, "modelo", "normalizacion.json");

// Cargar parámetros de normalización
const norm = JSON.parse(fs.readFileSync(normPath, "utf8"));

let session;

app.post("/predictions", async (req, res) => {
    try {
        const { features } = req.body || {};

        if (
            !Array.isArray(features) ||
            features.length !== norm.mean.length ||
            !features.every(v => typeof v === "number" && Number.isFinite(v))
        ) {
            return res.status(400).json({
                error: `Se esperan ${norm.mean.length} valores numéricos`,
                orden: norm.features
            });
        }

        const datos = features.map((valor, i) =>
            (valor - norm.mean[i]) / norm.scale[i]
        );

        const tensor = new ort.Tensor(
            "float32",
            Float32Array.from(datos),
            [1, datos.length]
        );

        const resultado = await session.run({
            [session.inputNames[0]]: tensor
        });

        const prediccion =
            resultado[session.outputNames[0]].data[0];

        res.json({
            prediction: prediccion
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Error al ejecutar la predicción"
        });
    }
});

app.get("/features", (req, res) => {
    res.json({
        features: norm.features
    });
});

async function iniciar() {
    session = await ort.InferenceSession.create(modelPath);

    console.log("Modelo ONNX cargado");
    console.log("Entrada:", session.inputNames);
    console.log("Salida:", session.outputNames);

    app.listen(PORT, () => {
        console.log(`Servidor en http://localhost:${PORT}`);
    });
}

iniciar().catch(error => {
    console.error("Error al cargar el modelo:", error);
    process.exit(1);
});