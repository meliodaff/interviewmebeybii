# Design Document: AI Interview Prep

## Overview

The AI Interview Prep application is a Next.js web application that guides users through structured interview practice sessions. Users select a category (Behavioral, Technical, or Situational), answer questions via speech input with real-time transcription, and receive AI-generated performance feedback.

### Key Design Decisions

1. **Next.js (App Router)**: Provides server-side API routes for secure AI calls, file-based routing for the session flow, and React Server Components where appropriate. The App Router keeps the project modern and aligned with Next.js conventions.

2. **Google Gemini 2.5 Flash**: Used for evaluating interview responses. The `@google/genai` SDK communicates with the Gemini API from a Next.js Route Handler, keeping the API key server-side. Gemini 2.5 Flash offers low latency and strong reasoning at low cost — ideal for structured feedback generation.

3. **Web Speech API (browser-native)**: The `SpeechRecognition` interface provides zero-dependency speech-to-text. No external transcription service is needed. Supported in Chrome, Edge, and Safari with graceful fallback messaging for unsupported browsers.

4. **State Machine Pattern**: The session flow (Category Selection → Question Answering → Feedback Review) is modeled as a finite state machine in React state, preventing invalid transitions and simplifying navigation logic.

5. **Static Question Bank**: Questions are stored as static data within the application. No database is needed for this MVP.

## Architecture

The application follows a client-server split leveraging Next.js conventions:

- **Client**: React components handle UI rendering, speech capture, and session state
- **Server**: A Next.js Route Handler proxies requests to the Gemini API, keeping credentials secure

```mermaid
graph TD
    subgraph Browser
        UI[React Client Components]
        SM[Session State - useReducer]
        SH[useSpeechRecognition Hook]
        WSA[Web Speech API]
        MIC[Microphone]
    end

    subgraph "Next.js Server"
        RH[Route Handler: /api/feedback]
        SDK["@google/genai SDK"]
    end

    subgraph "External"
        GEMINI[Google Gemini 2.5 Flash API]
    end

    UI --> SM
    UI --> SH
    SH --> WSA
    WSA --> MIC
    UI -->|POST responses| RH
    RH --> SDK
    SDK --> GEMINI
    GEMINI -->|Structured feedback JSON| SDK
    SDK --> RH
    RH -->|SessionFeedback| UI
```

### Session Flow State Machine

```mermaid
stateDiagram-v2
    [*] --> CategorySelection
    CategorySelection --> QuestionAnswering: selectCategory
    QuestionAnswering --> QuestionAnswering: nextQuestion
    QuestionAnswering --> GeneratingFeedback: allQuestionsCompleted
    GeneratingFeedback --> FeedbackReview: feedbackReceived
    FeedbackReview --> CategorySelection: startNewSession
```

### Project Structure

```
app/
├── page.tsx                    # Category selection (home)
├── interview/
│   └── page.tsx               # Question answering flow
├── feedback/
│   └── page.tsx               # Feedback review
├── api/
│   └── feedback/
│       └── route.ts           # Gemini API route handler
├── layout.tsx                 # Root layout
└── globals.css                # Global styles

components/
├── CategoryCard.tsx
├── QuestionDisplay.tsx
├── TranscriptionDisplay.tsx
├── RecordingControls.tsx
├── ProgressIndicator.tsx
├── OverallMetrics.tsx
├── QuestionFeedback.tsx
└── ScoreIndicator.tsx

lib/
├── questions.ts               # Static question bank
├── session-reducer.ts         # Session state machine reducer
├── speech-recognition.ts      # useSpeechRecognition hook
├── feedback-service.ts        # Client-side fetch to /api/feedback
└── types.ts                   # Shared TypeScript interfaces

```

## Components and Interfaces

### Page Components

| Page | Route | Responsibility |
|------|-------|---------------|
| Category Selection | `/` | Displays three category cards; navigates to interview on selection |
| Interview | `/interview` | Manages question flow, speech recording, and response collection |
| Feedback | `/feedback` | Displays overall and per-question feedback; offers restart |

### UI Components

