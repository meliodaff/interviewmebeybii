# Implementation Plan: AI Interview Prep

## Overview

Build a Next.js (App Router) application that guides users through structured interview practice sessions. Users select a category, answer questions via speech input with real-time transcription, and receive AI-generated feedback from Google Gemini 2.5 Flash.

## Tasks

- [x] 1. Set up project structure and shared types
  - [x] 1.1 Initialize Next.js project with App Router and TypeScript
    - Create the Next.js application with `create-next-app` using App Router
    - Install `@google/genai` SDK dependency
    - Configure environment variable `GEMINI_API_KEY` in `.env.local`
    - _Requirements: 8.1_

  - [x] 1.2 Define core TypeScript interfaces
    - Create `lib/types.ts` with `Category`, `Question`, `UserResponse`, `QuestionFeedback`, `SessionFeedback`, `SpeechError` types
    - _Requirements: 5.2, 5.3, 6.1, 6.2, 7.1, 7.2_

  - [x] 1.3 Create static question bank
    - Create `lib/questions.ts` with 5 questions per category (Behavioral, Technical, Situational)
    - Each category includes `id`, `name`, `description`, and `questions` array
    - _Requirements: 1.1, 1.2, 2.1_

- [x] 2. Implement session state management
  - [x] 2.1 Create session reducer and state machine
    - Create `lib/session-reducer.ts` with `SessionState`, `SessionAction`, and `SessionPhase` types
    - Implement reducer handling: `SELECT_CATEGORY`, `SUBMIT_RESPONSE`, `NEXT_QUESTION`, `FEEDBACK_LOADING`, `FEEDBACK_RECEIVED`, `FEEDBACK_ERROR`, `START_NEW_SESSION`
    - Enforce state machine transitions (cannot skip to feedback without answering all questions, cannot go back from feedback)
    - _Requirements: 8.1, 8.3, 2.4_

- [x] 3. Implement speech recognition hook
  - [x] 3.1 Create useSpeechRecognition custom hook
    - Create `lib/speech-recognition.ts` implementing the `UseSpeechRecognitionReturn` interface
    - Wrap browser `webkitSpeechRecognition`/`SpeechRecognition` API with `continuous: true` and `interimResults: true`
    - Handle error mapping from native error codes to `SpeechError` union type
    - Detect browser support and set `isSupported` flag
    - Expose `startListening`, `stopListening`, `resetTranscript` controls
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 4.1, 4.2, 4.3_

- [x] 4. Build the Category Selection page
  - [x] 4.1 Create CategoryCard component
    - Create `components/CategoryCard.tsx` displaying category name, description, and selection action
    - Style with visual distinction between categories
    - _Requirements: 1.3_

  - [x] 4.2 Implement home page with category selection
    - Create `app/page.tsx` rendering three CategoryCard components
    - On selection, store chosen category in session state and navigate to `/interview`
    - _Requirements: 1.1, 1.2, 8.1_

- [x] 5. Build the Interview page
  - [x] 5.1 Create QuestionDisplay component
    - Create `components/QuestionDisplay.tsx` showing the current question text prominently
    - _Requirements: 2.2_

  - [x] 5.2 Create ProgressIndicator component
    - Create `components/ProgressIndicator.tsx` showing "Question X of Y"
    - _Requirements: 2.3_

  - [x] 5.3 Create TranscriptionDisplay component
    - Create `components/TranscriptionDisplay.tsx` rendering interim text (gray/italic) and finalized text (black/normal)
    - _Requirements: 4.1, 4.2, 4.3_

  - [x] 5.4 Create RecordingControls component
    - Create `components/RecordingControls.tsx` with start/stop button and recording state indicator
    - Show unsupported browser message when speech API is unavailable
    - Show microphone permission error when access is denied
    - _Requirements: 3.1, 3.5_

  - [x] 5.5 Implement interview page with question flow
    - Create `app/interview/page.tsx` composing QuestionDisplay, ProgressIndicator, TranscriptionDisplay, and RecordingControls
    - Use `useReducer` with session reducer to manage state
    - Use `useSpeechRecognition` hook for speech capture
    - Prevent advancing if transcription is empty
    - On final question completion, trigger feedback generation
    - _Requirements: 2.1, 2.4, 3.2, 3.4, 8.1, 8.3_

- [x] 6. Checkpoint
  - Ensure the app builds without errors and the category selection through question answering flow works end-to-end. Ask the user if questions arise.

- [x] 7. Implement Gemini feedback API route
  - [x] 7.1 Create feedback service client
    - Create `lib/feedback-service.ts` with a function that POSTs questions and responses to `/api/feedback` and returns `SessionFeedback`
    - _Requirements: 5.1_

  - [x] 7.2 Implement /api/feedback route handler
    - Create `app/api/feedback/route.ts` using `@google/genai` SDK
    - Initialize `GoogleGenAI` with `process.env.GEMINI_API_KEY`
    - Construct system prompt instructing Gemini to evaluate responses and return structured JSON
    - Call `ai.models.generateContent` with model `gemini-2.5-flash`
    - Parse Gemini response JSON into `QuestionFeedback[]`
    - Compute overall relevance and clarity scores as averages (rounded to 1 decimal)
    - Return complete `SessionFeedback` object
    - Handle errors: missing API key (500), malformed Gemini response, network failures
    - _Requirements: 5.2, 5.3, 6.1, 6.2, 6.3, 6.4, 6.5, 7.1, 7.2, 7.3_

- [x] 8. Build the Feedback page
  - [x] 8.1 Create ScoreIndicator component
    - Create `components/ScoreIndicator.tsx` rendering a 1-10 score with color-coded progress bar
    - Apply color mapping: Red (1.0–3.9), Amber (4.0–6.9), Green (7.0–10.0)
    - Display score with one decimal place
    - _Requirements: 7.1, 7.2, 7.3, 7.4_

  - [x] 8.2 Create OverallMetrics component
    - Create `components/OverallMetrics.tsx` displaying averaged relevance and clarity scores using ScoreIndicator
    - _Requirements: 5.2, 5.3, 5.4_

  - [x] 8.3 Create QuestionFeedback component
    - Create `components/QuestionFeedback.tsx` showing per-question card with scores, summary, strengths list, and improvement area
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_

  - [x] 8.4 Implement feedback page
    - Create `app/feedback/page.tsx` composing OverallMetrics and QuestionFeedback components
    - Display overall metrics prominently at the top
    - List per-question feedback cards below
    - Show loading state while feedback is being generated
    - Show error state with retry button if API call fails
    - Provide "Start New Session" button to reset and return to category selection
    - _Requirements: 5.1, 5.4, 6.6, 8.1, 8.2_

- [x] 9. Wire session flow and navigation
  - [x] 9.1 Implement cross-page state management
    - Use React Context or URL search params to pass session state between pages (category selection → interview → feedback)
    - Ensure responses are preserved if feedback API fails (retry without re-recording)
    - _Requirements: 8.1, 8.3_

  - [x] 9.2 Add root layout and global styles
    - Update `app/layout.tsx` with application metadata and session context provider
    - Style `app/globals.css` with clean, accessible defaults
    - _Requirements: 8.1_

- [x] 10. Final checkpoint
  - Ensure the full application builds and the complete flow works: category selection → question answering with speech → feedback generation and display → new session restart. Ask the user if questions arise.

## Notes

- All code uses TypeScript with Next.js App Router conventions
- The `GEMINI_API_KEY` environment variable must be set for the feedback API to function
- Web Speech API requires HTTPS in production (localhost works for development)
- Speech recognition is best supported in Chrome, Edge, and Safari
