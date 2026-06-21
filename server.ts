import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { Resend } from "resend";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = Number(process.env.PORT) || 3000;  // const PORT = 3000;

// Lazy initialization of Gemini Client
let aiInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    return null;
  }
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// In-memory waitlist persistence for the session
const waitlistEmails: string[] = [];
let initialCount = 14842;

// Real-time Email Dispatch Core Utility for Waitlist Notification using Resend API
async function sendWaitlistNotificationEmail(
  joinedEmail: string,
  ticketNumber: string,
  rank: number,
  position: number,
  totalJoined: number
): Promise<{ success: boolean; smtpType: string; previewUrl?: string | false; error?: string }> {
  const resendApiKey = process.env.RESEND_API_KEY;
  const emailFrom = process.env.EMAIL_FROM || "GrowthRadar <onboarding@resend.dev>";

  if (!resendApiKey || resendApiKey.trim() === "" || resendApiKey === "your_api_key_here") {
    console.log(`[GrowthRadar Mailer] RESEND_API_KEY is missing or set to placeholder. Simulating sandbox email dispatch...`);
    return {
      success: true,
      smtpType: "Resend Sandbox Engine (Simulated)",
      previewUrl: "https://resend.com/emails",
      error: "RESEND_API_KEY not configured. Running in local simulation mode."
    };
  }

  try {
    console.log(`[GrowthRadar Mailer] Initializing Resend API Dispatch. Sender: ${emailFrom}`);
    const resend = new Resend(resendApiKey);

    const emailHtml = getEmailHTMLContent(joinedEmail, ticketNumber, rank, position, totalJoined, "Resend API Real-time Engine");
    const emailText = `Hello!\n\nA new developer has just registered for the pre-launch beta of GrowthRadar.\n\n` +
          `• User Email: ${joinedEmail}\n` +
          `• Assigned Ticket Code: ${ticketNumber}\n` +
          `• Current Global Rank: #${rank}\n` +
          `• Queue Position: BATCH ${Math.ceil(position / 150)} (Queue Index: ${totalJoined - 14842})\n` +
          `• Total Registered: ${totalJoined} members\n\n` +
          `Best regards,\nGrowthRadar Intelligence Subsystem`;

    const response = await resend.emails.send({
      from: emailFrom,
      to: "lumastore47@gmail.com",
      subject: `🚀 New Waitlist Signup on GrowthRadar: ${joinedEmail}`,
      text: emailText,
      html: emailHtml,
    });

    if (response.error) {
      console.warn(`[GrowthRadar Mailer] Resend API responded with an error:`, response.error);
      return {
        success: false,
        smtpType: "Resend API Error",
        error: response.error.message || String(response.error)
      };
    }

    const emailId = response.data?.id || "unknown-id";
    console.log(`[GrowthRadar Mailer] Resend API successfully sent email. message_id: ${emailId}`);
    return {
      success: true,
      smtpType: "Resend API Engine",
      previewUrl: false
    };
  } catch (err: any) {
    console.error(`[GrowthRadar Mailer] Failure during Resend dispatch sequence:`, err);
    return {
      success: false,
      smtpType: "Resend API Exception",
      error: err.message || String(err),
    };
  }
}

