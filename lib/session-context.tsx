'use client';

import {
  createContext,
  useContext,
  useReducer,
  useCallback,
  ReactNode,
} from 'react';
import { Category, UserResponse, SessionFeedback } from './types';
import {
  SessionState,
  SessionAction,
  sessionReducer,
  initialSessionState,
  SessionPhase,
} from './session-reducer';

interface SessionContextValue {
  state: SessionState;
  dispatch: (action: SessionAction) => void;
  selectCategory: (category: Category) => void;
  submitResponse: (response: UserResponse) => void;
  advanceQuestion: () => void;
  setFeedbackLoading: () => void;
  setFeedbackReceived: (feedback: SessionFeedback) => void;
  setFeedbackError: (message: string) => void;
  startNewSession: () => void;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(sessionReducer, initialSessionState);

  const selectCategory = useCallback((category: Category) => {
    dispatch({ type: 'SELECT_CATEGORY', payload: category });
  }, []);

  const submitResponse = useCallback((response: UserResponse) => {
    dispatch({ type: 'SUBMIT_RESPONSE', payload: response });
  }, []);

  const advanceQuestion = useCallback(() => {
    dispatch({ type: 'NEXT_QUESTION' });
  }, []);

  const setFeedbackLoading = useCallback(() => {
    dispatch({ type: 'FEEDBACK_LOADING' });
  }, []);

  const setFeedbackReceived = useCallback((feedback: SessionFeedback) => {
    dispatch({ type: 'FEEDBACK_RECEIVED', payload: feedback });
  }, []);

  const setFeedbackError = useCallback((message: string) => {
    dispatch({ type: 'FEEDBACK_ERROR', payload: message });
  }, []);

  const startNewSession = useCallback(() => {
    dispatch({ type: 'START_NEW_SESSION' });
  }, []);

  return (
    <SessionContext.Provider
      value={{
        state,
        dispatch,
        selectCategory,
        submitResponse,
        advanceQuestion,
        setFeedbackLoading,
        setFeedbackReceived,
        setFeedbackError,
        startNewSession,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession(): SessionContextValue {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
}

export type { SessionPhase };
