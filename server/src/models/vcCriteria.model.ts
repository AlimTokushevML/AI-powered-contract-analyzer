import mongoose, { Document, Schema } from "mongoose";

export interface IVCCriteria extends Document {
  userId: mongoose.Types.ObjectId;
  fundName: string;
  preferredSectors: string[];
  avoidedSectors: string[];
  stages: string[];
  minCheckSize: number;
  maxCheckSize: number;
  geographicFocus: string[];
  keyFocusAreas: string;
  dealBreakers: string;
  customEvaluationCriteria: {
    question: string;
    importance: "Critical" | "Important" | "Nice to have";
  }[];
  criteriaWeights: {
    marketSize: number;
    team: number;
    traction: number;
    product: number;
    businessModel: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

const VCCriteriaSchema = new Schema<IVCCriteria>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, // One criteria per user
    },
    fundName: {
      type: String,
      required: true,
    },
    preferredSectors: {
      type: [String],
      default: [],
    },
    avoidedSectors: {
      type: [String],
      default: [],
    },
    stages: {
      type: [String],
      default: [],
    },
    minCheckSize: {
      type: Number,
      default: 0,
    },
    maxCheckSize: {
      type: Number,
      default: 0,
    },
    geographicFocus: {
      type: [String],
      default: [],
    },
    keyFocusAreas: {
      type: String,
      default: "",
    },
    dealBreakers: {
      type: String,
      default: "",
    },
    customEvaluationCriteria: [
      {
        question: { type: String, required: true },
        importance: {
          type: String,
          enum: ["Critical", "Important", "Nice to have"],
          default: "Important",
        },
      },
    ],
    criteriaWeights: {
      marketSize: { type: Number, min: 1, max: 10, default: 5 },
      team: { type: Number, min: 1, max: 10, default: 5 },
      traction: { type: Number, min: 1, max: 10, default: 5 },
      product: { type: Number, min: 1, max: 10, default: 5 },
      businessModel: { type: Number, min: 1, max: 10, default: 5 },
    },
  },
  { timestamps: true }
);

// Index for fast user lookups
VCCriteriaSchema.index({ userId: 1 });

export default mongoose.model<IVCCriteria>("VCCriteria", VCCriteriaSchema);