// Helper to construct Email HTML Template
function getEmailHTMLContent(
  joinedEmail: string,
  ticketNumber: string,
  rank: number,
  position: number,
  totalJoined: number,
  relayEngine: string
): string {
  return `
    <div style="background-color: #0c0a09; color: #e4e4e7; font-family: 'JetBrains Mono', 'Courier New', monospace; padding: 40px 20px; line-height: 1.6;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #09090b; border: 1px solid #3b82f6; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(59, 130, 246, 0.15);">
        <div style="background: linear-gradient(135deg, #1d4ed8, #1e40af); padding: 30px; text-align: center; border-bottom: 1px solid #1e3a8a;">
          <span style="display: inline-block; background-color: rgba(59, 130, 246, 0.2); border: 1px solid rgba(59, 130, 246, 0.4); padding: 4px 12px; border-radius: 9999px; font-size: 10px; color: #60a5fa; text-transform: uppercase; letter-spacing: 2px;">⚡ REAL-TIME TELEMETRY TRIGGER</span>
          <h1 style="color: #ffffff; margin: 12px 0 0 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">GrowthRadar Signup</h1>
          <p style="color: #bfdbfe; font-size: 11px; margin: 4px 0 0 0;">Inbound waitlist user verified</p>
        </div>
        
        <div style="padding: 25px;">
          <h2 style="color: #ffffff; font-size: 14px; border-bottom: 1px solid #27272a; padding-bottom: 8px; margin-top: 0; font-family: sans-serif;">Reservation Parameters:</h2>
          
          <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
            <tr>
              <td style="padding: 8px 0; color: #71717a; font-size: 11px; width: 40%;">SUBSCRIBER:</td>
              <td style="padding: 8px 0; color: #3b82f6; font-size: 12px; font-weight: bold; word-break: break-all;">${joinedEmail}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #71717a; font-size: 11px;">DESIGNATION:</td>
              <td style="padding: 8px 0; color: #3b82f6; font-size: 12px; font-weight: bold;">${ticketNumber}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #71717a; font-size: 11px;">GLOBAL RANK:</td>
              <td style="padding: 8px 0; color: #10b981; font-size: 12px; font-weight: bold;">#${rank.toLocaleString()}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #71717a; font-size: 11px;">LAUNCH ALLOC:</td>
              <td style="padding: 8px 0; color: #c084fc; font-size: 12px;">BATCH ${Math.ceil(position / 150)}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #71717a; font-size: 11px;">TOTAL QUEUE SIZE:</td>
              <td style="padding: 8px 0; color: #f4f4f5; font-size: 12px;">${totalJoined} members active</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #71717a; font-size: 11px;">ROUTING ENGINE:</td>
              <td style="padding: 8px 0; color: #a1a1aa; font-size: 11px; font-family: monospace;">${relayEngine}</td>
            </tr>
          </table>

          <div style="background-color: #18181b; border: 1px solid #27272a; padding: 12px; border-radius: 6px; margin-top: 20px; text-align: center;">
            <p style="margin: 0; font-size: 10px; color: #a1a1aa; line-height: 1.4;">
              This waitlist notification is configured to automatically dispatch real-time reports to <strong>lumastore47@gmail.com</strong>.
            </p>
          </div>
        </div>
        
        <div style="background-color: #18181b; padding: 12px; text-align: center; border-top: 1px solid #27272a; font-size: 9px; color: #52525b;">
          GROWTHRADAR v2.6 • COGNITIVE WAITLIST DISPATCH
        </div>
      </div>
    </div>
  `;
}

