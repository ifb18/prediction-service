const mongoose = require("mongoose");

const predictionSchema = new mongoose.Schema({
  prediction: {
    type: Number,
    required: true
  },
  modelVersion: {
    type: String,
    required: true
  },
  latencyMs: {
    type: Number,
    required: true
  },
  dataId: {
    type: String
  },
  source: {
    type: String
  },
  correlationId: {
    type: String
  }
}, {
  timestamps: true,
  collection: "predictions"
});

module.exports = mongoose.model("Prediction", predictionSchema);