| Component | Responsibility |
|-----------|---------------|
| `CategoryCard` | Renders a single category with name, description, and selection action |
| `QuestionDisplay` | Shows current question text prominently |
| `TranscriptionDisplay` | Renders interim (gray/italic) and finalized (black/normal) transcript text |
| `RecordingControls` | Start/stop microphone button with recording state indicator |
| `ProgressIndicator` | Shows "Question X of Y" progress |
| `OverallMetrics` | Displays averaged relevance and clarity scores with visual bars |
| `QuestionFeedback` | Per-question card: scores, summary, strengths, improvement area |
| `ScoreIndicator` | Renders a 1-10 score with color-coded progress bar |

### Core TypeScript Interfaces

```typescript
// lib/types.ts

interface Category {
  id: string;
  name: 'Behavioral' | 'Technical' | 'Situational';
  description: string;
  questions: Question[];
}

interface Question {
  id: string;
  text: string;
  categoryId: string;
}

interface UserResponse {
  questionId: string;
  transcription: string;
}

interface QuestionFeedback {
  questionId: string;
  relevanceScore: number;   // 1.0 - 10.0
  clarityScore: number;     // 1.0 - 10.0
  summary: string;
  strengths: string[];
  improvementArea: string;
}

interface SessionFeedback {
  overallRelevanceScore: number;  // averaged, 1.0 - 10.0
  overallClarityScore: number;    // averaged, 1.0 - 10.0
  questionFeedbacks: QuestionFeedback[];
}
```

### Speech Recognition Hook

```typescript
// lib/speech-recognition.ts

interface UseSpeechRecognitionReturn {
  isListening: boolean;
  isSupported: boolean;
  interimTranscript: string;
  finalTranscript: string;
  error: SpeechError | null;
  startListening: () => void;
  stopListening: () => void;
  resetTranscript: () => void;
}

type SpeechError = 'not-allowed' | 'no-speech' | 'network' | 'unsupported';
```

The hook wraps the browser's `webkitSpeechRecognition` / `SpeechRecognition` API with:
- `continuous: true` for ongoing recognition during a response
- `interimResults: true` for real-time transcription display
- Error mapping from the native `SpeechRecognitionErrorEvent` codes to the `SpeechError` union

### Session State Machine

```typescript
// lib/session-reducer.ts

type SessionPhase =
  | 'category-selection'
  | 'question-answering'
  | 'generating-feedback'
  | 'feedback-review';

interface SessionState {
  phase: SessionPhase;
  selectedCategory: Category | null;
  currentQuestionIndex: number;
  responses: UserResponse[];
  feedback: SessionFeedback | null;
  isLoading: boolean;
  error: string | null;
}

type SessionAction =
  | { type: 'SELECT_CATEGORY'; payload: Category }
  | { type: 'SUBMIT_RESPONSE'; payload: UserResponse }
  | { type: 'NEXT_QUESTION' }
  | { type: 'FEEDBACK_LOADING' }
  | { type: 'FEEDBACK_RECEIVED'; payload: SessionFeedback }
  | { type: 'FEEDBACK_ERROR'; payload: string }
  | { type: 'START_NEW_SESSION' };
```

State transitions enforce the flow constraints:
- Cannot advance to feedback until all questions are answered
- Cannot go back to questions from feedback (only restart)
- Loading state prevents duplicate submissions

### Feedback API Route Handler

```typescript
// app/api/feedback/route.ts

// POST /api/feedback
// Request body: { questions: Question[], responses: UserResponse[] }
// Response body: SessionFeedback

// Uses @google/genai SDK:
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Calls ai.models.generateContent with model: 'gemini-2.5-flash'
// Uses structured JSON output via a system prompt that specifies the response schema
```

### Gemini Prompt Design

The system prompt instructs Gemini to act as an interview coach and return structured JSON:

```
You are an expert interview coach. Evaluate the following interview responses.

For each question-response pair, provide:
- relevanceScore (1.0-10.0): How well the response addresses the question
- clarityScore (1.0-10.0): How clearly and coherently the response is communicated
- summary: A 1-2 sentence evaluation
- strengths: An array of 2-3 specific positive aspects
- improvementArea: The single most important thing to improve

Return your evaluation as valid JSON matching this schema:
{
  "questionFeedbacks": [
    {
      "questionId": string,
      "relevanceScore": number,
      "clarityScore": number,
      "summary": string,
      "strengths": string[],
      "improvementArea": string
    }
  ]
}
```

