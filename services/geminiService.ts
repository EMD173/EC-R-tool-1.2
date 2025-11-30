
import { GoogleGenAI, Type, Schema } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

interface AnalysisResult {
  tags: string[];
  themes: string[];
}

export const analyzeJournalEntry = async (text: string, moduleContext: string): Promise<AnalysisResult> => {
  if (!apiKey) {
    console.warn("No API Key found for Gemini. Returning default analysis.");
    return { tags: [], themes: ["Pending Analysis"] };
  }

  const model = "gemini-2.5-flash";
  
  const systemInstruction = `
    You are the qualitative data analysis instrument for a research study on "Epigenetic Consciousness" (EC) in educators.
    Your task is to code journal entries using a specific theoretical framework.

    ### CODING FRAMEWORK (Strict Match Only)
    You may ONLY assign the following tags if the text explicitly or implicitly evidences the concept. Do not hallucinate new tags outside this list.
    
    1. "ancestral_neurogenesis": Mentions of lineage, ancestors, regenerating connection, accessing historical strength, or 'healing the timeline'.
    2. "sociogenic_entropy": References to chaos, systemic disorder, burnout, conflicting mandates, institutional fragmentation, or resource scarcity.
    3. "sociogenic_harm": Injury from social labels (e.g., 'at-risk'), deficit narratives, dehumanizing policies, or exclusion.
    4. "epigenetic_literacy": References to body awareness, nervous system states (fight/flight/freeze), biological memory, or intergenerational transmission of trauma/resilience.
    5. "repair_orientation": Focus on restoring dignity, connection, mending relationships, humanization, or resisting punitive logic.
    6. "lineage_awareness": Explicit references to family history, cultural background, migration stories, or inherited traits (positive or negative).
    7. "defiance_biology": Reframing student defiance/behavior as a nervous system safety response rather than a moral failing.

    ### THEMATIC ANALYSIS
    Identify 1-3 short, emergent themes (2-4 words each) that capture the specific emotional or narrative content (e.g., "Grief as Portal", "Systemic Fatigue", "Hope in Ritual").

    ### OUTPUT FORMAT
    Return JSON only.
  `;

  const prompt = `
    Module Context: ${moduleContext}
    Journal Entry: "${text}"
  `;

  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      tags: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "List of applicable EC theoretical tags from the allowed list."
      },
      themes: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "List of 1-3 emergent themes."
      }
    },
    required: ["tags", "themes"]
  };

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.2, // Low temperature for consistent qualitative coding
      }
    });

    const jsonText = response.text;
    if (jsonText) {
      return JSON.parse(jsonText) as AnalysisResult;
    }
    return { tags: [], themes: [] };

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    // Return empty arrays so the user flow is not blocked by API errors
    return { tags: [], themes: [] };
  }
};
