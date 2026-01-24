import mongoose, { Document, Schema } from "mongoose";
export interface IPitchDeckAnalysis extends Document {
  userId: mongoose.Types.ObjectId;
  deckText: string;
  companyName?: string;
  sector?: string;
  
  // Investor requirement #2: Inputs section
  inputs: {
    deckSource?: string;
    dateReceived?: Date;
    slideCount?: number;
    fundCriteriaUsed?: string;
  };
  
  // Investor requirement #3: Missing Inputs (flagged first)
  missingInputs: {
    financial: string[];
    operational: string[];
    strategic: string[];
  };
  
  overview: {
    companyName?: string;
    sector?: string;
    product?: string;
    customerType?: string;
    revenueModel?: string;
    traction?: string;
    capitalNeed?: string;
    stage?: string;
    evidenceType?: "Evidence" | "Inference";
    slideReferences?: number[];
  };
  
  problemDefinition: {
    analysis: string;
    isRealAndUrgent: boolean | null;
    marketAcknowledgment: string;
    slideReferences?: number[];
    evidenceType?: "Evidence" | "Inference";
  };
  
  solution: {
    evaluation: string;
    isBetterThanStatusQuo: boolean | null;
    valueCreationMechanism: string;
    slideReferences?: number[];
    evidenceType?: "Evidence" | "Inference";
  };
  
  // Investor requirement #6: Bottom-up TAM validation
  marketAnalysis: {
    tam: string;
    sam: string;
    som: string;
    accessibility: string;
    tamCalculationMethod: "Bottom-up" | "Top-down" | "Not provided";
    tamDriverTree?: string;
    slideReferences?: number[];
  };
  
  // Investor requirement #7: Validation ranking
  validation: {
    level: "Paid usage" | "Pilots" | "LOIs" | "Surveys" | "None";
    proofProvided: boolean;
    validationStrength: "Strong" | "Moderate" | "Weak" | "None";
    details: string;
    slideReferences?: number[];
  };
  
  traction: {
    metrics: string[];
    gaps: string[];
    slideReferences?: number[];
  };
  
  // Investor requirement #8: Unit economics "compute or fail"
  businessModel: {
    contributionMargin?: string;
    paybackPeriod?: string;
    cacLtvRatio?: string;
    scalability: string;
    risks: string[];
    unitEconomicsComputable: boolean;
    missingForCalculation?: string[];
    slideReferences?: number[];
  };
  
  team: {
    assessment: string;
    founderMarketFit: boolean | null;
    keyStrengths: string[];
    keyWeaknesses: string[];
    slideReferences?: number[];
  };
  
  defensibility: {
    moats: string[];
    vulnerabilities: string[];
    slideReferences?: number[];
  };
  
  // Investor requirement #9: Expanded risk structure with mitigation
  risks: {
    tier1: {
      risk: string;
      severity: "High" | "Medium" | "Low";
      likelihood: "High" | "Medium" | "Low";
      impact: string;
      mitigation?: string;
      proofArtifactNeeded?: string;
    }[];
    tier2: {
      risk: string;
      severity: "High" | "Medium" | "Low";
      likelihood: "High" | "Medium" | "Low";
      impact: string;
      mitigation?: string;
      proofArtifactNeeded?: string;
    }[];
    tier3: {
      risk: string;
      severity: "High" | "Medium" | "Low";
      likelihood: "High" | "Medium" | "Low";
      impact: string;
      mitigation?: string;
      proofArtifactNeeded?: string;
    }[];
    tier4: {
      risk: string;
      severity: "High" | "Medium" | "Low";
      likelihood: "High" | "Medium" | "Low";
      impact: string;
      mitigation?: string;
      proofArtifactNeeded?: string;
    }[];
  };
  
  criteriaAlignment: {
    sectorMatch: boolean;
    stageMatch: boolean;
    checkSizeMatch: boolean;
    geographyMatch: boolean;
    dealBreakersTriggered: string[];
  };
  
  // UPDATED: Comprehensive fund alignment structure
  fundAlignment: {
    score: number;
    
    // Detailed criteria matching
    sectorAnalysis?: {
      startupSector: string;
      matches: boolean;
      reasoning: string;
    };
    
    stageAnalysis?: {
      startupStage: string;
      matches: boolean;
      reasoning: string;
    };
    
    checkSizeAnalysis?: {
      amountNeeded: string;
      withinRange: boolean;
      reasoning: string;
    };
    
    geographyAnalysis?: {
      startupGeography: string;
      matches: boolean;
      reasoning: string;
    };
    
    // What fits well
    strengths?: {
      criterion: string;
      howItFits: string;
      evidence: string;
    }[];
    
    // What doesn't fit
    gaps?: {
      criterion: string;
      howItFails: string;
      severity: "Critical" | "Moderate" | "Minor";
    }[];
    
    // Fund-specific risks
    fundSpecificRisks?: {
      risk: string;
      reasoning: string;
      impact: "High" | "Medium" | "Low";
    }[];
    
    // Custom criteria scores
    customCriteriaAnalysis?: {
      question: string;
      importance: "Critical" | "Important" | "Nice to have";
      score: number;
      assessment: string;
      meetsRequirement: boolean;
    }[];
    
    // Overall assessment
    summaryReport?: string;
    investmentRecommendation?: string;
    keyTakeaways?: string[];
    
    // Keep backward compatibility
    capitalEfficiency?: string;
    pathToCashFlow?: string;
    alignment?: string;
    slideReferences?: number[];
  };
  
