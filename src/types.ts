export interface LeadItem {
  platform: string;
  problem: string;
  intentScore: number;
  searchQuery: string;
  actionableStrategy: string;
  pitchExample: string;
}

export interface SwotData {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

export interface ValidationReport {
  ideaName: string;
  overallScore: number;
  marketDemand: string;
  swot: SwotData;
  targetAudience: string[];
  pricingStrategy: string;
  roadmap: string[];
  riskLevel: 'Low' | 'Medium' | 'High';
  riskExplanation: string;
}

export interface OpportunityGap {
  gapTitle: string;
  description: string;
  potentialMRR: string;
  feasibility: 'Easy' | 'Medium' | 'Hard';
  timeToBuild: string;
  uniqueness: string;
  recommendedStack: string[];
}

export interface WaitlistResult {
  success: boolean;
  email: string;
  ticketNumber: string;
  rank: number;
  position: number;
  totalJoined: number;
}

export interface BlogPost {
  title: string;
  slug: string;
  metaTitle: string;
  metaDescription: string;
  contentHtml: string;
}