// Safe Robust JSON Parsing Utility to survive Gemini raw formatting variations
function safeParseJSON(str: string): any {
  if (!str) return null;
  
  let cleanStr = str.trim();

  // Try parsing directly first
  try {
    return JSON.parse(cleanStr);
  } catch (e) {
    // Treat string and extract matching boundaries if direct parse failed
  }

  // Find first { or [
  const firstBrace = cleanStr.indexOf('{');
  const firstBracket = cleanStr.indexOf('[');
  
  let startIdx = -1;
  let isArray = false;

  if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
    startIdx = firstBrace;
    isArray = false;
  } else if (firstBracket !== -1 && (firstBrace === -1 || firstBracket < firstBrace)) {
    startIdx = firstBracket;
    isArray = true;
  }

  if (startIdx === -1) {
    throw new Error("Could not find any JSON bracket or brace in the Gemini response.");
  }

  let depth = 0;
  let inString = false;
  let escape = false;
  let candidate = "";

  for (let i = startIdx; i < cleanStr.length; i++) {
    const char = cleanStr[i];
    
    if (escape) {
      escape = false;
      candidate += char;
      continue;
    }
    
    if (char === '\\') {
      escape = true;
      candidate += char;
      continue;
    }
    
    if (char === '"') {
      inString = !inString;
      candidate += char;
      continue;
    }
    
    if (!inString) {
      if (char === '{' || char === '[') {
        depth++;
      } else if (char === '}' || char === ']') {
        depth--;
        if (depth === 0) {
          candidate += char;
          break; // Found the perfect matching end block
        }
      }
    }
    
    candidate += char;
  }

  // Fallback if boundary matching didn't match perfectly to depth 0
  if (depth !== 0 || !candidate) {
    const lastChar = isArray ? ']' : '}';
    const endIdx = cleanStr.lastIndexOf(lastChar);
    if (endIdx > startIdx) {
      candidate = cleanStr.substring(startIdx, endIdx + 1);
    } else {
      throw new Error("Could not extract balanced JSON block from Gemini response.");
    }
  }

  // Eliminate JS single-line comments that do not belong to string literals
  // This avoids deleting URLs while correctly stripping line comments.
  // A simple strategy is removing double slash comments ONLY if they are followed by text and not inside a URL
  // We can also strip block comments:
  candidate = candidate.replace(/\/\*[\s\S]*?\*\//g, "");
  
  // Clean single line comments, while preserving URLs like http:// or https://:
  const lines = candidate.split('\n');
  const processedLines = lines.map(line => {
    // If the line has '//', but it's not part of '://'
    const index = line.indexOf('//');
    if (index !== -1 && (index === 0 || line[index - 1] !== ':')) {
      return line.slice(0, index);
    }
    return line;
  });
  candidate = processedLines.join('\n');

  // Wipe out invalid trailing commas right before closing braces or brackets
  candidate = candidate.replace(/,\s*\}/g, "}");
  candidate = candidate.replace(/,\s*\]/g, "]");

  return JSON.parse(candidate);
}

// --- API ENDPOINTS ---

// 1. Waitlist Count
app.get("/api/waitlist/count", (req, res) => {
  res.json({ count: initialCount + waitlistEmails.length });
});

// 2. Join Waitlist
app.post("/api/waitlist/join", async (req, res) => {
  const { email } = req.body;
  if (!email || !email.includes("@")) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }

  const normalized = email.trim().toLowerCase();
  let index = waitlistEmails.indexOf(normalized);
  if (index === -1) {
    waitlistEmails.push(normalized);
    index = waitlistEmails.length - 1;
  }

  const ticketNumber = `GR-${initialCount + index + 1}`;
  const rank = initialCount + index + 1;
  const position = Math.max(1, Math.floor(1243 - index * 3.4));
  const totalJoined = initialCount + waitlistEmails.length;

  // Fire real-time waitlist signup notification email!
  const mailResult = await sendWaitlistNotificationEmail(
    normalized,
    ticketNumber,
    rank,
    position,
    totalJoined
  );

  res.json({
    success: true,
    email: normalized,
    ticketNumber,
    rank,
    position,
    totalJoined,
    mailTelemetry: {
      success: mailResult.success,
      smtpType: mailResult.smtpType,
      previewUrl: mailResult.previewUrl || null,
      error: mailResult.error || null
    }
  });
});

