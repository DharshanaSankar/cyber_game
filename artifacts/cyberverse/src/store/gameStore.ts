import { create } from 'zustand';
import { Level } from '../data/levels';

export type GamePhase =
  | 'intro'
  | 'title'
  | 'story'
  | 'caseSelect'
  | 'briefing'
  | 'gameplay'
  | 'result'
  | 'summary';

export type ResultType = 'success' | 'failed';

export interface FeedbackMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

interface GameState {
  phase: GamePhase;
  currentLevel: Level | null;
  completedLevels: Set<number>;
  playerSteps: string[];
  riskLevel: number;
  completedObjectives: Set<string>;
  feedbackMessages: FeedbackMessage[];
  result: ResultType | null;
  openWindows: string[];
  terminalHistory: string[];
  hintVisible: boolean;
  hintUsed: boolean;

  // Actions
  setPhase: (phase: GamePhase) => void;
  startLevel: (level: Level) => void;
  performStep: (stepId: string, isCorrect: boolean, objectiveId?: string) => void;
  completeObjective: (objectiveId: string) => void;
  increaseRisk: (amount: number) => void;
  setResult: (result: ResultType) => void;
  addFeedback: (message: string, type: FeedbackMessage['type']) => void;
  removeFeedback: (id: string) => void;
  openWindow: (toolId: string) => void;
  closeWindow: (toolId: string) => void;
  addTerminalLine: (line: string) => void;
  clearTerminal: () => void;
  resetLevel: () => void;
  toggleHint: () => void;
  nextLevel: () => void;
  goToPhase: (phase: GamePhase) => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  phase: 'intro',
  currentLevel: null,
  completedLevels: new Set(),
  playerSteps: [],
  riskLevel: 0,
  completedObjectives: new Set(),
  feedbackMessages: [],
  result: null,
  openWindows: [],
  terminalHistory: [],
  hintVisible: false,
  hintUsed: false,

  setPhase: (phase) => set({ phase }),

  goToPhase: (phase) => set({ phase }),

  startLevel: (level) => {
    set({
      currentLevel: level,
      playerSteps: [],
      riskLevel: 0,
      completedObjectives: new Set(),
      result: null,
      openWindows: [],
      terminalHistory: [`[SYSTEM] Mission initialized: ${level.title}`, '[SYSTEM] Type "help" for available commands.'],
      hintVisible: false,
      hintUsed: false,
      feedbackMessages: [],
      phase: 'gameplay',
    });
  },

  performStep: (stepId, isCorrect, objectiveId) => {
    const state = get();
    const { currentLevel, playerSteps, completedObjectives } = state;
    if (!currentLevel) return;

    const newSteps = [...playerSteps, stepId];

    if (isCorrect && objectiveId) {
      const newCompleted = new Set(completedObjectives);
      newCompleted.add(objectiveId);

      // Check if all objectives are completed
      const allDone = currentLevel.objectives.every(obj => newCompleted.has(obj.id));

      set({
        playerSteps: newSteps,
        completedObjectives: newCompleted,
      });

      if (allDone) {
        setTimeout(() => {
          set({ result: 'success', phase: 'result' });
        }, 800);
      }
    } else if (!isCorrect) {
      const newRisk = Math.min(100, state.riskLevel + 20);
      set({
        playerSteps: newSteps,
        riskLevel: newRisk,
      });

      if (newRisk >= 100) {
        setTimeout(() => {
          set({ result: 'failed', phase: 'result' });
        }, 800);
      }
    } else {
      set({ playerSteps: newSteps });
    }
  },

  completeObjective: (objectiveId) => {
    const state = get();
    const { currentLevel, completedObjectives } = state;
    if (!currentLevel) return;

    const newCompleted = new Set(completedObjectives);
    newCompleted.add(objectiveId);

    const allDone = currentLevel.objectives.every(obj => newCompleted.has(obj.id));

    set({ completedObjectives: newCompleted });

    if (allDone) {
      setTimeout(() => {
        set({ result: 'success', phase: 'result' });
      }, 800);
    }
  },

  increaseRisk: (amount) => {
    const newRisk = Math.min(100, get().riskLevel + amount);
    set({ riskLevel: newRisk });

    if (newRisk >= 100) {
      setTimeout(() => {
        set({ result: 'failed', phase: 'result' });
      }, 500);
    }
  },

  setResult: (result) => set({ result }),

  addFeedback: (message, type) => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2);
    const feedback: FeedbackMessage = { id, message, type };
    set(state => ({ feedbackMessages: [...state.feedbackMessages, feedback] }));

    setTimeout(() => {
      get().removeFeedback(id);
    }, 4000);
  },

  removeFeedback: (id) => {
    set(state => ({
      feedbackMessages: state.feedbackMessages.filter(f => f.id !== id),
    }));
  },

  openWindow: (toolId) => {
    set(state => ({
      openWindows: state.openWindows.includes(toolId)
        ? state.openWindows
        : [...state.openWindows, toolId],
    }));
  },

  closeWindow: (toolId) => {
    set(state => ({
      openWindows: state.openWindows.filter(w => w !== toolId),
    }));
  },

  addTerminalLine: (line) => {
    set(state => ({
      terminalHistory: [...state.terminalHistory.slice(-50), line],
    }));
  },

  clearTerminal: () => {
    set({ terminalHistory: [] });
  },

  resetLevel: () => {
    const level = get().currentLevel;
    if (level) {
      get().startLevel(level);
    }
  },

  toggleHint: () => {
    set(state => ({
      hintVisible: !state.hintVisible,
      hintUsed: true,
    }));
  },

  nextLevel: () => {
    const state = get();
    const { currentLevel, completedLevels } = state;
    if (!currentLevel) return;

    const newCompleted = new Set(completedLevels);
    newCompleted.add(currentLevel.id);

    set({
      completedLevels: newCompleted,
      phase: 'caseSelect',
      currentLevel: null,
      result: null,
    });
  },
}));
