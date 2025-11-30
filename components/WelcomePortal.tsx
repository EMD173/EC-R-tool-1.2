
import React, { useState } from 'react';
import { ECButton, ECCard, ECInput, ECPageShell, ECAlert } from './ui/UIComponents';
import { AppMode } from '../types';
import { Shield, BookOpen, Lock, FlaskConical } from 'lucide-react';
import { dataService } from '../services/dataService';
import { ACCESS_CONFIG } from '../config/access';
import IRBConsentScreen from './IRBConsentScreen';

interface WelcomePortalProps {
  onModeSelect: (mode: AppMode) => void;
  onParticipantStart: () => void;
}

const WelcomePortal: React.FC<WelcomePortalProps> = ({ onModeSelect, onParticipantStart }) => {
  const [showIRB, setShowIRB] = useState(false);
  const [showResearcherLogin, setShowResearcherLogin] = useState(false);
  const [showDemoLogin, setShowDemoLogin] = useState(false);
  const [password, setPassword] = useState('');
  const [demoCode, setDemoCode] = useState('');
  const [error, setError] = useState('');

  const handleIRBAccept = async () => {
    // Ensure we are not in demo mode for real participants
    dataService.setDemoMode(false);
    await dataService.createParticipant();
    onParticipantStart();
  };

  const handleResearcherLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim() === ACCESS_CONFIG.RESEARCHER_CODE) {
      dataService.setDemoMode(false);
      onModeSelect(AppMode.RESEARCHER);
    } else {
      setError('Access denied. Invalid researcher code.');
    }
  };

  const handleDemoLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (demoCode.trim() === ACCESS_CONFIG.DEMO_CODE) {
      await dataService.seedDemoData(); // This handles setting demo mode internally
      onModeSelect(AppMode.DEMO);
    } else {
      setError('Incorrect demo access code.');
    }
  };

  const resetForms = () => {
    setShowIRB(false);
    setShowResearcherLogin(false);
    setShowDemoLogin(false);
    setPassword('');
    setDemoCode('');
    setError('');
  };

  if (showIRB) {
    return <IRBConsentScreen onConsent={handleIRBAccept} onCancel={resetForms} />;
  }

  if (showResearcherLogin) {
    return (
      <ECPageShell>
        <div className="max-w-md mx-auto mt-20">
          <ECCard title="Researcher Access">
            <form onSubmit={handleResearcherLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Access Code</label>
                <ECInput 
                  type="password" 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  placeholder="Enter researcher code..."
                />
              </div>
              {error && (
                <ECAlert variant="error">
                  {error}
                </ECAlert>
              )}
              <div className="flex justify-between items-center pt-2">
                <ECButton type="button" variant="ghost" onClick={resetForms}>Cancel</ECButton>
                <ECButton type="submit" icon={Lock}>Enter Dashboard</ECButton>
              </div>
            </form>
          </ECCard>
        </div>
      </ECPageShell>
    );
  }

  if (showDemoLogin) {
    return (
      <ECPageShell>
        <div className="max-w-md mx-auto mt-20">
          <ECCard title="Demo Access">
            <p className="text-slate-400 mb-4 text-sm">
              Please enter the demo access code to view the simulation. No data will be saved to the production database.
            </p>
            <form onSubmit={handleDemoLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Demo Code</label>
                <ECInput 
                  type="text" 
                  value={demoCode} 
                  onChange={(e) => setDemoCode(e.target.value)} 
                  placeholder="Enter demo code..."
                />
              </div>
              {error && (
                <ECAlert variant="error">
                  {error}
                </ECAlert>
              )}
              <div className="flex justify-between items-center pt-2">
                <ECButton type="button" variant="ghost" onClick={resetForms}>Cancel</ECButton>
                <ECButton type="submit" icon={FlaskConical}>Enter Demo</ECButton>
              </div>
            </form>
          </ECCard>
        </div>
      </ECPageShell>
    );
  }

  return (
    <div className="min-h-screen bg-ec-darker flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Ambient Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-900/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-violet-900/20 rounded-full blur-[120px]"></div>
      </div>

      <div className="relative z-10 max-w-2xl w-full text-center animate-fade-in">
        <h1 className="text-5xl md:text-6xl font-serif text-transparent bg-clip-text bg-gradient-to-r from-slate-100 to-slate-400 mb-6 drop-shadow-lg">
          Epigenetic Consciousness
        </h1>
        <p className="text-xl text-slate-400 mb-12 font-light tracking-wide">
          A digital instrument for historical trauma, identity formation, <br className="hidden md:block"/> and transformational healing.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button 
            onClick={() => setShowIRB(true)}
            className="group relative p-6 bg-slate-800/40 border border-slate-700 hover:border-ec-accent hover:bg-slate-800/80 rounded-xl transition-all duration-300 text-left hover:shadow-lg hover:shadow-indigo-900/20"
          >
            <div className="p-3 bg-indigo-500/10 rounded-lg inline-block mb-4 group-hover:bg-indigo-500/20 transition-colors">
              <Shield className="w-8 h-8 text-indigo-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-200 mb-2">Participant</h3>
            <p className="text-sm text-slate-500">Begin or continue your learning journey securely.</p>
          </button>

          <button 
            onClick={() => setShowDemoLogin(true)}
            className="group relative p-6 bg-slate-800/40 border border-slate-700 hover:border-violet-500 hover:bg-slate-800/80 rounded-xl transition-all duration-300 text-left hover:shadow-lg hover:shadow-violet-900/20"
          >
            <div className="p-3 bg-violet-500/10 rounded-lg inline-block mb-4 group-hover:bg-violet-500/20 transition-colors">
              <FlaskConical className="w-8 h-8 text-violet-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-200 mb-2">Demo Mode</h3>
            <p className="text-sm text-slate-500">View a read-only simulation with seeded data.</p>
          </button>

          <button 
            onClick={() => setShowResearcherLogin(true)}
            className="group relative p-6 bg-slate-800/40 border border-slate-700 hover:border-emerald-500 hover:bg-slate-800/80 rounded-xl transition-all duration-300 text-left hover:shadow-lg hover:shadow-emerald-900/20"
          >
            <div className="p-3 bg-emerald-500/10 rounded-lg inline-block mb-4 group-hover:bg-emerald-500/20 transition-colors">
              <BookOpen className="w-8 h-8 text-emerald-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-200 mb-2">Researcher</h3>
            <p className="text-sm text-slate-500">Access data dashboard and analytics.</p>
          </button>
        </div>
      </div>
      
      <div className="absolute bottom-6 text-slate-600 text-sm">
        Dissertation Instrument v1.0 • Eli Davis
      </div>
    </div>
  );
};

export default WelcomePortal;
