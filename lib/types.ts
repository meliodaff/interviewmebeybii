export interface Category {
  id: string;
  name: 'Behavioral' | 'Technical' | 'Situational';
  description: string;
  questions: Question[];
}

export interface Question {
  id: string;
  text: string;
  categoryId: string;
}

export interface UserResponse {
  questionId: string;
  transcription: string;
}

export interface QuestionFeedback {
  questionId: string;
  relevanceScore: number; // 1.0 - 10.0
  clarityScore: number; // 1.0 - 10.0
  summary: string;
  strengths: string[];
  improvementArea: string;
}

export interface SessionFeedback {
  overallRelevanceScore: number; // averaged, 1.0 - 10.0
  overallClarityScore: number; // averaged, 1.0 - 10.0
  questionFeedbacks: QuestionFeedback[];
}

export type SpeechError = 'not-allowed' | 'no-speech' | 'network' | 'unsupported';
