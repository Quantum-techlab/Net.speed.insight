import type { TestResults } from './types';

const HISTORY_KEY = 'netspeed-insights-history';

export const getTestHistory = (): TestResults[] => {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const historyJson = localStorage.getItem(HISTORY_KEY);
    return historyJson ? JSON.parse(historyJson) : [];
  } catch (error) {
    console.error('Failed to parse test history from localStorage', error);
    return [];
  }
};

export const saveTestResult = (result: TestResults) => {
  if (typeof window === 'undefined') {
    return;
  }
  const history = getTestHistory();
  // Keep last 10 results
  const newHistory = [result, ...history].slice(0, 10);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
  } catch (error) {
    console.error('Failed to save test result to localStorage', error);
  }
};

export const clearTestHistory = () => {
    if (typeof window === 'undefined') {
        return;
    }
    try {
        localStorage.removeItem(HISTORY_KEY);
    } catch (error) {
        console.error('Failed to clear test history from localStorage', error);
    }
}
