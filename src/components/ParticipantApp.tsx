
import React, { useState, useEffect } from 'react';
import { ModuleDefinition, modulesConfig } from '../config/modules_config';
import { PRE_ASSESSMENT_QUESTIONS, POST_ASSESSMENT_QUESTIONS } from '../config/assessments_config';
import { dataService } from '../services/dataService';
import AssessmentScreen from './AssessmentScreen';
import ModuleScreen from './ModuleScreen';
import RitualJournalRoom from './RitualJournalRoom';
import CompletionScreen from './CompletionScreen';
import { ECPageShell, ECCard, ECButton } from './ui/UIComponents';
import { Book, CheckCircle, Lock, RefreshCw } from 'lucide-react';
import { ParticipantFlowState } from '../types';

interface ParticipantAppProps {
  participantId: string;
  onLogout: () => void;
  isDemo?: boolean;
}

enum ViewStep {
  DASHBOARD,
  MODULE,
  JOURNAL_ROOM
}

const ParticipantApp: React.FC<ParticipantAppProps> = ({ participantId, onLogout, isDemo }) => {
  const [flowState, setFlowState] = useState<ParticipantFlowState>('pre');
  const [viewStep, setViewStep] = useState<ViewStep>(ViewStep.DASHBOARD);
  const [activeModule, setActiveModule] = useState<ModuleDefinition | null>(null);
  
  const [progress, setProgress] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSessionState();
  }, [participantId]);

  const loadSessionState = async () => {
    setLoading(true);
    // 1. Get explicit flow state
    const state = dataService.getParticipantFlowState(participantId);
    setFlowState(state);

    // 2. Load module progress
    const modules = await dataService.getParticipantProgress(participantId);
    const completedModuleIds = new Set(modules.filter(m => m.status === 'completed').map(m => m.moduleId));
    setProgress(completedModuleIds);
    
    setLoading(false);
  };

  // --- Handlers ---

  const handlePreComplete = async () => {
    // Mark flow as modules
    dataService.setParticipantFlowState(participantId, 'modules');
    setFlowState('modules');
    
    // Unlock first module automatically by defaulting navigation to dashboard logic
    // Or we could navigate directly:
    const firstModule = modulesConfig[0];
    if (firstModule) {
      setActiveModule(firstModule);
      setViewStep(ViewStep.MODULE);
    } else {
      setViewStep(ViewStep.DASHBOARD);
    }
  };

  const handlePostComplete = async () => {
    // Mark flow as done
    dataService.setParticipantFlowState(participantId, 'done');
    setFlowState('done');
  };

  const startPostAssessment = () => {
    dataService.setParticipantFlowState(participantId, 'post');
    setFlowState('post');
  };

  const startModule = (module: ModuleDefinition) => {
    setActiveModule(module);
    setViewStep(ViewStep.MODULE);
    
    // Mark started if not already
    dataService.updateModuleProgress(participantId, module.id, 'active');
  };

  const handleResetModule = async (moduleId: string) => {
    if (window.confirm("Restarting this module will reset its 'Completed' status. Your existing journal entries will remain in the archive, but you can add new reflections. Continue?")) {
        await dataService.resetModuleProgress(participantId, moduleId);
        await loadSessionState();
    }
  };

  const enterJournalRoom = () => {
    setViewStep(ViewStep.JOURNAL_ROOM);
  };

  const handleJournalComplete = async () => {
    await loadSessionState(); // Refresh progress
    setViewStep(ViewStep.DASHBOARD);
    setActiveModule(null);
  };

  const returnToDashboard = () => {
    setViewStep(ViewStep.DASHBOARD);
    setActiveModule(null);
  };

  if (loading) return <ECPageShell>Loading profile...</ECPageShell>;

  // --- Flow Control ---

  // 1. Completion State
  if (flowState === 'done') {
    return <CompletionScreen onExit={onLogout} />;
  }

  // 2. Pre-Assessment State
  if (flowState === 'pre') {
    return (
      <AssessmentScreen 
        type="pre" 
        questions={PRE_ASSESSMENT_QUESTIONS} 
        participantId={participantId} 
        onComplete={handlePreComplete} 
      />
    );
  }

  // 3. Post-Assessment State
  if (flowState === 'post') {
    return (
      <AssessmentScreen 
        type="post" 
        questions={POST_ASSESSMENT_QUESTIONS} 
        participantId={participantId} 
        onComplete={handlePostComplete} 
      />
    );
  }

  // 4. Modules / Dashboard State (flowState === 'modules')
  
  if (viewStep === ViewStep.MODULE && activeModule) {
    return (
      <>
        <div className="fixed top-4 left-4 z-50">
          <button onClick={returnToDashboard} className="text-slate-500 hover:text-white text-sm bg-slate-900/80 px-3 py-1 rounded border border-slate-700">
             Back to Dashboard
          </button>
        </div>
        <ModuleScreen module={activeModule} participantId={participantId} onEnterJournal={enterJournalRoom} />
      </>
    );
  }

  if (viewStep === ViewStep.JOURNAL_ROOM && activeModule) {
    return (
      <RitualJournalRoom 
        module={activeModule} 
        participantId={participantId} 
        onComplete={handleJournalComplete} 
        onBack={() => setViewStep(ViewStep.MODULE)} 
      />
    );
  }

  // Dashboard View
  const allModulesDone = modulesConfig.every(m => progress.has(m.id));

  return (
    <ECPageShell>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-serif text-white">Participant Portal</h1>
          <p className="text-slate-500 text-sm font-mono">ID: {participantId}</p>
        </div>
        <ECButton variant="ghost" onClick={onLogout} size="sm">Exit Session</ECButton>
      </div>

      {isDemo && (
        <div className="bg-orange-500/10 border border-orange-500/50 text-orange-200 p-4 rounded-lg mb-8">
          <strong>Demo Mode Active:</strong> Data is simulated and will not be permanently stored in the research database.
        </div>
      )}

      {/* Journey Map */}
      <div className="space-y-6 relative">
        {/* Connector Line */}
        <div className="absolute left-6 top-10 bottom-10 w-0.5 bg-slate-800 -z-10 hidden md:block" />

        {/* 1. Pre-Assessment (Completed) */}
        <div className="flex gap-6 items-center">
          <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 z-10 bg-emerald-500/20 text-emerald-400 ring-2 ring-emerald-500/50">
            <CheckCircle className="w-6 h-6" />
          </div>
          <ECCard className="flex-1 border-emerald-500/30">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold text-white">Pre-Assessment</h3>
                <p className="text-slate-400 text-sm">Baseline reflection completed.</p>
              </div>
              <span className="text-emerald-400 text-sm font-medium">Done</span>
            </div>
          </ECCard>
        </div>

        {/* 2. Modules */}
        {modulesConfig.map((module, idx) => {
          const isLocked = idx > 0 && !progress.has(modulesConfig[idx - 1].id);
          const isDone = progress.has(module.id);

          return (
            <div key={module.id} className={`flex gap-6 items-center ${isLocked ? 'opacity-50' : ''}`}>
              <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 z-10 bg-ec-paper border border-slate-700
                ${isDone ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'text-slate-400'}`}>
                {isDone ? <CheckCircle className="w-5 h-5" /> : (isLocked ? <Lock className="w-4 h-4" /> : <Book className="w-5 h-5" />)}
              </div>
              <ECCard className={`flex-1 transition-colors ${!isLocked ? 'cursor-pointer hover:border-ec-accent' : ''}`} 
                      onClick={(!isLocked) ? () => startModule(module) : undefined}>
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-semibold text-white">Week {module.weekNumber}: {module.title}</h3>
                    <p className="text-slate-400 text-sm hidden md:block">{module.subtitle}</p>
                  </div>
                  {!isLocked && !isDone && <ECButton size="sm" variant="secondary">Begin</ECButton>}
                  {isDone && (
                    <div className="flex items-center gap-3">
                        <span className="text-emerald-400 text-sm font-medium">Completed</span>
                        <button 
                            onClick={(e) => { e.stopPropagation(); handleResetModule(module.id); }}
                            className="p-1.5 text-slate-500 hover:text-white hover:bg-slate-700 rounded-full transition-all"
                            title="Restart Module"
                        >
                            <RefreshCw className="w-4 h-4" />
                        </button>
                    </div>
                  )}
                  {isLocked && <span className="text-slate-500 text-sm font-medium">Locked</span>}
                </div>
              </ECCard>
            </div>
          );
        })}

        {/* 3. Post-Assessment */}
        <div className={`flex gap-6 items-center ${!allModulesDone ? 'opacity-50' : ''}`}>
           <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 z-10 bg-ec-paper border border-slate-700 text-slate-400`}>
            <Lock className="w-4 h-4" />
          </div>
          <ECCard className={`flex-1 ${allModulesDone ? 'cursor-pointer hover:border-ec-accent' : ''}`}
                  onClick={(allModulesDone) ? startPostAssessment : undefined}>
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold text-white">Post-Assessment</h3>
                <p className="text-slate-400 text-sm">Final integration and closing.</p>
              </div>
              {allModulesDone && <ECButton size="sm">Start Final</ECButton>}
            </div>
          </ECCard>
        </div>
      </div>
    </ECPageShell>
  );
};

export default ParticipantApp;
