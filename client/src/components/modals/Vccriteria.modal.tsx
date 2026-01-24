"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { X, Plus, Save, Loader2 } from "lucide-react";

interface VCCriteriaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface VCCriteriaFormData {
  fundName: string;
  preferredSectors: string[];
  avoidedSectors: string[];
  stages: string[];
  minCheckSize: number;
  maxCheckSize: number;
  geographies: string[];
  minRevenue?: number;
  maxBurnRate?: number;
  requiredRunway?: number;
  preferredBusinessModels: string[];
  minGrossMargin?: number;
  maxCACPayback?: number;
  minLTVtoCAC?: number;
  minTAM?: number;
  keyFocusAreas: string[];
  dealBreakers: string[];
  customEvaluationCriteria: Array<{
    question: string;
    importance: "Critical" | "Important" | "Nice to have";
  }>;
  criteriaWeights: {
    team: number;
    market: number;
    product: number;
    traction: number;
    businessModel: number;
    fundFit: number;
  };
}

const defaultFormData: VCCriteriaFormData = {
  fundName: "",
  preferredSectors: [],
  avoidedSectors: [],
  stages: [],
  minCheckSize: 500000,
  maxCheckSize: 5000000,
  geographies: ["Global"],
  preferredBusinessModels: [],
  keyFocusAreas: [],
  dealBreakers: [],
  customEvaluationCriteria: [],
  criteriaWeights: {
    team: 10,
    market: 10,
    product: 8,
    traction: 9,
    businessModel: 9,
    fundFit: 10,
  },
};

const sectorOptions = ["SaaS", "FinTech", "HealthTech", "EdTech", "E-commerce", "DeepTech", "AI/ML", "B2B", "B2C"];
const stageOptions = ["Pre-seed", "Seed", "Series A", "Series B"];
const geographyOptions = ["US", "Europe", "Asia", "Global"];

