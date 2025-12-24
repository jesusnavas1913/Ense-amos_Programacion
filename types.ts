export enum ModuleStatus {
  LOCKED = 'locked',
  ACTIVE = 'active',
  COMPLETED = 'completed',
}

export interface LessonStep {
  id: string;
  tag: string;
  title: string;
  explanation: string;
  instruction: string;
  exampleSnippet: string; // Demostración visual para el alumno
  validationPatterns?: string[]; // Cadenas requeridas para validación local (sin IA)
  xpReward: number;
}

export interface ModuleData {
  id: number;
  title: string;
  description: string;
  status: ModuleStatus;
  steps: LessonStep[];
  theory: {
    text: string; 
    exampleCode: string;
    cleanCode: string;
    visualIcon: string; 
    historyFact?: string;
    proTip?: string;
  };
  xpReward: number;
}

export interface GeminiFeedback {
  correct: boolean;
  message: string;
  tips: string[];
  tokenUsage?: {
    prompt: number;
    response: number;
    total: number;
  };
}

// Tipo para la función de validación de Gemini
export type ValidateCodeWithGemini = (
  taskInstruction: string,
  userCode: string,
  context: {
    moduleTitle: string;
    theoryText: string;
  }
) => Promise<GeminiFeedback>;

export interface UserState {
  id?: string; // Supabase UUID
  username: string | null;
  currentModuleId: number | null;
  currentStepIndex: number;
  xp: number;
  completedModules: number[];
  streak: number;
  totalMinutes?: number;
  role?: 'student' | 'admin';
}