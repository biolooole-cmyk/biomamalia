export type TaskType = 
  | 'matching' 
  | 'multiple-choice' 
  | 'open-question' 
  | 'logical' 
  | 'case' 
  | 'cause-effect' 
  | 'what-if' 
  | 'calculation';

export interface MatchingPair {
  id: string;
  left: string;
  right: string;
}

export interface Task {
  id: string;
  type: TaskType;
  question: string;
  options?: string[]; // For multiple-choice
  pairs?: MatchingPair[]; // For matching
  correctAnswer: string;
  explanation: string;
  hint?: string;
  data?: any; // For calculations or analytical charts
}

export interface Level {
  id: number;
  title: string;
  description: string;
  tasks: Task[];
}
