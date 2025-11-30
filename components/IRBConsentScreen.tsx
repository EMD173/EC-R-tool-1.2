
import React from 'react';
import { ECButton, ECCard, ECPageShell } from './ui/UIComponents';
import { Shield } from 'lucide-react';
import { IRB_CONFIG } from '../config/irb_consent';

interface IRBConsentScreenProps {
  onConsent: () => void;
  onCancel: () => void;
}

const IRBConsentScreen: React.FC<IRBConsentScreenProps> = ({ onConsent, onCancel }) => {
  return (
    <ECPageShell>
      <ECCard title={IRB_CONFIG.title}>
        <div className="prose prose-invert prose-slate max-w-none mb-6 text-slate-300">
          <p><strong>Study Title:</strong> {IRB_CONFIG.studyTitle}</p>
          <p><strong>Principal Investigator:</strong> {IRB_CONFIG.principalInvestigator}</p>
          <ul className="list-disc pl-5 space-y-2 mt-4">
            {IRB_CONFIG.content.map((line, index) => (
              <li key={index}>{line}</li>
            ))}
          </ul>
        </div>
        <div className="flex justify-end gap-4 border-t border-slate-700/50 pt-6">
          <ECButton variant="ghost" onClick={onCancel}>Decline & Back</ECButton>
          <ECButton onClick={onConsent} icon={Shield}>I Consent & Begin</ECButton>
        </div>
      </ECCard>
    </ECPageShell>
  );
};

export default IRBConsentScreen;