// 3. Find AI Leads Persona
app.post("/api/generate-leads", async (req, res) => {
  const { niche } = req.body;
  if (!niche || niche.trim() === "") {
    return res.status(400).json({ error: "Niche is required to extract leads." });
  }

  const ai = getGeminiClient();

  if (ai) {
    try {
      const prompt = `Identify 3 high-intent target customer leads and personas who are searching/expressing major pain points online in the niche of "${niche}".
Return a JSON array containing 3 objects.
Guidelines:
- "platform": The virtual community or platform, e.g. 'Reddit', 'Twitter/X', 'IndieHackers' or 'GitHub Issues'
- "problem": Clear, detailed description of the intense pain point or bottleneck they face in ${niche}
- "intentScore": An integer between 60 and 100 representing intent strength
- "searchQuery": Perfect search terms or keywords to locate people with this exact problem on the platform
- "actionableStrategy": Step-by-step custom strategy on how to pitch them to convert them to a customer
- "pitchExample": An elegant, cold outreach copy or pitch template customized directly to solve this pain point

Each object MUST conform strictly to this clean JSON structure without any comment symbols:
{
  "platform": "platform name",
  "problem": "detailed problem statement",
  "intentScore": 90,
  "searchQuery": "search query text",
  "actionableStrategy": "action plan",
  "pitchExample": "warm pitch text"
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          systemInstruction: "You are GrowthRadar's Elite Lead Extractor. You return highly specialized, deep market analysis leads exclusively in valid JSON formats. Do not include markdown wraps."
        }
      });

      const responseText = response.text || "[]";
      const parsed = safeParseJSON(responseText);

      return res.json({ leads: parsed, liveAI: true });
    } catch (err: any) {
      console.log("[GrowthRadar System Notice] Active lead-scanner request routed to fallback data pool. (Message: API rate limit/validation active)");
    }
  }

  // High-fidelity fallback / mock data generator if API Key is not set or fails
  const simulatedLeads = [
    {
      platform: "Reddit (r/solopreneur)",
      problem: `Struggles with automating customer research and monitoring leads in the "${niche}" niche manually, wasting up to 10 hours a week scanning threads.`,
      intentScore: 94,
      searchQuery: `"${niche} tools" OR "how do I find leads for ${niche}"`,
      actionableStrategy: "Engage by offering a free curated list of 5 validated prospects. Mention you built an automated tracker that does this work on subreddits.",
      pitchExample: "Hey! Noticed you were spending a ton of timer researching this. I actually set up a quick automated radar for this and found these 5 opportunities. Happy to share how to track these automatically if you like!"
    },
    {
      platform: "Twitter / X",
      problem: `Indie builders complaining about the lack of robust API access or easy automation workflows for "${niche}", looking for immediate alternatives.`,
      intentScore: 89,
      searchQuery: `"${niche} automated" OR "alternative to ${niche}"`,
      actionableStrategy: "Reply with a clean visual demo of your micro-product solving their exact UI complaint. Direct message them with a custom invite coupon.",
      pitchExample: "Saw your tweet about the frustration with ${niche}. I built a minimal, high-speed automated hub to resolve exactly this in 2 clicks. Setup an account for you here as a fellow builder, use code RADAR100."
    },
    {
      platform: "IndieHackers Forum",
      problem: `Founders wanting to buy existing pre-validated data or curated templates for "${niche}" because starting from scratch is too slow.`,
      intentScore: 82,
      searchQuery: `"${niche} resources" OR "buy pre-made ${niche}"`,
      actionableStrategy: "Create an organic, highly-detailed case study detailing how you gathered high-quality datasets for ${niche}. Link to your product at the end.",
      pitchExample: "I spent the last 48 hours extracting leads in the ${niche} space to validate an idea. Here is the breakdown of the major gaps I found. If you want the live-updated directory, I've open-sourced the beta version here:"
    }
  ];

  res.json({ leads: simulatedLeads, liveAI: false });
});

// 4. SaaS Idea Validator
app.post("/api/validate-idea", async (req, res) => {
  const { ideaName, description } = req.body;
  if (!ideaName || !description) {
    return res.status(400).json({ error: "Idea name and description are required." });
  }

  const ai = getGeminiClient();

  if (ai) {
    try {
      const prompt = `Perform a comprehensive, critical validation analysis for the SaaS idea: "${ideaName}". Description: "${description}".
Guidelines:
- "overallScore": An integer between 40 and 100
- "swot": Must include strengths, weaknesses, opportunities, and threats lists
- "pricingStrategy": Proposed ideal pricing structure with explanation
- "riskLevel": Must be either "Low", "Medium" or "High"
- "riskExplanation": A 1-sentence warning about the core risk

Return a valid JSON object strictly conforming to this clean structure (do not output any comment marks inside public fields):
{
  "ideaName": "Name or localized clean name of the idea",
  "overallScore": 88,
  "marketDemand": "A 2-3 sentence overview assessing potential customer demand and urgency",
  "swot": {
    "strengths": ["Strengths detail 1", "Strengths detail 2"],
    "weaknesses": ["Weaknesses detail 1", "Weaknesses detail 2"],
    "opportunities": ["Opportunities detail 1", "Opportunities detail 2"],
    "threats": ["Threats detail 1", "Threats detail 2"]
  },
  "targetAudience": ["Audience persona 1", "Audience persona 2", "Audience persona 3"],
  "pricingStrategy": "pricing model description",
  "roadmap": ["Step 1 MVP build goal", "Step 2 Validation workflow", "Step 3 Scale channels"],
  "riskLevel": "Medium",
  "riskExplanation": "A 1-sentence warning about the core risk"
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          systemInstruction: "You are GrowthRadar's Chief Validation Officer. You analyze SaaS ideas exhaustively and construct rigorous SWOT tables, pricing strategies, and viability indexes. Output ONLY clean JSON."
        }
      });

      const responseText = response.text || "{}";
      const parsed = safeParseJSON(responseText);

      return res.json({ validation: parsed, liveAI: true });
    } catch (err) {
      console.log("[GrowthRadar System Notice] Active validation-scan request routed to fallback data pool. (Message: API rate limit/validation active)");
    }
  }

  // High-fidelity fallback / mock data generator if API Key is not set or fails
  const simulatedValidation = {
    ideaName,
    overallScore: 84,
    marketDemand: `There is a robust, rapidly growing interest in "${ideaName}". Indie makers and micro-SaaS startups are actively paying to automate this segment. Time-to-value is extremely critical here, making a fast, focused MVP highly appealing.`,
    swot: {
      strengths: [
        "First-mover advantage in niche features",
        "Extremely low operating costs for initial MVP",
        "Highly targetable B2B audience with high willingness to pay"
      ],
      weaknesses: [
        "Potential dependencies on outer social scrapers/networks",
        "Relatively low entry barriers for copycat products",
        "Relatively high churn risk if user gets instant value once and leaves"
      ],
      opportunities: [
        "Upsell with custom curated white-glove database setups",
        "Integrate easily with automation toolkits like Make/Zapier",
        "White-label tracking pipelines for SaaS agency brokers"
      ],
      threats: [
        "Changes in search engine scraping guidelines",
        "Aggressive features added by direct category leaders",
        "Fatigue of early-adapter community platforms"
      ]
    },
    targetAudience: [
      "Solo Indie Hackers & Bootstrap Projects",
      "B2B SaaS Growth Marketers",
      "Consultants and Lead Generation Agencies"
    ],
    pricingStrategy: "Utility-based tiers: Free sandbox tier (10 validated scans), $29/mo Growth tier (Unlimited tracking, automated Zapier pushes), and $79/mo Agency tier.",
    roadmap: [
      "Launch simple waitlist with interactive teaser (24 hours)",
      "Release manual curated list of 50 opportunities to top waitlist profiles to build initial trust",
      "Build basic parsing automation flow using server side scrapers",
      "Release utility pricing model and integrate direct Stripe subscriptions"
    ],
    riskLevel: "Medium",
    riskExplanation: "Platform risk: Scraping algorithms require persistent, modular updates to stay valid across shifting platform structures."
  };

  res.json({ validation: simulatedValidation, liveAI: false });
});

