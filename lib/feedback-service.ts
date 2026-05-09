import { Question, UserResponse, SessionFeedback } from './types';

export async function generateFeedback(
  questions: Question[],
  responses: UserResponse[]
): Promise<SessionFeedback> {
  const res = await fetch('/api/feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ questions, responses }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(errorData.error || `Feedback request failed with status ${res.status}`);
  }

  const feedback: SessionFeedback = await res.json();
  return feedback;
}
