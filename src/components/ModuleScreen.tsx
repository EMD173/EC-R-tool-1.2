
import React from 'react';
import { ModuleDefinition } from '../config/modules_config';
import { ECButton, ECCard, ECPageShell, ECSectionHeader, ECAccordion, ECGlossaryTooltip } from './ui/UIComponents';
import { BookOpen, ArrowRight, PenTool, Lightbulb, GraduationCap } from 'lucide-react';

interface ModuleScreenProps {
  module: ModuleDefinition;
  participantId: string;
  onEnterJournal: () => void;
}

const ModuleScreen: React.FC<ModuleScreenProps> = ({ module, onEnterJournal }) => {
  return (
    <ECPageShell>
      <div className="mb-3 animate-fade-in">
        <span className="text-ec-accent font-bold tracking-widest text-xs uppercase bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">
          Week {module.weekNumber}
        </span>
      </div>
      <ECSectionHeader title={module.title} subtitle={module.subtitle} />

      <div className="space-y-12 animate-fade-in text-slate-200">
        
        {/* 1. Overview & Description */}
        <section className="bg-ec-paper/30 p-8 rounded-xl border border-slate-700/50 backdrop-blur-sm shadow-sm relative overflow-hidden">
           {/* Decorative accent */}
           <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl -z-10"></div>

           <h3 className="text-lg font-serif text-white mb-4 border-b border-slate-700/50 pb-2">Module Overview</h3>
           <p className="text-slate-300 text-lg leading-relaxed">{module.description}</p>
           
           {/* Glossary Terms Bar */}
           {module.glossaryTerms && module.glossaryTerms.length > 0 && (
             <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-400 items-center bg-slate-900/30 p-3 rounded-lg border border-slate-800">
               <span className="font-semibold text-slate-500 uppercase tracking-wider text-xs flex items-center gap-1">
                 <BookOpen className="w-3 h-3" /> Key Terms:
               </span>
               {module.glossaryTerms.map(term => (
                 <ECGlossaryTooltip key={term} term={term} />
               ))}
             </div>
           )}
        </section>

        {/* 2. Key Definitions Cards */}
        <section>
           <h3 className="text-2xl font-serif text-white flex items-center gap-2 mb-6">
             <BookOpen className="w-6 h-6 text-indigo-400" /> Key Definitions
           </h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             {module.keyDefinitions.map((def, idx) => (
               <ECCard key={idx} className="bg-slate-800/40 border-slate-700/50 hover:border-indigo-500/30 transition-colors h-full flex flex-col">
                 <h4 className="text-indigo-300 font-bold mb-3 text-lg">{def.term}</h4>
                 <p className="text-slate-400 text-base leading-relaxed flex-grow">{def.definition}</p>
               </ECCard>
             ))}
           </div>
        </section>

        {/* 3. Micro-Lessons Accordions */}
        <section>
          <h3 className="text-2xl font-serif text-white flex items-center gap-2 mb-6">
             <GraduationCap className="w-6 h-6 text-violet-400" /> Teaching Concepts
           </h3>
           <div className="space-y-4">
             {module.microLessons?.map((lesson, idx) => (
               <ECAccordion key={idx} title={lesson.title} defaultOpen={idx === 0}>
                 <div className="prose prose-invert prose-p:text-slate-300 max-w-none">
                    <p className="leading-relaxed text-lg">{lesson.body}</p>
                 </div>
               </ECAccordion>
             ))}
           </div>
        </section>

        {/* 4. Examples / Case Studies */}
        <section>
          <h3 className="text-2xl font-serif text-white flex items-center gap-2 mb-6">
             <Lightbulb className="w-6 h-6 text-emerald-400" /> Theory in Practice
           </h3>
           <div className="grid grid-cols-1 gap-6">
             {module.examples?.map((ex, idx) => (
               <div key={idx} className="bg-emerald-900/10 border border-emerald-500/20 rounded-xl p-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Lightbulb className="w-24 h-24 text-emerald-500" />
                  </div>
                  <h4 className="text-emerald-300 font-bold mb-3 flex items-center gap-2 relative z-10">
                    <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded uppercase tracking-wider border border-emerald-500/20">Case Study</span>
                    {ex.title}
                  </h4>
                  <p className="text-slate-300 leading-relaxed italic border-l-2 border-emerald-500/30 pl-4 relative z-10 text-lg">
                    "{ex.body}"
                  </p>
               </div>
             ))}
           </div>
        </section>

        {/* 5. Journal CTA */}
        <section className="pt-8 border-t border-slate-800">
            <div className="bg-gradient-to-br from-indigo-950/50 to-slate-900 border border-indigo-500/30 rounded-xl p-8 md:p-12 shadow-2xl text-center relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-violet-500" />
              
              <div className="mb-6 flex justify-center">
                 <div className="p-4 bg-indigo-500/10 rounded-full group-hover:scale-110 transition-transform duration-500 ring-1 ring-indigo-500/40 shadow-[0_0_20px_rgba(99,102,241,0.3)]">
                    <PenTool className="w-10 h-10 text-indigo-400" />
                 </div>
              </div>

              <h3 className="text-3xl font-serif text-white mb-4">Ritual Journal</h3>
              <p className="text-slate-400 text-lg mb-8 leading-relaxed max-w-2xl mx-auto">
                You have explored the concepts. Now, enter the immersive space to map these ideas onto your own lineage and practice. 
                This week features <strong>{module.journalPrompts.length} guided prompts</strong>.
              </p>
              
              <ECButton 
                onClick={onEnterJournal} 
                size="lg" 
                className="w-full sm:w-auto px-12 py-4 text-lg shadow-indigo-500/20 hover:shadow-indigo-500/40 transition-shadow"
                icon={ArrowRight}
              >
                Enter Journal Room
              </ECButton>
            </div>
        </section>

      </div>
    </ECPageShell>
  );
};

export default ModuleScreen;
