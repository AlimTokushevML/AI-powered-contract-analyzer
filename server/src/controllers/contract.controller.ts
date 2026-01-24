import { Request, Response } from "express";
import multer from "multer";
import { IUser } from "../models/user.model";
import {
  analyzePitchDeckWithAI,
  detectDeckType,
  extractTextFromPDF,
} from "../services/ai.services";
import { storeFile, deleteFile } from "../services/file-storage";
import PitchDeckAnalysis from "../models/pitchDeckAnalysis.model";
import VCCriteria from "../models/vcCriteria.model";
import mongoose from "mongoose";
import { isValidMongoId } from "../utils/mongoUtils";

const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(null, false);
      cb(new Error("Only pdf files are allowed"));
    }
  },
}).single("contract");

export const uploadMiddleware = upload;

// Helper function to sanitize AI response data to match schema
function sanitizeAnalysisData(analysis: any) {
  // Convert objects to strings where schema expects strings
  if (analysis.overview) {
    if (typeof analysis.overview.traction === 'object') {
      analysis.overview.traction = JSON.stringify(analysis.overview.traction);
    }
    if (typeof analysis.overview.sector === 'object') {
      analysis.overview.sector = JSON.stringify(analysis.overview.sector);
    }
    if (typeof analysis.overview.product === 'object') {
      analysis.overview.product = JSON.stringify(analysis.overview.product);
    }
  }
  
  // Sanitize any other potential object fields
  if (analysis.marketAnalysis) {
    ['tam', 'sam', 'som', 'accessibility'].forEach(field => {
      if (typeof analysis.marketAnalysis[field] === 'object') {
        analysis.marketAnalysis[field] = JSON.stringify(analysis.marketAnalysis[field]);
      }
    });
  }
  
  if (analysis.businessModel) {
    ['contributionMargin', 'paybackPeriod', 'cacLtvRatio', 'scalability'].forEach(field => {
      if (typeof analysis.businessModel[field] === 'object') {
        analysis.businessModel[field] = JSON.stringify(analysis.businessModel[field]);
      }
    });
  }
  
  return analysis;
}

export const detectAndConfirmContractType = async (
  req: Request,
  res: Response
) => {
  const user = req.user as IUser;

  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  try {
    const fileKey = `file:${user._id}:${Date.now()}`;
    storeFile(fileKey, req.file.buffer, 3600);

    const pdfText = await extractTextFromPDF(fileKey);
    const detectedType = await detectDeckType(pdfText);

    deleteFile(fileKey);

    res.json({ detectedType });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to detect contract type" });
  }
};

