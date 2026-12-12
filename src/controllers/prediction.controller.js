const predictionService = require("../services/prediction.service");

function health(req, res) {
  res.status(200).json({
    status: "ok",
    service: "prediction-service"
  });
}

function ready(req, res) {
  if (!predictionService.isReady()) {
    return res.status(503).json({
      ready: false,
      modelVersion: predictionService.MODEL_VERSION,
      message: "Model is not ready"
    });
  }

  res.status(200).json({
    ready: true,
    modelVersion: predictionService.MODEL_VERSION
  });
}

// Consultar características
function getFeatures(req, res) {
  res.json({
    features: predictionService.getFeatures()
  });
}

// Procesar petición de predicción
async function predict(req, res) {
  try {
    if (!predictionService.isReady()) {
      return res.status(503).json({
        error: "Model is not ready",
        modelVersion: predictionService.MODEL_VERSION
      });
    }

    const { features, meta } = req.body || {};
    const prediccion =
      await predictionService.predict(features, meta);

    res.status(201).json(prediccion);
  } catch (error) {
    console.error(error);

    res.status(error.status || 500).json({
      error: error.status === 400
        ? error.message
        : "Error al ejecutar la predicción"
    });
  }
}

module.exports = {
  health,
  ready,
  getFeatures,
  predict
};