The route handler then computes overall scores by averaging per-question scores before returning the complete `SessionFeedback` object.

## Data Models

### Question Bank

Questions are stored as a static TypeScript module. Each category contains 5 predefined questions for the MVP:

```typescript
// lib/questions.ts

export const categories: Category[] = [
  {
    id: 'behavioral',
    name: 'Behavioral',
    description: 'Questions about past experiences and how you handled workplace situations',
    questions: [
      { id: 'b1', text: 'Tell me about a time you faced a conflict at work...', categoryId: 'behavioral' },
      // ... 4 more
    ]
  },
  {
    id: 'technical',
    name: 'Technical',
    description: 'Questions testing technical knowledge and problem-solving approach',
    questions: [
      { id: 't1', text: 'Explain how you would design a scalable web application...', categoryId: 'technical' },
      // ... 4 more
    ]
  },
  {
    id: 'situational',
    name: 'Situational',
    description: 'Hypothetical scenarios to assess your decision-making and judgment',
    questions: [
      { id: 's1', text: 'If you were assigned a project with an unrealistic deadline...', categoryId: 'situational' },
      // ... 4 more
    ]
  }
];
```

### Score Calculation

Overall scores are arithmetic means of per-question scores, rounded to one decimal place:

```typescript
const overallRelevance = questionFeedbacks.reduce((sum, f) => sum + f.relevanceScore, 0) / questionFeedbacks.length;
const overallClarity = questionFeedbacks.reduce((sum, f) => sum + f.clarityScore, 0) / questionFeedbacks.length;
```

### Score Visual Mapping

| Score Range | Color | Label |
|-------------|-------|-------|
| 1.0 – 3.9 | Red (`#EF4444`) | Needs Improvement |
| 4.0 – 6.9 | Amber (`#F59E0B`) | Developing |
| 7.0 – 10.0 | Green (`#10B981`) | Strong |

### Session Data Flow

```mermaid
sequenceDiagram
    participant User
    participant Browser
    participant NextAPI as /api/feedback
    participant Gemini as Gemini 2.5 Flash

    User->>Browser: Select category
    Browser->>Browser: Load questions, start session

    loop For each question
        User->>Browser: Start recording
        Browser->>Browser: Web Speech API captures audio
        Browser->>Browser: Display interim transcript
        User->>Browser: Stop recording
        Browser->>Browser: Store finalized response
    end

    Browser->>NextAPI: POST { questions, responses }
    NextAPI->>Gemini: generateContent (prompt + responses)
    Gemini-->>NextAPI: JSON feedback
    NextAPI->>NextAPI: Compute overall scores
    NextAPI-->>Browser: SessionFeedback
    Browser->>Browser: Navigate to feedback view
```

## Error Handling

| Scenario | Handling |
|----------|----------|
| Browser doesn't support Web Speech API | Show message: "Your browser doesn't support speech recognition. Please use Chrome, Edge, or Safari." Disable recording controls. |
| Microphone permission denied | Show message: "Microphone access is required. Please allow microphone access in your browser settings." |
| No speech detected | Show message: "No speech detected. Please try again." Allow re-recording. |
| Gemini API request fails (network/timeout) | Show error on feedback page with "Retry" button. Preserve responses so user doesn't need to re-record. |
| Gemini returns malformed JSON | Attempt to parse partial response. If unparseable, show generic error with retry option. |
| Empty transcription submitted | Prevent advancing to next question if transcription is empty. Show prompt to record a response. |
| API key not configured | Route handler returns 500 with message. Client shows "Service unavailable" error. |

## Testing Strategy

This is an MVP focused on getting the application working. Formal automated testing is deferred to a later iteration.

**Manual validation approach for MVP:**
- Verify speech recognition works across Chrome, Edge, and Safari
- Confirm the session flow prevents invalid navigation (e.g., skipping to feedback)
- Validate Gemini returns properly structured feedback JSON
- Check score display formatting (one decimal place, correct color mapping)
- Test microphone permission denial and unsupported browser scenarios

**Future testing considerations (post-MVP):**
- Unit tests for the session reducer state transitions
- Integration tests for the `/api/feedback` route handler
- Component tests for score display and transcription rendering
- End-to-end tests for the full session flow