  // Investor requirement #10: Use of funds to milestones
  useOfFunds: {
    clarity: string;
    milestones: string[];
    achievability: string;
    commentary: string;
    capitalToMilestones?: {
      amount: string;
      milestone: string;
      timeline: string;
      proofRequired: string;
    }[];
    slideReferences?: number[];
  };
  
  returnPotential: {
    potential10to20x: boolean | null;
    pathTo100MARR: string;
    timeToScale: string;
    exitScenarios: string[];
    slideReferences?: number[];
  };
  
  missingCriticalInfo: string[];
  dataQualityScore: number;
  
  // Investor requirement #10: Fixed IC Memo format
  icMemo: {
    verdict: "Strong Lead" | "Track" | "Pass";
    summary: string;
    strengths: {
      point: string;
      evidenceTag: "Evidence" | "Inference";
      slideReferences: number[];
    }[];
    weaknesses: string[];
    dataNeededForReconsideration: string[];
  };
  
  verdict: "Strong Lead" | "Track" | "Pass";
  recommendation: string;
  overallScore: number;
  
  aiModel: string;
  language: string;
  createdAt: Date;
  updatedAt: Date;
}

const PitchDeckAnalysisSchema = new Schema<IPitchDeckAnalysis>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    deckText: { type: String, required: true },
    companyName: String,
    sector: String,
    
    inputs: {
      deckSource: String,
      dateReceived: Date,
      slideCount: Number,
      fundCriteriaUsed: String,
    },
    
    missingInputs: {
      financial: { type: [String], default: [] },
      operational: { type: [String], default: [] },
      strategic: { type: [String], default: [] },
    },
    
    overview: {
      companyName: String,
      sector: String,
      product: String,
      customerType: String,
      revenueModel: String,
      traction: String,
      capitalNeed: String,
      stage: String,
      evidenceType: { type: String, enum: ["Evidence", "Inference"] },
      slideReferences: [Number],
    },
    
    problemDefinition: {
      analysis: { type: String, default: "" },
      isRealAndUrgent: { type: Schema.Types.Mixed, default: null },
      marketAcknowledgment: { type: String, default: "" },
      slideReferences: [Number],
      evidenceType: { type: String, enum: ["Evidence", "Inference"] },
    },
    
    solution: {
      evaluation: { type: String, default: "" },
      isBetterThanStatusQuo: { type: Schema.Types.Mixed, default: null },
      valueCreationMechanism: { type: String, default: "" },
      slideReferences: [Number],
      evidenceType: { type: String, enum: ["Evidence", "Inference"] },
    },
    
    marketAnalysis: {
      tam: { type: String, default: "" },
      sam: { type: String, default: "" },
      som: { type: String, default: "" },
      accessibility: { type: String, default: "" },
      tamCalculationMethod: { 
        type: String, 
        enum: ["Bottom-up", "Top-down", "Not provided"],
        default: "Not provided"
      },
      tamDriverTree: String,
      slideReferences: [Number],
    },
    
    validation: {
      level: { 
        type: String, 
        enum: ["Paid usage", "Pilots", "LOIs", "Surveys", "None"],
        default: "None"
      },
      proofProvided: { type: Boolean, default: false },
      validationStrength: {
        type: String,
        enum: ["Strong", "Moderate", "Weak", "None"],
        default: "None"
      },
      details: { type: String, default: "" },
      slideReferences: [Number],
    },
    
    traction: {
      metrics: { type: [String], default: [] },
      gaps: { type: [String], default: [] },
      slideReferences: [Number],
    },
    
    businessModel: {
      contributionMargin: String,
      paybackPeriod: String,
      cacLtvRatio: String,
      scalability: { type: String, default: "" },
      risks: { type: [String], default: [] },
      unitEconomicsComputable: { type: Boolean, default: false },
      missingForCalculation: [String],
      slideReferences: [Number],
    },
    
    team: {
      assessment: { type: String, default: "" },
      founderMarketFit: { type: Schema.Types.Mixed, default: null },
      keyStrengths: { type: [String], default: [] },
      keyWeaknesses: { type: [String], default: [] },
      slideReferences: [Number],
    },
    
    defensibility: {
      moats: { type: [String], default: [] },
      vulnerabilities: { type: [String], default: [] },
      slideReferences: [Number],
    },
    
    risks: {
      tier1: [{
        risk: String,
        severity: { type: String, enum: ["High", "Medium", "Low"] },
        likelihood: { type: String, enum: ["High", "Medium", "Low"] },
        impact: String,
        mitigation: String,
        proofArtifactNeeded: String,
      }],
      tier2: [{
        risk: String,
        severity: { type: String, enum: ["High", "Medium", "Low"] },
        likelihood: { type: String, enum: ["High", "Medium", "Low"] },
        impact: String,
        mitigation: String,
        proofArtifactNeeded: String,
      }],
      tier3: [{
        risk: String,
        severity: { type: String, enum: ["High", "Medium", "Low"] },
        likelihood: { type: String, enum: ["High", "Medium", "Low"] },
        impact: String,
        mitigation: String,
        proofArtifactNeeded: String,
      }],
      tier4: [{
        risk: String,
        severity: { type: String, enum: ["High", "Medium", "Low"] },
        likelihood: { type: String, enum: ["High", "Medium", "Low"] },
        impact: String,
        mitigation: String,
        proofArtifactNeeded: String,
      }],
    },
    
    criteriaAlignment: {
      sectorMatch: { type: Boolean, default: false },
      stageMatch: { type: Boolean, default: false },
      checkSizeMatch: { type: Boolean, default: false },
      geographyMatch: { type: Boolean, default: false },
      dealBreakersTriggered: { type: [String], default: [] },
    },
    
    // UPDATED: Comprehensive fund alignment schema
    fundAlignment: {
      score: { type: Number, default: 0 },
      
      sectorAnalysis: {
        startupSector: String,
        matches: Boolean,
        reasoning: String,
      },
      
      stageAnalysis: {
        startupStage: String,
        matches: Boolean,
        reasoning: String,
      },
      
      checkSizeAnalysis: {
        amountNeeded: String,
        withinRange: Boolean,
        reasoning: String,
      },
      
      geographyAnalysis: {
        startupGeography: String,
        matches: Boolean,
        reasoning: String,
      },
      
      strengths: [{
        criterion: String,
        howItFits: String,
        evidence: String,
      }],
      
      gaps: [{
        criterion: String,
        howItFails: String,
        severity: { type: String, enum: ["Critical", "Moderate", "Minor"] },
      }],
      
      fundSpecificRisks: [{
        risk: String,
        reasoning: String,
        impact: { type: String, enum: ["High", "Medium", "Low"] },
      }],
      
      customCriteriaAnalysis: [{
        question: String,
        importance: { type: String, enum: ["Critical", "Important", "Nice to have", "High", "Medium", "Low"] },
        score: Number,
        assessment: String,
        meetsRequirement: Boolean,
      }],
      
      summaryReport: String,
      investmentRecommendation: String,
      keyTakeaways: [String],
      
      // Keep backward compatibility
      capitalEfficiency: String,
      pathToCashFlow: String,
      alignment: String,
      slideReferences: [Number],
    },
    
    useOfFunds: {
      clarity: { type: String, default: "" },
      milestones: { type: [String], default: [] },
      achievability: { type: String, default: "" },
      commentary: { type: String, default: "" },
      capitalToMilestones: [{
        amount: String,
        milestone: String,
        timeline: String,
        proofRequired: String,
      }],
      slideReferences: [Number],
    },
    
    returnPotential: {
      potential10to20x: { type: Schema.Types.Mixed, default: null },
      pathTo100MARR: { type: String, default: "" },
      timeToScale: { type: String, default: "" },
      exitScenarios: { type: [String], default: [] },
      slideReferences: [Number],
    },
    
    missingCriticalInfo: {
      type: [String],
      required: true,
      default: []
    },
    dataQualityScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      default: 0
    },
    
    icMemo: {
      verdict: { 
        type: String, 
        enum: ["Strong Lead", "Track", "Pass"],
        required: true,
        default: "Pass"
      },
      summary: { type: String, default: "" },
      strengths: [{
        point: String,
        evidenceTag: { type: String, enum: ["Evidence", "Inference"] },
        slideReferences: [Number],
      }],
      weaknesses: { type: [String], default: [] },
      dataNeededForReconsideration: { type: [String], default: [] },
    },
    
    verdict: { 
      type: String, 
      enum: ["Strong Lead", "Track", "Pass"],
      required: true,
      default: "Pass"
    },
    recommendation: { type: String, required: true, default: "" },
    overallScore: { type: Number, required: true, min: 0, max: 100, default: 0 },
    
    aiModel: { type: String, default: "gpt-3.5-turbo-16k" },
    language: { type: String, default: "en" },
  },
  { timestamps: true }
);

// Indexes for better query performance
PitchDeckAnalysisSchema.index({ userId: 1, createdAt: -1 });
PitchDeckAnalysisSchema.index({ verdict: 1 });
PitchDeckAnalysisSchema.index({ sector: 1 });

export default mongoose.model<IPitchDeckAnalysis>("PitchDeckAnalysis", PitchDeckAnalysisSchema);