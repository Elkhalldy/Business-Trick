import {
  AIWorkforcePlan,
  BusinessContext,
  ConsultationResult,
  ReplyTone,
  SwotState,
} from '../types/aiAgents';

async function postJson<T>(url: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const aiOrchestrator = {
  async consult(params: {
    problem: string;
    context: BusinessContext;
    dnaPrompt: string;
    toneInstruction: string;
    academyTools: string[];
    history?: Array<{ role: 'user' | 'assistant'; text: string }>;
  }): Promise<ConsultationResult> {
    const data = await postJson<{ result: ConsultationResult }>('/api/ai/consult', params);
    return data.result;
  },

  async buildProject(params: {
    ideaDescription: string;
    capital: number;
    currency: string;
    targetMonths: number;
    context: BusinessContext;
    dnaPrompt: string;
    toneInstruction: string;
  }) {
    const data = await postJson<{ result: Record<string, unknown> }>('/api/ai/project-builder', params);
    return data.result;
  },

  async restructure(params: {
    symptoms: string;
    financialsSummary: string;
    orgIssues: string;
    context: BusinessContext;
    dnaPrompt: string;
    toneInstruction: string;
  }) {
    const data = await postJson<{ result: Record<string, unknown> }>('/api/ai/restructure', params);
    return data.result;
  },

  async runFramework(params: {
    frameworkName: string;
    userInputs: string;
    depthMode: 'pareto' | 'open';
    context: BusinessContext;
    dnaPrompt: string;
    toneInstruction: string;
  }) {
    const data = await postJson<{ result: Record<string, unknown> }>('/api/ai/framework', params);
    return data.result;
  },

  async validateSwotInputs(params: {
    swot: SwotState;
    depthMode: 'pareto' | 'open';
    context: BusinessContext;
    dnaPrompt: string;
    toneInstruction: string;
  }) {
    const data = await postJson<{ result: Record<string, unknown> }>('/api/ai/validate-inputs', params);
    return data.result;
  },

  async generateQuestions(params: {
    toolName: string;
    context: BusinessContext;
    dnaPrompt: string;
    toneInstruction: string;
  }) {
    const data = await postJson<{
      result: { briefing: string; groups: Array<{ groupTitle: string; questions: string[] }> };
    }>('/api/ai/generate-questions', params);
    return data.result;
  },

  async decodeGlossaryTerm(params: {
    query: string;
    replyTone: ReplyTone;
    context: BusinessContext;
    dnaPrompt: string;
  }) {
    const data = await postJson<{
      result: {
        term: string;
        arabicTitle: string;
        category: string;
        simpleExplanation: string;
        fieldExample: string;
        formulaOrRule?: string;
        howToUseInWork: string;
      };
    }>('/api/ai/glossary', params);
    return data.result;
  },

  async askTutor(params: {
    message: string;
    history: Array<{ role: 'user' | 'assistant'; text: string }>;
    context: BusinessContext;
    dnaPrompt: string;
    toneInstruction: string;
  }) {
    const data = await postJson<{ reply: string }>('/api/ai/tutor', params);
    return data.reply;
  },

  async generateWorkforceBlueprint(params: {
    planSummary: string;
    context: BusinessContext;
    dnaPrompt: string;
    toneInstruction: string;
  }): Promise<AIWorkforcePlan> {
    const data = await postJson<{ result: AIWorkforcePlan }>('/api/ai/workforce', params);
    return data.result;
  },

  async handleObjection(params: {
    originalOutput: string;
    objectionText: string;
    context: BusinessContext;
    dnaPrompt: string;
    toneInstruction: string;
  }) {
    const data = await postJson<{
      result: {
        assessment: string;
        revisedRecommendation: string;
        updatedSteps: string[];
        dnaLearningNote: string;
      };
    }>('/api/ai/objection', params);
    return data.result;
  },

  async synthesizeVoiceover(text: string, voiceName = 'Charon'): Promise<string> {
    const data = await postJson<{ audioBase64: string; mimeType: string }>('/api/ai/tts', {
      text,
      voiceName,
    });
    return `data:${data.mimeType};base64,${data.audioBase64}`;
  },

  async extractDnaFromGuide(guideTitle: string, guideContent: string) {
    const data = await postJson<{
      result: {
        dnaAddition: string;
        linkedTools: string[];
        voiceScriptEgyptian: string;
      };
    }>('/api/ai/extract-dna', { guideTitle, guideContent });
    return data.result;
  },
};