export const analyzeContract = async (req: Request, res: Response) => {
  const user = req.user as IUser;

  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  try {
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("🚀 STARTING PITCH DECK ANALYSIS");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("User ID:", user._id);
    console.log("File:", req.file.originalname);
    console.log("File size:", req.file.size, "bytes");

    const fileKey = `file:${user._id}:${Date.now()}`;
    storeFile(fileKey, req.file.buffer, 3600);

    // Extract PDF text
    console.log("📄 Extracting text from PDF...");
    const pdfText = await extractTextFromPDF(fileKey);
    console.log("✅ PDF extracted:", pdfText.length, "characters");
    
    // 🔥 FETCH USER'S SAVED VC CRITERIA FROM DATABASE
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("🔍 FETCHING VC CRITERIA FROM DATABASE...");
    const vcCriteria = await VCCriteria.findOne({ userId: user._id });
    
    // ALSO CHECK FOR MANUAL CRITERIA FROM FORM
    const manualCriteria = req.body.criteriaText || "";
    
    let criteriaText = "";
    
    if (manualCriteria && manualCriteria.trim()) {
      console.log("✅ MANUAL CRITERIA PROVIDED IN UPLOAD");
      console.log("   Using manual criteria from textarea");
      console.log("   Length:", manualCriteria.length, "characters");
      
      // Use manual criteria as-is (it's plain text)
      criteriaText = manualCriteria;
    } else if (vcCriteria) {
      console.log("✅ VC CRITERIA FOUND IN DATABASE!");
      console.log("   Fund Name:", vcCriteria.fundName);
      console.log("   Preferred Sectors:", vcCriteria.preferredSectors?.join(", ") || "None");
      console.log("   Avoided Sectors:", vcCriteria.avoidedSectors?.join(", ") || "None");
      console.log("   Target Stages:", vcCriteria.stages?.join(", ") || "None");
      console.log("   Check Size Range: $" + vcCriteria.minCheckSize?.toLocaleString() + " - $" + vcCriteria.maxCheckSize?.toLocaleString());
      console.log("   Geographic Focus:", vcCriteria.geographicFocus?.join(", ") || "None");
      console.log("   Custom Questions:", vcCriteria.customEvaluationCriteria?.length || 0);
      
      // Convert to JSON string for AI
      criteriaText = JSON.stringify({
        fundName: vcCriteria.fundName,
        preferredSectors: vcCriteria.preferredSectors || [],
        avoidedSectors: vcCriteria.avoidedSectors || [],
        targetStages: vcCriteria.stages || [],
        minCheckSize: vcCriteria.minCheckSize || 0,
        maxCheckSize: vcCriteria.maxCheckSize || 0,
        geographicFocus: vcCriteria.geographicFocus || [],
        keyFocusAreas: vcCriteria.keyFocusAreas || "",
        dealBreakers: vcCriteria.dealBreakers || "",
        customEvaluationCriteria: vcCriteria.customEvaluationCriteria || [],
        criteriaWeights: vcCriteria.criteriaWeights || {
          marketSize: 5,
          team: 5,
          traction: 5,
          product: 5,
          businessModel: 5
        }
      });
      
      console.log("✅ Criteria converted to JSON string");
      console.log("   JSON length:", criteriaText.length, "characters");
    } else {
      console.log("⚠️  NO CRITERIA PROVIDED");
      console.log("   Will use default VC criteria");
    }
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    
    // Detect sector
    console.log("🔍 Detecting startup sector...");
    const detectedSector = await detectDeckType(pdfText);
    console.log("✅ Detected sector:", detectedSector);

    // Analyze with AI - pass criteria text
    const tier = user.isPremium ? "premium" : "free";
    console.log("🤖 Calling AI analysis...");
    console.log("   Tier:", tier);
    console.log("   Criteria:", criteriaText ? "Provided" : "Using defaults");
    
    let analysis = await analyzePitchDeckWithAI(pdfText, tier, criteriaText);

    // Sanitize analysis data to match schema
    console.log("🧹 Sanitizing analysis data...");
    analysis = sanitizeAnalysisData(analysis);

    // Add defaults if missing (don't throw error)
    if (!analysis.verdict) {
      console.log("⚠️  No verdict from AI, using default");
      analysis.verdict = "Pass";
    }
    if (!analysis.recommendation) {
      console.log("⚠️  No recommendation from AI, using default");
      analysis.recommendation = "Analysis completed - review details in all tabs";
    }
    if (!analysis.overallScore && analysis.overallScore !== 0) {
      console.log("⚠️  No overall score from AI, using default");
      analysis.overallScore = 50;
    }

    console.log("✅ AI analysis complete!");
    console.log("   Company:", analysis.overview?.companyName || "Unknown");
    console.log("   Verdict:", analysis.verdict);
    console.log("   Overall Score:", analysis.overallScore);
    console.log("   Fund Alignment Score:", analysis.fundAlignment?.score || 0);

    // Count slides
    const slideCount = (pdfText.match(/--- SLIDE \d+ ---/g) || []).length;
    console.log("📊 Slides analyzed:", slideCount);

    // Save analysis with criteria info
    console.log("💾 Saving to database...");
    const savedAnalysis = await PitchDeckAnalysis.create({
      userId: user._id,
      deckText: pdfText,
      companyName: analysis.overview?.companyName || "Unknown",
      sector: detectedSector,
      
      inputs: {
        deckSource: req.body.deckSource || "Direct upload",
        dateReceived: new Date(),
        slideCount: slideCount,
        fundCriteriaUsed: manualCriteria 
          ? "Manual criteria provided"
          : vcCriteria 
          ? `${vcCriteria.fundName} - Custom Investment Criteria`
          : "Default VC criteria"
      },

      missingInputs: analysis.missingInputs || {
        financial: [],
        operational: [],
        strategic: []
      },
      overview: analysis.overview || {},
      problemDefinition: analysis.problemDefinition || {},
      solution: analysis.solution || {},
      marketAnalysis: analysis.marketAnalysis || {},
      validation: analysis.validation || {},
      traction: analysis.traction || {},
      businessModel: analysis.businessModel || {},
      team: analysis.team || {},
      defensibility: analysis.defensibility || {},
      risks: analysis.risks || { tier1: [], tier2: [], tier3: [], tier4: [] },
      criteriaAlignment: analysis.criteriaAlignment || {},
      fundAlignment: analysis.fundAlignment || { 
        score: 0, 
        capitalEfficiency: "", 
        pathToCashFlow: "", 
        alignment: "" 
      },
      useOfFunds: analysis.useOfFunds || {},
      returnPotential: analysis.returnPotential || {},
      missingCriticalInfo: analysis.missingCriticalInfo || [],
      dataQualityScore: analysis.dataQualityScore || 0,
      icMemo: analysis.icMemo || {
        verdict: "Pass",
        summary: "",
        strengths: [],
        weaknesses: [],
        dataNeededForReconsideration: []
      },
      verdict: analysis.verdict,
      recommendation: analysis.recommendation,
      overallScore: analysis.overallScore || 0,
      aiModel: "gpt-4o",
      language: "en"
    });

    console.log("✅ Analysis saved with ID:", savedAnalysis._id);
    
    if (vcCriteria || manualCriteria) {
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log("📊 FUND FIT SUMMARY:");
      console.log("   Sector Match:", analysis.fundAlignment?.sectorAnalysis?.matches ? "✅ YES" : "❌ NO");
      console.log("   Stage Match:", analysis.fundAlignment?.stageAnalysis?.matches ? "✅ YES" : "❌ NO");
      console.log("   Check Size Match:", analysis.fundAlignment?.checkSizeAnalysis?.withinRange ? "✅ YES" : "❌ NO");
      console.log("   Alignment Score:", analysis.fundAlignment?.score || 0, "/ 10");
      console.log("   Strengths:", analysis.fundAlignment?.strengths?.length || 0);
      console.log("   Gaps:", analysis.fundAlignment?.gaps?.length || 0);
      console.log("   Fund Risks:", analysis.fundAlignment?.fundSpecificRisks?.length || 0);
      console.log("   Summary Report:", analysis.fundAlignment?.summaryReport ? 
        `${analysis.fundAlignment.summaryReport.length} characters` : "Not generated");
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    }

    deleteFile(fileKey);
    
    console.log("✅ ANALYSIS COMPLETE!");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
    
    res.json(savedAnalysis);
  } catch (error: any) {
    console.error("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.error("❌ ERROR IN ANALYSIS:");
    console.error(error);
    console.error("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
    res.status(500).json({ 
      error: "Failed to analyze contract",
      details: error.message 
    });
  }
};

export const getUserContracts = async (req: Request, res: Response) => {
  const user = req.user as IUser;

  try {
    const contracts = await PitchDeckAnalysis.find({
      userId: user._id as mongoose.Types.ObjectId
    })
      .sort({ createdAt: -1 })
      .select("-deckText");

    res.json(contracts);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to get contracts" });
  }
};

export const getContractByID = async (req: Request, res: Response) => {
  const { id } = req.params;
  const user = req.user as IUser;

  if (!isValidMongoId(id)) {
    return res.status(400).json({ error: "Invalid contract ID" });
  }

  try {
    const contract = await PitchDeckAnalysis.findOne({
      _id: id,
      userId: user._id,
    });

    if (!contract) {
      return res.status(404).json({ error: "Contract not found" });
    }

    res.json(contract);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to get contract" });
  }
};