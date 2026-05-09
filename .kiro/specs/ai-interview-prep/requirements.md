# Requirements Document

## Introduction

The AI Interview Prep application helps users practice interview skills across three categories: Behavioral, Technical, and Situational. Users answer questions using speech-to-text input with real-time transcription feedback. After completing the interview session, the application provides detailed performance metrics and actionable feedback for each question and overall.

## Glossary

- **Application**: The AI Interview Prep web application
- **User**: A person using the application to practice interview skills
- **Category**: One of three interview question groupings: Behavioral, Technical, or Situational
- **Question_Set**: A predefined collection of interview questions within a Category
- **Speech_Engine**: The speech-to-text component that converts spoken audio into text
- **Transcription_Display**: The UI component that shows real-time text as the User speaks
- **Feedback_Engine**: The AI component that evaluates User responses and generates scores and feedback
- **Relevance_Score**: A numeric score indicating how well the response addresses the question asked
- **Clarity_Score**: A numeric score indicating how clearly and coherently the response is communicated
- **Feedback_Summary**: A brief textual evaluation of the response quality
- **Strengths**: Specific positive aspects identified in the User response
- **Improvement_Area**: The single most important aspect the User should focus on improving
- **Session**: A complete interview practice run from category selection through feedback review

## Requirements

### Requirement 1: Category Selection

**User Story:** As a User, I want to see and select from three interview categories, so that I can practice the type of interview questions most relevant to my needs.

#### Acceptance Criteria

1. THE Application SHALL display exactly three categories: Behavioral, Technical, and Situational
2. WHEN the User selects a Category, THE Application SHALL load the Question_Set associated with that Category
3. THE Application SHALL visually distinguish each Category with a label and description

### Requirement 2: Question Presentation

**User Story:** As a User, I want to be presented with interview questions one at a time, so that I can focus on answering each question individually.

#### Acceptance Criteria

1. WHEN a Category is selected, THE Application SHALL present questions from the Question_Set one at a time
2. THE Application SHALL display the current question text clearly and prominently
3. THE Application SHALL indicate the current question number and total number of questions in the Question_Set
4. WHEN the User completes a response, THE Application SHALL advance to the next question in the Question_Set

### Requirement 3: Speech-to-Text Input

**User Story:** As a User, I want to answer interview questions by speaking, so that I can simulate a real interview experience.

#### Acceptance Criteria

1. THE Application SHALL provide a control to start and stop speech recording for each question
2. WHEN the User activates speech recording, THE Speech_Engine SHALL begin converting spoken audio to text
3. WHILE the Speech_Engine is active, THE Transcription_Display SHALL update in real-time with the recognized text
4. WHEN the User stops speech recording, THE Speech_Engine SHALL finalize the transcription and store the complete response
5. IF the Speech_Engine fails to access the microphone, THEN THE Application SHALL display an error message indicating microphone access is required

### Requirement 4: Real-Time Transcription Display

**User Story:** As a User, I want to see my spoken words appear on screen as I speak, so that I can verify my response is being captured accurately.

#### Acceptance Criteria

1. WHILE the Speech_Engine is active, THE Transcription_Display SHALL show interim text results within 500 milliseconds of speech
2. THE Transcription_Display SHALL visually differentiate between interim (in-progress) text and finalized text
3. WHEN the Speech_Engine finalizes a segment, THE Transcription_Display SHALL replace interim text with the finalized transcription

### Requirement 5: Overall Feedback Metrics

**User Story:** As a User, I want to see an overall summary of my interview performance after completing all questions, so that I can understand my general readiness.

#### Acceptance Criteria

1. WHEN the User completes all questions in a Session, THE Application SHALL navigate to the feedback page
2. THE Feedback_Engine SHALL calculate and display an overall Relevance_Score averaged across all questions
3. THE Feedback_Engine SHALL calculate and display an overall Clarity_Score averaged across all questions
4. THE Application SHALL display the overall metrics prominently at the top of the feedback page

### Requirement 6: Per-Question Feedback

**User Story:** As a User, I want detailed feedback for each question I answered, so that I can identify specific areas of strength and improvement.

#### Acceptance Criteria

1. THE Feedback_Engine SHALL generate a Relevance_Score for each individual question response
2. THE Feedback_Engine SHALL generate a Clarity_Score for each individual question response
3. THE Feedback_Engine SHALL generate a Feedback_Summary for each individual question response
4. THE Feedback_Engine SHALL identify and list Strengths for each individual question response
5. THE Feedback_Engine SHALL identify exactly one Improvement_Area for each individual question response
6. THE Application SHALL display per-question metrics grouped by question, showing the question text alongside its feedback

### Requirement 7: Score Range and Format

**User Story:** As a User, I want scores presented in a consistent and understandable format, so that I can easily interpret my performance.

#### Acceptance Criteria

1. THE Feedback_Engine SHALL produce Relevance_Score values on a scale of 1 to 10
2. THE Feedback_Engine SHALL produce Clarity_Score values on a scale of 1 to 10
3. THE Application SHALL display scores with one decimal place precision
4. THE Application SHALL display a visual indicator (such as a color or progress bar) corresponding to the score value

### Requirement 8: Session Flow

**User Story:** As a User, I want a clear flow from start to finish, so that I know what step I am on and what comes next.

#### Acceptance Criteria

1. THE Application SHALL guide the User through the flow: Category Selection → Question Answering → Feedback Review
2. WHEN the User is on the feedback page, THE Application SHALL provide an option to start a new Session
3. IF the User has not answered all questions, THEN THE Application SHALL prevent navigation to the feedback page
