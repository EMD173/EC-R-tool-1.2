
import React, { useState, useEffect } from 'react';
import WelcomePortal from './components/WelcomePortal';
import ParticipantApp from './components/ParticipantApp';
import ResearcherDashboard from './components/ResearcherDashboard';
import { AppMode } from './types';
import { dataService } from './services/dataService';
import { useAccess } from './context/AccessContext';

const App: React.FC = () => {
  const { mode, setMode } = useAccess();
  const [participantId, setParticipantId] = useState<string | null>(null);

  useEffect(() => {
    // Check for existing session on mount
    const pid = dataService.getCurrentParticipantId();
    if (pid) {
      setParticipantId(pid);
      // If we found a regular participant ID, we assume standard participant mode
      // NOTE: For a real app, we might store 'mode' in storage too, but here we assume existing ID = Participant
      dataService.setDemoMode(false); 
      setMode(AppMode.PARTICIPANT);
    }
  }, [setMode]);

  const handleModeSelect = (selectedMode: AppMode) => {
    setMode(selectedMode);
    
    // Sync DataService Mode
    if (selectedMode === AppMode.DEMO) {
      dataService.setDemoMode(true);
      setParticipantId(dataService.getCurrentParticipantId()); // Demo seed sets this
    } else {
      dataService.setDemoMode(false);
    }
  };

  const handleParticipantStart = () => {
    // This is called after createParticipant, so ID exists
    const pid = dataService.getCurrentParticipantId();
    if (pid) {
      setParticipantId(pid);
      setMode(AppMode.PARTICIPANT);
    }
  };

  const handleLogout = () => {
    if (mode !== AppMode.DEMO) {
       dataService.logout();
    }
    setMode(null);
    setParticipantId(null);
    dataService.setDemoMode(false); // Reset to default safely
  };

  if (mode === AppMode.RESEARCHER) {
    return (
      <>
        <div className="fixed top-4 right-4 z-50">
           <button onClick={handleLogout} className="text-slate-500 hover:text-white text-sm bg-slate-900/80 px-3 py-1 rounded border border-slate-700">Exit Researcher</button>
        </div>
        <ResearcherDashboard />
      </>
    );
  }

  if (mode === AppMode.PARTICIPANT && participantId) {
    return <ParticipantApp participantId={participantId} onLogout={handleLogout} />;
  }

  if (mode === AppMode.DEMO && participantId) {
    return <ParticipantApp participantId={participantId} onLogout={handleLogout} isDemo={true} />;
  }

  return (
    <WelcomePortal 
      onModeSelect={handleModeSelect} 
      onParticipantStart={handleParticipantStart} 
    />
  );
};

export default App;
