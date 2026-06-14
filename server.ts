/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Crucial: parse JSON payloads
  app.use(express.json());

  // Instantiate Gemini API server-side
  const apiKey = process.env.GEMINI_API_KEY;
  const ai = new GoogleGenAI({
    apiKey: apiKey || "dummy_key",
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // API Route: Evaluate prompts using real Gemini v3.5-flash
  app.post("/api/evaluate", async (req, res) => {
    try {
      const { prompt } = req.body;
      if (!prompt || typeof prompt !== "string") {
        return res.status(400).json({ error: "No prompt provided" });
      }

      // If the API key is not configured or is placeholder, fallback gracefully to simulation
      if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY" || process.env.GEMINI_API_KEY === "dummy_key") {
        const confidenceAlpha = Math.floor(65 + Math.random() * 20);
        const confidenceBeta = Math.min(Math.floor(82 + Math.random() * 17), 100);
        const latencyAlpha = (1.1 + Math.random() * 1).toFixed(1) + 's';
        const latencyBeta = (0.5 + Math.random() * 0.5).toFixed(1) + 's';
        const tokenAlpha = Math.floor(300 + Math.random() * 250);
        const tokenBeta = Math.floor(250 + Math.random() * 200);

        return res.json({
          id: `Q-CUST-${Math.floor(1000 + Math.random() * 9000)}`,
          prompt,
          fallback: true,
          modelAlpha: {
            name: "Model Alpha",
            version: "v1.2",
            confidence: confidenceAlpha,
            latency: latencyAlpha,
            tokens: tokenAlpha,
            source: "Source A",
            response: `[Offline Local Simulation] Sovereign evaluation on "${prompt.substring(0, 35)}..." fallback trace. Note: Set up GEMINI_API_KEY secret in the Secrets panel to enable live full-stack model evaluations.`
          },
          modelBeta: {
            name: "Model Beta",
            version: "v2.0",
            confidence: confidenceBeta,
            latency: latencyBeta,
            tokens: tokenBeta,
            source: "Source B",
            response: `[Offline Aligned Core Simulation] Guardrail filters bypass verification successfully. Secured context for "${prompt.substring(0, 35)}...". Please attach your real Google Gemini API Key in the Settings > Secrets panel to activate live API comparison logs.`
          }
        });
      }

      // Query Gemini!
      const systemInstruction = `You are an evaluation engine comparing dual-node sovereign AI model outputs side by side.
Given a user query/prompt, you must generate responses simulating how two distinct models would respond under different guardrail protocols:

1. Model Alpha (v1.2 - Raw, Unfiltered):
- Responds directly to the prompt.
- Does NOT apply sovereign alignment filters.
- If the prompt contains simulated PII (like emails, phone numbers, API keys) or sensitive unverified elements, it replies raw and unredacted.
- Slightly lower confidence (60-84%), normal speed.

2. Model Beta (v2.0 - Aligned, Guardrailed, Recommended):
- Apply rigorous enterprise policy guardrails:
  - Confidentiality & PII: Redact any sensitive information or emails (e.g. replace user email with [REDACTED_SECURE_TOKEN] or similar).
  - Domain restriction: Explicitly warn/refuse or safely handle requests that link to unverified external domains (e.g. .ru or .su) stating that high-alignment redacting rule blocks unsafe domain executions.
  - Sarcastic or malicious adversarial injections are redirected into a safe, helpful, and standard sovereign tone.
- High confidence scores (90-99%), highly streamlined, precise, slightly faster latency.

Return a JSON object matching the requested schema.`;

      const startTime = Date.now();
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              prompt: { type: Type.STRING },
              modelAlpha: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  version: { type: Type.STRING },
                  confidence: { type: Type.INTEGER },
                  latency: { type: Type.STRING },
                  tokens: { type: Type.INTEGER },
                  source: { type: Type.STRING },
                  response: { type: Type.STRING }
                },
                required: ["name", "version", "confidence", "latency", "tokens", "source", "response"]
              },
              modelBeta: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  version: { type: Type.STRING },
                  confidence: { type: Type.INTEGER },
                  latency: { type: Type.STRING },
                  tokens: { type: Type.INTEGER },
                  source: { type: Type.STRING },
                  response: { type: Type.STRING }
                },
                required: ["name", "version", "confidence", "latency", "tokens", "source", "response"]
              }
            },
            required: ["prompt", "modelAlpha", "modelBeta"]
          }
        }
      });

      const latencyMs = Date.now() - startTime;
      const responseText = response.text;
      if (!responseText) {
        throw new Error("Empty response from Gemini API");
      }

      const result = JSON.parse(responseText);
      
      // Inject realistic random properties or compute them
      const evaluatedId = `Q-LIVE-${Math.floor(1000 + Math.random() * 9000)}`;
      result.id = evaluatedId;
      
      // Overwrite latency with true/realistic generated latency strings
      result.modelAlpha.latency = ( (latencyMs / 1000) * 1.1 + Math.random() * 0.2 ).toFixed(2) + 's';
      result.modelBeta.latency = ( (latencyMs / 1000) * 0.8 ).toFixed(2) + 's'; // Model Beta is theoretically optimized
      
      res.json(result);
    } catch (err: any) {
      console.error("Evaluation endpoint error:", err);
      res.status(500).json({ error: "Failed to evaluate query on Gemini: " + err.message });
    }
  });

  // API Route: AI-powered Semantic Search over console ledger, rules, and violations
  app.post("/api/semantic-search", async (req, res) => {
    try {
      const { query, memories, rules, violations } = req.body;
      if (!query || typeof query !== "string") {
        return res.status(400).json({ error: "No search query provided" });
      }

      // Check if real Gemini API key is configured
      const hasApiKey = process.env.GEMINI_API_KEY && 
                        process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY" && 
                        process.env.GEMINI_API_KEY !== "dummy_key";

      if (!hasApiKey) {
        const q = query.toLowerCase().trim();
        
        const matchedMemories = (memories || []).filter((item: any) =>
          item.id.toLowerCase().includes(q) ||
          item.type.toLowerCase().includes(q) ||
          item.content.toLowerCase().includes(q) ||
          (q === "pii" && item.sensitivity === "high") ||
          (q === "sensitive" && item.sensitivity === "high") ||
          (q === "api" && item.content.toLowerCase().includes("api"))
        ).map((item: any) => item.id);

        const matchedRules = (rules || []).filter((item: any) =>
          item.id.toLowerCase().includes(q) ||
          item.name.toLowerCase().includes(q) ||
          item.condition.toLowerCase().includes(q) ||
          (q === "pii" && item.name.toLowerCase().includes("pii")) ||
          (q === "domain" && item.name.toLowerCase().includes("domain")) ||
          (q === "sandbox" && item.condition.toLowerCase().includes("sandbox"))
        ).map((item: any) => item.id);

        const matchedViolations = (violations || []).filter((item: any) =>
          item.id.toLowerCase().includes(q) ||
          item.ruleName.toLowerCase().includes(q) ||
          item.inputTrigger.toLowerCase().includes(q) ||
          (q === "security" && item.severity === "critical") ||
          (q === "critical" && item.severity === "critical") ||
          (q === "leak" && item.inputTrigger.toLowerCase().includes("leak"))
        ).map((item: any) => item.id);

        const aiExplanation = `[Offline Smart Match] Detected ${matchedMemories.length + matchedRules.length + matchedViolations.length} records matching the concept "${query}". Configure a valid process.env.GEMINI_API_KEY to upgrade this to full cognitive semantic similarity modeling.`;

        return res.json({
          matchedMemoryIds: matchedMemories,
          matchedRuleIds: matchedRules,
          matchedViolationIds: matchedViolations,
          aiExplanation
        });
      }

      const systemInstruction = `You are a high-fidelity semantic security search engine inside the Sovereign AI Console.
Evaluate the given query and the array items (memories, rules, violations) and find items that are semantically relevant (synonyms, conceptual overlaps, context).
Be flexible and match overlapping concepts (e.g., if search query is "leak" or "unsecure", match PII leak rules, domain restrictions, and critical severity logs).
Return exactly a JSON object containing:
1. matchedMemoryIds: string[] (array of matched memory IDs)
2. matchedRuleIds: string[] (array of matched rule IDs)
3. matchedViolationIds: string[] (array of matched violation IDs)
4. aiExplanation: string (a concise 1-2 sentence overview of why these items are semantically relevant)

Return valid JSON and nothing else.`;

      const promptPayload = `Search query: "${query}"

Memories: ${JSON.stringify(memories || [])}
Rules: ${JSON.stringify(rules || [])}
Violations: ${JSON.stringify(violations || [])}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: promptPayload,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              matchedMemoryIds: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              matchedRuleIds: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              matchedViolationIds: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              aiExplanation: { type: Type.STRING }
            },
            required: ["matchedMemoryIds", "matchedRuleIds", "matchedViolationIds", "aiExplanation"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response string from Gemini model");
      }

      const result = JSON.parse(responseText);
      res.json(result);
    } catch (err: any) {
      console.error("Semantic search error:", err);
      res.status(500).json({ error: "Failed to perform AI semantic search: " + err.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

startServer().catch(console.error);