// 5. Opportunity Gaps
app.post("/api/find-gaps", async (req, res) => {
  const { sector } = req.body;
  const targetSector = sector || "Artificial Intelligence";

  const ai = getGeminiClient();

  if (ai) {
    try {
      const prompt = `Identify 3 massive untapped software opportunities or market gaps in the sector of "${targetSector}".
Guidelines:
- "potentialMRR": Estimated MRR target based on high-ticket microB2B
- "feasibility": Must be 'Easy', 'Medium', or 'Hard'
- "timeToBuild": Estimated time to construct MVP

Return a JSON array containing 3 objects. Each object MUST conform strictly to this format without any trailing comments:
{
  "gapTitle": "Captivating and specific product concept name",
  "description": "Exhaustive description of the specific opportunity gap, describing why users are frustrated with current tools and how this fills it",
  "potentialMRR": "$9,500/mo",
  "feasibility": "Easy",
  "timeToBuild": "4 days",
  "uniqueness": "The core competitive differentiator that makes this highly defensible",
  "recommendedStack": ["React", "Express", "Tailwind", "Gemini API"]
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          systemInstruction: "You are GrowthRadar's futuristic Opportunity scout. You discover highly lucrative, hidden micro-SaaS gaps with realistic pricing projections. Output ONLY valid JSON array."
        }
      });

      const responseText = response.text || "[]";
      const parsed = safeParseJSON(responseText);

      return res.json({ gaps: parsed, liveAI: true });
    } catch (err) {
      console.log("[GrowthRadar System Notice] Active discovergaps-scan request routed to fallback data pool. (Message: API rate limit/validation active)");
    }
  }

  // Fallback
  const fallbackGaps = [
    {
      gapTitle: "Sub-niche Cold Prospector",
      description: "Generic B2B prospecting tools are saturated and cost $100+/mo, leaving small indie developers priced out. An affordable custom scraper tracking micro communities specifically inside " + targetSector + " triggers a Gold Rush.",
      potentialMRR: "$14,500/mo",
      feasibility: "Medium",
      timeToBuild: "5 days",
      uniqueness: "Provides direct warm outreach hooks generated by deep sentiment analysis of community threads, converting cold emails to high-value conversations.",
      recommendedStack: ["React", "Express", "TailwindCSS", "Gemini API", "Playwright"]
    },
    {
      gapTitle: "Micro-SaaS Localizer Engine",
      description: "Localized software is highly overlooked. There is a huge opportunity to scan rapidly growing SaaS in English and auto-generate translated and specialized localized clones suited for high-opportunity regional domains.",
      potentialMRR: "$8,500/mo",
      feasibility: "Easy",
      timeToBuild: "3 days",
      uniqueness: "Automates culture-specific content mapping, payment gateway integration suggestions, and metadata translating in seconds.",
      recommendedStack: ["NextJS", "FastAPI", "DeepL API", "Vercel"]
    },
    {
      gapTitle: "Alternative Stack Matcher",
      description: "Devs frequently complain that standard tools are bloated and look for lightweight alternatives. A smart radar pointing out trending alternative keywords in " + targetSector + " lets you steal authority traffic from massive companies.",
      potentialMRR: "$11,200/mo",
      feasibility: "Easy",
      timeToBuild: "2 days",
      uniqueness: "Scans active community complaints about enterprise systems to generate optimized SEO landing pages comparison templates instantly.",
      recommendedStack: ["Vite", "Node.js", "MongoDB", "GitHub Webhooks"]
    }
  ];

  res.json({ gaps: fallbackGaps, liveAI: false });
});

// Start express server
async function start() {
  // Vite middleware in dev mode
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[GrowthRadar Server] Up & running on http://0.0.0.0:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
});
// //server code//
// import express from "express";

// const app = express();

// app.use(express.json());

// app.get("/", (req, res) => {
//   res.send("GrowthRadar running");
// });

// app.post("/send-email", async (req, res) => {
//   res.json({ success: true });
// });

// // IMPORTANT: PORT FIX
// const PORT = Number(process.env.PORT) || 3000;

// app.listen(PORT, "0.0.0.0", () => {
//   console.log("Server running on", PORT);
// });