export function VCCriteriaModal({ isOpen, onClose }: VCCriteriaModalProps) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState<VCCriteriaFormData>(defaultFormData);
  const [newItem, setNewItem] = useState("");

  // Fetch existing criteria
  const { data: criteriaData, isLoading } = useQuery({
    queryKey: ["vc-criteria"],
    queryFn: async () => {
      const response = await api.get("/vc-criteria");
      return response.data;
    },
  });

  useEffect(() => {
    if (criteriaData?.exists && criteriaData.criteria) {
      setFormData(criteriaData.criteria);
    }
  }, [criteriaData]);

  // Save criteria
  const { mutate: saveCriteria, isPending: isSaving } = useMutation({
    mutationFn: async (data: VCCriteriaFormData) => {
      const response = await api.post("/vc-criteria", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vc-criteria"] });
      alert("Criteria saved successfully!");
      onClose();
    },
    onError: (error) => {
      alert("Failed to save criteria");
      console.error(error);
    }
  });

  const handleSave = () => {
    if (!formData.fundName) {
      alert("Please enter your fund name");
      return;
    }
    saveCriteria(formData);
  };

  const toggleSelection = (field: keyof VCCriteriaFormData, value: string) => {
    const current = formData[field] as string[];
    if (current.includes(value)) {
      setFormData({ ...formData, [field]: current.filter(item => item !== value) });
    } else {
      setFormData({ ...formData, [field]: [...current, value] });
    }
  };

  const addToArray = (field: keyof VCCriteriaFormData, value: string) => {
    if (value.trim()) {
      setFormData({
        ...formData,
        [field]: [...(formData[field] as string[]), value.trim()]
      });
      setNewItem("");
    }
  };

  const removeFromArray = (field: keyof VCCriteriaFormData, index: number) => {
    setFormData({
      ...formData,
      [field]: (formData[field] as string[]).filter((_, i) => i !== index)
    });
  };

  if (!isOpen) return null;

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto">
      <div className="bg-white rounded-lg w-full max-w-4xl mx-4 my-8 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold">Investment Criteria</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="size-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Fund Name */}
          <div>
            <label className="block text-sm font-semibold mb-2">Fund Name *</label>
            <input
              type="text"
              value={formData.fundName}
              onChange={(e) => setFormData({ ...formData, fundName: e.target.value })}
              placeholder="e.g., Acme Ventures"
              className="w-full border rounded px-3 py-2"
            />
          </div>

          {/* Preferred Sectors */}
          <div>
            <label className="block text-sm font-semibold mb-2">Preferred Sectors</label>
            <div className="flex flex-wrap gap-2">
              {sectorOptions.map(sector => (
                <button
                  key={sector}
                  onClick={() => toggleSelection("preferredSectors", sector)}
                  className={`px-3 py-1 rounded border ${
                    formData.preferredSectors.includes(sector)
                      ? "bg-blue-500 text-white border-blue-500"
                      : "bg-white text-gray-700 border-gray-300"
                  }`}
                >
                  {sector}
                </button>
              ))}
            </div>
          </div>

          {/* Avoided Sectors */}
          <div>
            <label className="block text-sm font-semibold mb-2">Avoided Sectors</label>
            <div className="flex flex-wrap gap-2">
              {sectorOptions.map(sector => (
                <button
                  key={sector}
                  onClick={() => toggleSelection("avoidedSectors", sector)}
                  className={`px-3 py-1 rounded border ${
                    formData.avoidedSectors.includes(sector)
                      ? "bg-red-500 text-white border-red-500"
                      : "bg-white text-gray-700 border-gray-300"
                  }`}
                >
                  {sector}
                </button>
              ))}
            </div>
          </div>

          {/* Investment Stages */}
          <div>
            <label className="block text-sm font-semibold mb-2">Investment Stages</label>
            <div className="flex flex-wrap gap-2">
              {stageOptions.map(stage => (
                <button
                  key={stage}
                  onClick={() => toggleSelection("stages", stage)}
                  className={`px-3 py-1 rounded border ${
                    formData.stages.includes(stage)
                      ? "bg-blue-500 text-white border-blue-500"
                      : "bg-white text-gray-700 border-gray-300"
                  }`}
                >
                  {stage}
                </button>
              ))}
            </div>
          </div>

          {/* Check Size */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-2">Min Check Size ($)</label>
              <input
                type="number"
                value={formData.minCheckSize}
                onChange={(e) => setFormData({ ...formData, minCheckSize: Number(e.target.value) })}
                className="w-full border rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Max Check Size ($)</label>
              <input
                type="number"
                value={formData.maxCheckSize}
                onChange={(e) => setFormData({ ...formData, maxCheckSize: Number(e.target.value) })}
                className="w-full border rounded px-3 py-2"
              />
            </div>
          </div>

          {/* Geographies */}
          <div>
            <label className="block text-sm font-semibold mb-2">Geographic Focus</label>
            <div className="flex flex-wrap gap-2">
              {geographyOptions.map(geo => (
                <button
                  key={geo}
                  onClick={() => toggleSelection("geographies", geo)}
                  className={`px-3 py-1 rounded border ${
                    formData.geographies.includes(geo)
                      ? "bg-blue-500 text-white border-blue-500"
                      : "bg-white text-gray-700 border-gray-300"
                  }`}
                >
                  {geo}
                </button>
              ))}
            </div>
          </div>

          {/* Financial Requirements */}
          <div className="border-t pt-4">
            <h3 className="text-lg font-semibold mb-3">Financial Requirements (Optional)</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm mb-1">Min Revenue ($)</label>
                <input
                  type="number"
                  value={formData.minRevenue || ""}
                  onChange={(e) => setFormData({ ...formData, minRevenue: e.target.value ? Number(e.target.value) : undefined })}
                  placeholder="Optional"
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">Max Burn ($/month)</label>
                <input
                  type="number"
                  value={formData.maxBurnRate || ""}
                  onChange={(e) => setFormData({ ...formData, maxBurnRate: e.target.value ? Number(e.target.value) : undefined })}
                  placeholder="Optional"
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">Required Runway (months)</label>
                <input
                  type="number"
                  value={formData.requiredRunway || ""}
                  onChange={(e) => setFormData({ ...formData, requiredRunway: e.target.value ? Number(e.target.value) : undefined })}
                  placeholder="e.g., 18"
                  className="w-full border rounded px-3 py-2"
                />
              </div>
            </div>
          </div>

          {/* Unit Economics */}
          <div className="border-t pt-4">
            <h3 className="text-lg font-semibold mb-3">Unit Economics Thresholds (Optional)</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm mb-1">Min Gross Margin (%)</label>
                <input
                  type="number"
                  value={formData.minGrossMargin || ""}
                  onChange={(e) => setFormData({ ...formData, minGrossMargin: e.target.value ? Number(e.target.value) : undefined })}
                  placeholder="e.g., 70"
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">Max CAC Payback (months)</label>
                <input
                  type="number"
                  value={formData.maxCACPayback || ""}
                  onChange={(e) => setFormData({ ...formData, maxCACPayback: e.target.value ? Number(e.target.value) : undefined })}
                  placeholder="e.g., 12"
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">Min LTV:CAC Ratio</label>
                <input
                  type="number"
                  value={formData.minLTVtoCAC || ""}
                  onChange={(e) => setFormData({ ...formData, minLTVtoCAC: e.target.value ? Number(e.target.value) : undefined })}
                  placeholder="e.g., 3"
                  className="w-full border rounded px-3 py-2"
                />
              </div>
            </div>
          </div>

          {/* Key Focus Areas */}
          <div className="border-t pt-4">
            <label className="block text-sm font-semibold mb-2">Key Focus Areas</label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={newItem}
                onChange={(e) => setNewItem(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    addToArray("keyFocusAreas", newItem);
                  }
                }}
                placeholder="e.g., Capital efficient, Path to profitability"
                className="flex-1 border rounded px-3 py-2"
              />
              <button
                onClick={() => addToArray("keyFocusAreas", newItem)}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                <Plus className="size-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.keyFocusAreas.map((area, idx) => (
                <span key={idx} className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 rounded">
                  {area}
                  <X
                    className="size-3 cursor-pointer"
                    onClick={() => removeFromArray("keyFocusAreas", idx)}
                  />
                </span>
              ))}
            </div>
          </div>

          {/* Deal Breakers */}
          <div>
            <label className="block text-sm font-semibold mb-2">Deal Breakers</label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={newItem}
                onChange={(e) => setNewItem(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    addToArray("dealBreakers", newItem);
                  }
                }}
                placeholder="e.g., No B2C, Must have revenue"
                className="flex-1 border rounded px-3 py-2"
              />
              <button
                onClick={() => addToArray("dealBreakers", newItem)}
                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
              >
                <Plus className="size-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.dealBreakers.map((breaker, idx) => (
                <span key={idx} className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-800 rounded">
                  {breaker}
                  <X
                    className="size-3 cursor-pointer"
                    onClick={() => removeFromArray("dealBreakers", idx)}
                  />
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 border-t px-6 py-4 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving || !formData.fundName}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-300 flex items-center gap-2"
          >
            {isSaving ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="size-4" />
                Save Criteria
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}