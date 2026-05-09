import { Category } from './types';

export const categories: Category[] = [
  {
    id: 'behavioral',
    name: 'Behavioral',
    description:
      'Questions about past experiences and how you handled workplace situations',
    questions: [
      {
        id: 'b1',
        text: 'Tell me about a time you faced a conflict at work. How did you handle it?',
        categoryId: 'behavioral',
      },
      {
        id: 'b2',
        text: 'Describe a situation where you had to meet a tight deadline. What steps did you take?',
        categoryId: 'behavioral',
      },
      {
        id: 'b3',
        text: 'Give an example of a time you showed leadership in a team setting.',
        categoryId: 'behavioral',
      },
      {
        id: 'b4',
        text: 'Tell me about a time you received critical feedback. How did you respond?',
        categoryId: 'behavioral',
      },
      {
        id: 'b5',
        text: 'Describe a situation where you had to adapt to a significant change at work.',
        categoryId: 'behavioral',
      },
    ],
  },
  {
    id: 'technical',
    name: 'Technical',
    description:
      'Questions testing technical knowledge and problem-solving approach',
    questions: [
      {
        id: 't1',
        text: 'Explain how you would design a scalable web application that handles millions of users.',
        categoryId: 'technical',
      },
      {
        id: 't2',
        text: 'Describe your approach to debugging a performance issue in a production system.',
        categoryId: 'technical',
      },
      {
        id: 't3',
        text: 'How would you implement authentication and authorization in a microservices architecture?',
        categoryId: 'technical',
      },
      {
        id: 't4',
        text: 'Explain the trade-offs between SQL and NoSQL databases. When would you choose one over the other?',
        categoryId: 'technical',
      },
      {
        id: 't5',
        text: 'How do you ensure code quality and maintainability in a large codebase?',
        categoryId: 'technical',
      },
    ],
  },
  {
    id: 'situational',
    name: 'Situational',
    description:
      'Hypothetical scenarios to assess your decision-making and judgment',
    questions: [
      {
        id: 's1',
        text: 'If you were assigned a project with an unrealistic deadline, how would you handle it?',
        categoryId: 'situational',
      },
      {
        id: 's2',
        text: 'Imagine a teammate is consistently not pulling their weight. What would you do?',
        categoryId: 'situational',
      },
      {
        id: 's3',
        text: 'If you discovered a major bug in production right before a holiday weekend, what steps would you take?',
        categoryId: 'situational',
      },
      {
        id: 's4',
        text: 'How would you handle a situation where your manager asks you to implement something you disagree with technically?',
        categoryId: 'situational',
      },
      {
        id: 's5',
        text: 'If you had to choose between delivering a feature on time with technical debt or delaying for a cleaner solution, what would you do?',
        categoryId: 'situational',
      },
    ],
  },
];
