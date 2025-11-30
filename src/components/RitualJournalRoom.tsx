
import React, { useState } from 'react';
import { ModuleDefinition } from '../config/modules_config';
import { ECPageShell, ECButton, ECTextArea, ECCard, ECTag, ECAlert } from './ui/UIComponents';
import { dataService } from '../services/dataService';
import { analyzeJournalEntry } from '../services/geminiService';
import { useAutosaveForm } from '../hooks/useAutosaveForm';
import { PenTool, CheckCircle, ArrowLeft, Save, Sparkles, AlertCircle } from 'lucide-react';

interface RitualJournalRoomProps {
  module: ModuleDefinition;
  participantId: string;
  onComplete: () => void;
  onBack: () => void;
}

const RitualJournalRoom: React.FC<RitualJournalRoomProps> = ({ module, participantId, onComplete, onBack }) => {
  // Use autosave to prevent data loss if user clicks "Back"
  const { 
    data: entries, 
    updateData: setEntries, 
    clearAutosave 
  } = useAutosaveForm<Record<string, string>>(
    `ec_journal_draft_${participantId}_${module.id}`, 
    {}
  );

  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTextChange = (promptId: string, val: string) => {
    setEntries({
      ...entries,
      [promptId]: val
    });
  };

  const handleSubmit = async () => {
    setError(null);

    // Identify active entries (length > 10 chars)
    const activeEntries = Object.entries(entries as Record<string, string>).filter(([_, text]) => text && text.trim().length > 10);

    if (activeEntries.length === 0) {
      setError("Please reflect on at least one prompt (minimum 10 characters) before committing to the archive.");
      return;
    }

    setSubmitting(true);

    try {
      // Process all entries in parallel
      const promises = activeEntries.map(async ([promptId, text]) => {
        const promptDef = module.journalPrompts.find(p => p.id === promptId);
        
        // 1. Analyze with Gemini (Qualitative Coding)
        let aiTags: string[] = [];
        let aiThemes: string[] = [];
        
        try {
          const analysis = await analyzeJournalEntry(text, module.title);
          aiTags = analysis.tags;
          aiThemes = analysis.themes;
        } catch (e) {
          console.warn(`Analysis failed for entry ${promptId}, proceeding with manual tags only.`);
        }

        // 2. Merge Static Tags (Pedagogical) & AI Tags (Emergent)
        // Set allows us to dedup if the AI finds the same concept the prompt was designed to elicit
        const combinedTags = Array.from(new Set([
          ...(promptDef?.analysisTags || []), 
          ...aiTags
        ]));

        // 3. Save to Data Service
        await dataService.saveJournalEntry({
          id: `j-${Date.now()}-${promptId}`,
          participantId,
          moduleId: module.id,
          text: text,
          createdAt: new Date().toISOString(),
          analysisTags: combinedTags, 
          themes: aiThemes
        });
      });

      await Promise.all(promises);

      // Mark Module Progress as Complete
      await dataService.updateModuleProgress(participantId, module.id, 'completed');
      
      // Clear the draft only after successful save
      clearAutosave();

      setSubmitting(false);
      setCompleted(true);
    } catch (err) {
      console.error(err);
      setError("There was an issue saving your reflections. Please check your connection and try again.");
      setSubmitting(false);
    }
  };

  if (completed) {
    return (
      <ECPageShell className="bg-ec-darker">
         <div className="min-h-[60vh] flex flex-col items-center justify-center text-center space-y-8 animate-fade-in">
            <div className="inline-flex items-center justify-center p-6 bg-emerald-500/10 rounded-full mb-4 ring-1 ring-emerald-500/50 shadow-[0_0_25px_rgba(16,185,129,0.2)]">
              <CheckCircle className="w-12 h-12 text-emerald-400" />
            </div>
            <h2 className="text-4xl font-serif text-white">Reflections Archived</h2>
            <p className="text-slate-400 max-w-lg text-lg leading-relaxed">
              Your insights have been woven into the system. The patterns of your reflection help map the collective Epigenetic Consciousness.
            </p>
            <ECButton onClick={onComplete} size="lg">Return to Dashboard</ECButton>
         </div>
      </ECPageShell>
    );
  }

  return (
    <ECPageShell className="max-w-4xl">
      <div className="mb-8 flex justify-between items-center">
        <button onClick={onBack} className="text-slate-400 hover:text-white flex items-center text-sm font-medium transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Module Content
        </button>
        <span className="text-xs font-mono text-slate-500 uppercase tracking-widest hidden sm:inline-block">Ritual Journal • {module.title}</span>
      </div>

      <div className="space-y-6 mb-12">
        <div className="p-6 bg-indigo-900/20 border border-indigo-500/20 rounded-xl flex gap-5 items-start">
           <div className="p-3 bg-indigo-500/10 rounded-full shrink-0 border border-indigo-500/30">
             <PenTool className="w-6 h-6 text-indigo-400" />
           </div>
           <div>
             <h3 className="text-indigo-300 font-serif text-lg mb-2">Deep Reflection Space</h3>
             <p className="text-indigo-200/70 text-base leading-relaxed max-w-2xl">
               Journaling bypasses cognitive defenses, allowing us to access the 'historical self'. 
               Below are the prompts for this week. <strong>You may respond to one or both.</strong> 
               Your entries are private to the research context.
             </p>
           </div>
        </div>
      </div>

      <div className="space-y-12">
        {module.journalPrompts.map((prompt, idx) => (
          <div key={prompt.id} className="animate-fade-in" style={{ animationDelay: `${idx * 150}ms` }}>
            <ECCard className="border-slate-700/50 bg-slate-900/40 relative overflow-hidden group">
              <div className="mb-6">
                <span className="text-xs font-bold text-ec-accent uppercase tracking-wider mb-2 block opacity-70">Reflection {idx + 1}</span>
                <h4 className="text-xl font-serif text-white leading-relaxed mb-4">{prompt.prompt}</h4>
                <div className="flex gap-2">
                  {prompt.analysisTags.map(tag => <ECTag key={tag} label={tag} />)}
                </div>
              </div>
              
              <ECTextArea
                value={entries[prompt.id] || ''}
                onValueChange={(val) => handleTextChange(prompt.id, val)}
                enableSpeech={true}
                placeholder="Type or speak your reflection here..."
                className="bg-slate-950/50 min-h-[200px] text-lg leading-relaxed border-slate-700 focus:border-ec-accent"
              />
            </ECCard>
          </div>
        ))}
      </div>

      {error && (
        <ECAlert variant="error" className="mt-8 animate-shake">
          {error}
        </ECAlert>
      )}

      <div className="sticky bottom-6 mt-12 z-20 pointer-events-none">
        <div className="pointer-events-auto bg-slate-900/90 backdrop-blur-md border border-slate-700/50 p-4 rounded-xl shadow-2xl flex flex-col sm:flex-row justify-between items-center max-w-2xl mx-auto gap-4">
          <span className="text-sm text-slate-400 ml-2">
            {submitting 
              ? <span className="flex items-center gap-2 text-indigo-300"><Sparkles className="w-4 h-4 animate-pulse" /> Analyzing themes...</span> 
              : (Object.values(entries as Record<string, string>).some(e => e.length > 10) 
                  ? 'Reflections captured.' 
                  : 'Waiting for reflection...')}
          </span>
          <ECButton 
            onClick={handleSubmit} 
            loading={submitting} 
            size="lg" 
            className="w-full sm:w-auto shadow-lg shadow-indigo-900/20"
            icon={Save}
            disabled={submitting}
          >
            {submitting ? 'Weaving...' : 'Commit Entries'}
          </ECButton>
        </div>
      </div>

      <div className="h-20" /> 
    </ECPageShell>
  );
};

export default RitualJournalRoom;
