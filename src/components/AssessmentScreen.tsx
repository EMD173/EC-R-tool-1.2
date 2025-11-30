
import React, { useState } from 'react';
import { AssessmentQuestion, AssessmentResponse } from '../types';
import { ECButton, ECCard, ECTextArea, ECPageShell, ECSectionHeader, ECSliderLikert, ECAlert } from './ui/UIComponents';
import { dataService } from '../services/dataService';
import { CheckCircle, Save } from 'lucide-react';
import { useAutosaveForm } from '../hooks/useAutosaveForm';

interface AssessmentScreenProps {
  type: "pre" | "post";
  questions: AssessmentQuestion[];
  participantId: string;
  onComplete: () => void;
}

const AssessmentScreen: React.FC<AssessmentScreenProps> = ({ type, questions, participantId, onComplete }) => {
  // Use autosave hook with a unique key based on participant and assessment type
  const { data: responses, updateData: setResponses, isSaving, clearAutosave } = 
    useAutosaveForm<Record<string, Partial<AssessmentResponse>>>(
      `ec_autosave_${participantId}_${type}`, 
      {}
    );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLikertChange = (qId: string, val: number) => {
    setResponses({
      ...responses,
      [qId]: { ...responses[qId], numericValue: val, responseType: 'likert' }
    });
  };

  const handleTextChange = (qId: string, val: string) => {
    setResponses({
      ...responses,
      [qId]: { ...responses[qId], textValue: val, responseType: 'text' }
    });
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      const promises = questions.map(q => {
        const resp = responses[q.id];
        if (!resp) return Promise.resolve();
        
        const fullResponse: AssessmentResponse = {
          participantId,
          section: type,
          questionId: q.id,
          responseType: q.kind === 'likert' ? 'likert' : 'text',
          numericValue: resp.numericValue,
          textValue: resp.textValue,
          createdAt: new Date().toISOString()
        };
        return dataService.saveAssessmentResponse(fullResponse);
      });

      await Promise.all(promises);
      clearAutosave(); // Clear draft on successful submit
      
      // onComplete will unmount this component, so we don't set loading back to false here
      onComplete();
    } catch (err) {
      console.error(err);
      setError("There was an issue saving your assessment. Please try again.");
      setLoading(false); // Only set loading to false if we stay on this screen (error state)
    }
  };

  const isComplete = questions.every(q => {
    const r = responses[q.id];
    if (!r) return false;
    if (q.kind === 'likert') return r.numericValue !== undefined;
    if (q.kind === 'open') return r.textValue && r.textValue.length > 2;
    return false;
  });

  return (
    <ECPageShell>
      <div className="flex justify-between items-start">
        <ECSectionHeader 
          title={`${type === 'pre' ? 'Pre' : 'Post'}-Assessment`} 
          subtitle="Please answer honestly. There are no right or wrong answers."
        />
        {isSaving && (
           <div className="flex items-center text-xs text-slate-500 animate-pulse bg-slate-900/50 px-3 py-1 rounded-full">
             <Save className="w-3 h-3 mr-2" /> Autosaving...
           </div>
        )}
      </div>

      {error && (
        <ECAlert variant="error" title="Submission Error" className="mb-6">
          {error}
        </ECAlert>
      )}

      <div className="space-y-8">
        {questions.map((q, idx) => (
          <ECCard key={q.id} className="transition-all duration-300 hover:border-slate-600">
            <div className="mb-6">
              <span className="text-xs font-bold text-ec-accent uppercase tracking-wider mb-2 block">Question {idx + 1}</span>
              <p className="text-lg text-white font-medium">{q.prompt}</p>
            </div>

            {q.kind === 'likert' && (
              <div className="px-2 pb-2">
                <ECSliderLikert 
                  value={responses[q.id]?.numericValue}
                  onChange={(val) => handleLikertChange(q.id, val)}
                  min={q.scaleMin}
                  max={q.scaleMax}
                  labels={q.scaleLabels}
                />
              </div>
            )}

            {q.kind === 'open' && (
              <ECTextArea 
                placeholder="Type your reflection here... or tap the microphone to speak."
                enableSpeech={true}
                value={responses[q.id]?.textValue || ''}
                onValueChange={(val) => handleTextChange(q.id, val)}
                className="bg-slate-900/50"
              />
            )}
          </ECCard>
        ))}

        <div className="flex flex-col items-end pt-8 gap-4">
          {!isComplete && (
            <p className="text-slate-500 text-sm">Please complete all questions to continue.</p>
          )}
          <ECButton 
            onClick={handleSubmit} 
            disabled={!isComplete} 
            loading={loading}
            icon={CheckCircle}
            size="lg"
          >
            Submit Assessment
          </ECButton>
        </div>
      </div>
    </ECPageShell>
  );
};

export default AssessmentScreen;
