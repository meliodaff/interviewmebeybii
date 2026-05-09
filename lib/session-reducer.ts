import { Category, UserResponse, SessionFeedback } from './types';

export type SessionPhase =
  | 'category-selection'
  | 'question-answering'
  | 'generating-feedback'
  | 'feedback-review';

export interface SessionState {
  phase: SessionPhase;
  selectedCategory: Category | null;
  currentQuestionIndex: number;
  responses: UserResponse[];
  feedback: SessionFeedback | null;
  isLoading: boolean;
  error: string | null;
}

export type SessionAction =
  | { type: 'SELECT_CATEGORY'; payload: Category }
  | { type: 'SUBMIT_RESPONSE'; payload: UserResponse }
  | { type: 'NEXT_QUESTION' }
  | { type: 'FEEDBACK_LOADING' }
  | { type: 'FEEDBACK_RECEIVED'; payload: SessionFeedback }
  | { type: 'FEEDBACK_ERROR'; payload: string }
  | { type: 'START_NEW_SESSION' };

export const initialSessionState: SessionState = {
  phase: 'category-selection',
  selectedCategory: null,
  currentQuestionIndex: 0,
  responses: [],
  feedback: null,
  isLoading: false,
  error: null,
};

export function sessionReducer(
  state: SessionState,
  action: SessionAction
): SessionState {
  switch (action.type) {
    case 'SELECT_CATEGORY': {
      // Only allow category selection from the category-selection phase
      if (state.phase !== 'category-selection') {
        return state;
      }
      return {
        ...state,
        phase: 'question-answering',
        selectedCategory: action.payload,
        currentQuestionIndex: 0,
        responses: [],
        feedback: null,
        error: null,
      };
    }

    case 'SUBMIT_RESPONSE': {
      // Only allow submitting responses during question-answering phase
      if (state.phase !== 'question-answering') {
        return state;
      }
      return {
        ...state,
        responses: [...state.responses, action.payload],
      };
    }

    case 'NEXT_QUESTION': {
      // Only allow advancing during question-answering phase
      if (state.phase !== 'question-answering' || !state.selectedCategory) {
        return state;
      }

      const totalQuestions = state.selectedCategory.questions.length;
      const nextIndex = state.currentQuestionIndex + 1;

      // If all questions have been answered, transition to generating-feedback
      if (nextIndex >= totalQuestions) {
        return {
          ...state,
          phase: 'generating-feedback',
          isLoading: true,
        };
      }

      return {
        ...state,
        currentQuestionIndex: nextIndex,
      };
    }

    case 'FEEDBACK_LOADING': {
      // Only allow from question-answering or generating-feedback phase
      if (
        state.phase !== 'question-answering' &&
        state.phase !== 'generating-feedback'
      ) {
        return state;
      }
      return {
        ...state,
        phase: 'generating-feedback',
        isLoading: true,
        error: null,
      };
    }

    case 'FEEDBACK_RECEIVED': {
      // Only allow receiving feedback during generating-feedback phase
      if (state.phase !== 'generating-feedback') {
        return state;
      }
      return {
        ...state,
        phase: 'feedback-review',
        feedback: action.payload,
        isLoading: false,
        error: null,
      };
    }

    case 'FEEDBACK_ERROR': {
      // Only allow errors during generating-feedback phase
      if (state.phase !== 'generating-feedback') {
        return state;
      }
      return {
        ...state,
        isLoading: false,
        error: action.payload,
      };
    }

    case 'START_NEW_SESSION': {
      // Allow restarting from feedback-review or generating-feedback (on error)
      if (
        state.phase !== 'feedback-review' &&
        state.phase !== 'generating-feedback'
      ) {
        return state;
      }
      return { ...initialSessionState };
    }

    default:
      return state;
  }
}
