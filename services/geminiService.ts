
import { GoogleGenAI, Type } from "@google/genai";
import { Transaction, Budget, SavingsGoal, HouseholdProfile, Store, Category } from "../types";

/**
 * Gets financial advice using Gemini 3 Flash.
 * Flash is generally more robust for structured JSON output in this environment.
 */
export const getFinancialAdvice = async (
  transactions: Transaction[],
  budgets: Budget[],
  goals: SavingsGoal[],
  profile: HouseholdProfile
) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const stateSummary = {
    household: profile,
    recentTransactions: transactions.slice(0, 10).map(t => ({
      amt: t.amount,
      cat: t.category,
      type: t.type,
      desc: t.description
    })),
    budgets: budgets.map(b => ({ cat: b.category, limit: b.limit, spent: b.spent })),
    goals: goals.map(g => ({ name: g.name, target: g.targetAmount, current: g.currentAmount }))
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Current state: ${JSON.stringify(stateSummary)}`,
      config: {
        systemInstruction: "You are an elite financial advisor. Analyze the user's data and provide 3 unique actionable advice items. One for budgeting safety, one for savings optimization, and one for encouraging positive behavior. You must return exactly 3 items in the specified JSON format.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Short catchy title" },
              message: { type: Type.STRING, description: "The advice message" },
              type: { type: Type.STRING, description: "One of: budget, savings, shopping, success" },
              reasoning: { type: Type.STRING, description: "Why this advice was given" }
            },
            required: ["title", "message", "type", "reasoning"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text.trim());
  } catch (error) {
    console.error("Gemini Advice Error:", error);
    // Return safe fallback advice if RPC fails
    return [
      {
        title: "Manual Review Needed",
        message: "We're having trouble connecting to the AI brain. Please review your recent expenditures manually.",
        type: "budget",
        reasoning: "Connection timeout or model unavailability."
      }
    ];
  }
};

/**
 * Translates coordinates to a friendly place name using Gemini.
 */
export const getFriendlyLocationName = async (lat: number, lng: number) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `I am at coordinates ${lat}, ${lng}. What is the name of this neighborhood and city? Return only the "Neighborhood, City" string.`,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: { 
            latLng: { latitude: lat, longitude: lng } 
          }
        }
      }
    });
    return response.text?.trim() || `${lat.toFixed(2)}, ${lng.toFixed(2)}`;
  } catch (error) {
    return `${lat.toFixed(2)}, ${lng.toFixed(2)}`;
  }
};

/**
 * Checks affordability with location awareness and categorical context.
 * Note: Uses 2.5 Flash for Maps tool compatibility.
 */
export const canIAffordThis = async (
  item: string,
  price: number,
  category: Category,
  budgets: Budget[],
  balance: number,
  currencySymbol: string = '$',
  coords?: { lat: number; lng: number }
) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const targetBudget = budgets.find(b => b.category === category);
  const remainingInCat = targetBudget ? (targetBudget.limit - targetBudget.spent) : balance;

  const prompt = `
    VERDICT ANALYSIS:
    I want to buy "${item}" for ${currencySymbol}${price.toFixed(2)} in the ${category} category.
    My current ${category} budget has ${currencySymbol}${remainingInCat.toFixed(2)} left.
    My total bank balance is ${currencySymbol}${balance.toFixed(2)}.
    
    Check local pricing for "${item}" in this area if coordinates are provided.
    
    Instructions:
    1. Start your response with one of these keywords: [SAFE], [CAUTION], or [RISKY].
    2. Provide a 2-sentence explanation of why, considering the ${category} budget and total liquidity.
    3. If there's a cheaper alternative nearby, mention it.
  `;
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: coords ? {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: { latitude: coords.lat, longitude: coords.lng }
          }
        }
      } : undefined
    });
    return response.text;
  } catch (error) {
    return "[CAUTION] Connectivity error. Please check your manual budget limits for " + category + ".";
  }
};

/**
 * Searches for real-time deals using Search and Maps.
 */
export const searchStoreDeals = async (query: string, coords?: { lat: number; lng: number }) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Find the best current deals and stores for: ${query}. Provide a helpful summary of where to go and what to buy.`,
      config: {
        tools: [{ googleSearch: {} }, { googleMaps: {} }],
        toolConfig: coords ? {
          retrievalConfig: {
            latLng: {
              latitude: coords.lat,
              longitude: coords.lng
            }
          }
        } : undefined
      },
    });

    return {
      text: response.text,
      sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
    };
  } catch (error) {
    console.error("Search Grounding Error:", error);
    return { text: "Error fetching real-time data.", sources: [] };
  }
};

/**
 * Provides store-specific advice without restricted JSON response types.
 */
export const getStoreInsights = async (storeNames: string[], coords: { lat: number; lng: number }) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `
    Provide a one-sentence tip for each of these stores near me: ${storeNames.join(', ')}.
    Focus on price trends or current deals. 
    Format as:
    Store Name: [Tip]
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: { 
            latLng: { latitude: coords.lat, longitude: coords.lng } 
          }
        }
      }
    });
    
    const lines = response.text?.split('\n') || [];
    const mapping: Record<string, string> = {};
    lines.forEach(line => {
      const [name, ...tip] = line.split(':');
      if (name && tip.length > 0) mapping[name.trim()] = tip.join(':').trim();
    });
    return mapping;
  } catch (error) {
    return {};
  }
};
