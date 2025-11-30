import { useState, useEffect, useCallback } from 'react';
import { dataService } from '../services/dataService';

export const useParticipant = () => {
  const [participantId, setParticipantId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const checkSession = useCallback(() => {
    const current = dataService.getCurrentParticipantId();
    setParticipantId(current);
    setLoading(false);
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const createParticipant = async () => {
    setLoading(true);
    const p = await dataService.createParticipant();
    setParticipantId(p.id);
    setLoading(false);
    return p;
  };

  const logout = () => {
    dataService.logout();
    setParticipantId(null);
  };

  return { 
    participantId, 
    createParticipant, 
    logout, 
    loading,
    refreshSession: checkSession
  };
};