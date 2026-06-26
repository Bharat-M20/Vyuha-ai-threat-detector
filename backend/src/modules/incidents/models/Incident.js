import mongoose from "mongoose";

const incidentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    incidentType: {
      type: String,
      required: true,
    },

    severity: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH"],
      default: "LOW",
    },

    description: {
      type: String,
      required: true,
    },

    responseAction: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["OPEN", "RESOLVED"],
      default: "OPEN",
    },
  },
  {
    timestamps: true,
  }
);

const Incident = mongoose.model(
  "Incident",
  incidentSchema
);

export default Incident;