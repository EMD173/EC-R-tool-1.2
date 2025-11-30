
import { useState, useEffect, useRef, useCallback } from 'react';

export function useAutosaveForm<T>(key: string, initialValue: T) {
  // Load initial state from localStorage if available
  const [data, setData] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initialValue;
    } catch (e) {
      console.warn("Failed to load autosave data", e);
      return initialValue;
    }
  });

  const [isSaving, setIsSaving] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounced save
  const saveData = useCallback((newData: T) => {
    setIsSaving(true);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    
    timeoutRef.current = setTimeout(() => {
      localStorage.setItem(key, JSON.stringify(newData));
      setIsSaving(false);
    }, 1000); // 1 second debounce
  }, [key]);

  const updateData = (newData: T) => {
    setData(newData);
    saveData(newData);
  };

  const clearAutosave = () => {
    localStorage.removeItem(key);
  };

  return { data, updateData, isSaving, clearAutosave };
}
