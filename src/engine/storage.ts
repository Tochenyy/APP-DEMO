import { DecisionAnalysis } from '../types';

const STORAGE_KEY = 'the_tiebreaker_saved_decisions_v1';
const MAX_SAVED = 50;

export function loadSavedDecisions(): DecisionAnalysis[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as DecisionAnalysis[];
  } catch {
    return [];
  }
}

export function saveDecision(analysis: DecisionAnalysis): DecisionAnalysis[] {
  const existing = loadSavedDecisions().filter((item) => item.id !== analysis.id);
  const next = [analysis, ...existing].slice(0, MAX_SAVED);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota failures gracefully
  }
  return next;
}

export function deleteDecision(id: string): DecisionAnalysis[] {
  const next = loadSavedDecisions().filter((item) => item.id !== id);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage failures gracefully
  }
  return next;
}

export function clearAllDecisions(): DecisionAnalysis[] {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage failures gracefully
  }
  return [];
}
