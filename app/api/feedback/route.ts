import { GoogleGenAI } from '@google/genai';
import { Question, UserResponse, QuestionFeedback, SessionFeedback } from '@/lib/types';

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return Response.json(
      { error: 'Service unavailable: API key not configured' },
      { status: 500 }
    );
  }

  let questions: Question[];
  let responses: UserResponse[];

  try {
    const body = await request.json();
    questions = body.questions;
    responses = body.responses;

    if (!Array.isArray(questions) || !Array.isArray(responses)) {
      return Response.json(
        { error: 'Invalid request: questions and responses must be arrays' },
        { status: 400 }
      );
    }
  } catch {
    return Response.json(
      { error: 'Invalid request body' },
      { status: 400 }
    );
  }

  const ai = new GoogleGenAI({ apiKey });

  const systemPrompt = `You are an expert interview coach. Evaluate the following interview responses.

For each question-response pair, provide:
- relevanceScore (1.0-10.0): How well the response addresses the question
- clarityScore (1.0-10.0): How clearly and coherently the response is communicated
- summary: A 1-2 sentence evaluation
- strengths: An array of 2-3 specific positive aspects
- improvementArea: The single most important thing to improve

Return your evaluation as a JSON object with a "questionFeedbacks" array.`;

  const userContent = questions.map((q, i) => {
    const response = responses.find((r) => r.questionId === q.id);
    return `Question ${i + 1} (ID: ${q.id}): ${q.text}\nResponse: ${response?.transcription || '(no response)'}`;
  }).join('\n\n');

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: userContent,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'object' as const,
          properties: {
            questionFeedbacks: {
              type: 'array' as const,
              items: {
                type: 'object' as const,
                properties: {
                  questionId: { type: 'string' as const },
                  relevanceScore: { type: 'number' as const },
                  clarityScore: { type: 'number' as const },
                  summary: { type: 'string' as const },
                  strengths: {
                    type: 'array' as const,
                    items: { type: 'string' as const },
                  },
                  improvementArea: { type: 'string' as const },
                },
                required: ['questionId', 'relevanceScore', 'clarityScore', 'summary', 'strengths', 'improvementArea'],
              },
            },
          },
          required: ['questionFeedbacks'],
        },
      },
    });

    const text = response.text;

    if (!text) {
      return Response.json(
        { error: 'Empty response from AI model' },
        { status: 502 }
      );
    }

    // Clean potential markdown code block wrapping
    const cleanedText = text.replace(/^```(?:json)?\s*\n?/i, '').replace(/\n?```\s*$/i, '').trim();

    let parsed: Record<string, unknown>;

    try {
      parsed = JSON.parse(cleanedText);
    } catch {
      return Response.json(
        { error: 'Failed to parse AI response' },
        { status: 502 }
      );
    }

    // Handle various response shapes from Gemini
    let feedbackArray: QuestionFeedback[] | undefined;

    if (Array.isArray(parsed.questionFeedbacks)) {
      feedbackArray = parsed.questionFeedbacks as QuestionFeedback[];
    } else if (Array.isArray(parsed)) {
      // Gemini sometimes returns the array directly
      feedbackArray = parsed as unknown as QuestionFeedback[];
    } else {
      // Try to find an array value in the response object
      const arrayValue = Object.values(parsed).find(Array.isArray);
      if (arrayValue) {
        feedbackArray = arrayValue as QuestionFeedback[];
      }
    }

    if (!feedbackArray || feedbackArray.length === 0) {
      return Response.json(
        { error: 'Malformed AI response: missing questionFeedbacks array' },
        { status: 502 }
      );
    }

    const questionFeedbacks: QuestionFeedback[] = feedbackArray;

    const overallRelevanceScore = Math.round(
      (questionFeedbacks.reduce((sum, f) => sum + f.relevanceScore, 0) / questionFeedbacks.length) * 10
    ) / 10;

    const overallClarityScore = Math.round(
      (questionFeedbacks.reduce((sum, f) => sum + f.clarityScore, 0) / questionFeedbacks.length) * 10
    ) / 10;

    const sessionFeedback: SessionFeedback = {
      overallRelevanceScore,
      overallClarityScore,
      questionFeedbacks,
    };

    return Response.json(sessionFeedback);
  } catch (error) {
    console.error('Gemini API error:', error);
    return Response.json(
      { error: 'Failed to generate feedback. Please try again.' },
      { status: 502 }
    );
  }
}
