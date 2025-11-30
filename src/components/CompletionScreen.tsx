
import React, { useEffect, useState } from "react";
import { ECPageShell, ECButton, ECTextArea, ECCard, ECSectionHeader } from "./ui/UIComponents";
import { useParticipant } from "../hooks/useParticipant";
import { dataService } from "../services/dataService";
import { JournalEntry } from "../types";
import { Award, Download, LogOut, CheckCircle } from "lucide-react";

interface CompletionScreenProps {
  onExit?: () => void;
}

const CompletionScreen: React.FC<CompletionScreenProps> = ({ onExit }) => {
  const { participantId } = useParticipant();
  const [commitmentText, setCommitmentText] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [allJournals, setAllJournals] = useState<JournalEntry[]>([]);
  const [loadingJournals, setLoadingJournals] = useState(false);

  const COMMITMENT_PROMPT_ID = "COMMITMENT_FINAL";
  const COMMITMENT_TAGS = [
    "integration_commitment",
    "repair_orientation",
    "epigenetic_literacy",
  ];
  const COMMITMENT_MODULE_ID = "integration_commitment";

  useEffect(() => {
    if (!participantId) return;

    const fetchJournals = async () => {
      try {
        setLoadingJournals(true);
        // Using existing service method
        const entries = await dataService.getParticipantJournals(participantId);
        setAllJournals(entries);
      } catch (err) {
        console.error("Error loading journal entries", err);
      } finally {
        setLoadingJournals(false);
      }
    };

    fetchJournals();
  }, [participantId]);

  const handleSaveCommitment = async () => {
    if (!participantId || !commitmentText.trim()) {
      return;
    }
    setSaving(true);
    setSaveError(null);
    setSaveSuccess(false);
    try {
      const entry: JournalEntry = {
        id: `${participantId}_${COMMITMENT_PROMPT_ID}_${Date.now()}`,
        participantId,
        moduleId: COMMITMENT_MODULE_ID,
        createdAt: new Date().toISOString(),
        text: commitmentText.trim(),
        analysisTags: COMMITMENT_TAGS,
        themes: ["Commitment"]
      };

      await dataService.saveJournalEntry(entry);
      setSaveSuccess(true);
      setCommitmentText("");
      
      // Refresh the local list so the commitment appears in the export view immediately
      const updated = await dataService.getParticipantJournals(participantId);
      setAllJournals(updated);
    } catch (err) {
      console.error("Error saving commitment", err);
      setSaveError("There was an issue saving your commitment. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const escapeHtml = (text: string) => {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  };

  const handleDownloadJourney = () => {
    if (!participantId) return;

    const win = window.open("", "_blank");
    if (!win) return;

    const title = "My Epigenetic Consciousness Journey";
    const now = new Date().toLocaleString();

    const journalHtml = allJournals
      .map((entry) => {
        const tagsText = entry.analysisTags && entry.analysisTags.length > 0
          ? entry.analysisTags.join(", ")
          : "none";
        
        const moduleDisplay = entry.moduleId === COMMITMENT_MODULE_ID 
          ? "Final Commitment" 
          : entry.moduleId.replace('week', 'Week ');

        return `
          <div style="margin-bottom: 24px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; page-break-inside: avoid;">
            <div style="font-size: 14px; color: #64748b; margin-bottom: 12px; border-bottom: 1px solid #f1f5f9; padding-bottom: 8px;">
              <strong>${escapeHtml(moduleDisplay)}</strong> • ${new Date(entry.createdAt).toLocaleDateString()}
            </div>
            <p style="margin: 0; white-space: pre-wrap; line-height: 1.6; color: #1e293b;">${escapeHtml(entry.text)}</p>
            <div style="margin-top: 12px; font-size: 12px; color: #94a3b8; font-style: italic;">
              Tags: ${escapeHtml(tagsText)}
            </div>
          </div>
        `;
      })
      .join("");

    win.document.write(`
      <html>
        <head>
          <title>${escapeHtml(title)}</title>
          <style>
            body {
              font-family: ui-serif, Georgia, Cambria, "Times New Roman", Times, serif;
              margin: 40px;
              line-height: 1.5;
              color: #0f172a;
              max-width: 800px;
              margin-left: auto;
              margin-right: auto;
            }
            h1 {
              font-family: ui-sans-serif, system-ui, sans-serif;
              font-size: 28px;
              margin-bottom: 8px;
              color: #1e293b;
            }
            .header {
              margin-bottom: 40px;
              padding-bottom: 20px;
              border-bottom: 2px solid #e2e8f0;
            }
            .meta {
              font-family: ui-sans-serif, system-ui, sans-serif;
              font-size: 14px;
              color: #64748b;
            }
            @media print {
              body { margin: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${escapeHtml(title)}</h1>
            <div class="meta">
              <strong>Participant ID:</strong> ${escapeHtml(participantId)}<br />
              <strong>Generated:</strong> ${now}
            </div>
          </div>

          ${journalHtml || "<p>No journal entries found.</p>"}

          <script>
            window.onload = function() {
              setTimeout(() => window.print(), 500);
            }
          </script>
        </body>
      </html>
    `);

    win.document.close();
  };

  return (
    <ECPageShell className="bg-ec-darker">
      <div className="max-w-3xl mx-auto space-y-12 animate-fade-in pb-20">
        
        <div className="text-center space-y-4">
          <div className="inline-flex p-4 bg-indigo-500/10 rounded-full ring-1 ring-indigo-500/50 shadow-[0_0_30px_rgba(99,102,241,0.2)] mb-4">
            <Award className="w-12 h-12 text-indigo-400" />
          </div>
          <ECSectionHeader 
            title="Integration, Reflection, and the Commitment to Repair" 
            subtitle="You have completed the Epigenetic Consciousness Modules."
          />
        </div>

        <div className="prose prose-invert prose-lg max-w-none text-slate-300">
          <p>
            You arrived in this space carrying your own history, your own lineage, your own way of reading the world. 
            Over six weeks, you explored what lives in the body, what moves through memory, and what history whispers 
            when the classroom becomes tense. You learned how gene expression responds to environment (Meaney 2010), 
            how trauma shapes stress-response pathways (Yehuda et al. 2016), and how institutions often reproduce 
            patterns older than any single student (Ferguson 2000; Morris 2016).
          </p>
          <p>
            You witnessed how lineage breathes through instinct (Hartman 2007), how sociogenic harm erodes possibility 
            over time (Wynter 2003), and how repair becomes possible when presence and care shape the room (Perry 2006; Hölzel et al. 2011).
          </p>
          <p className="font-medium text-white border-l-4 border-indigo-500 pl-6 italic">
            This work requires courage. It asks you to see your students through a lens that refuses reduction, 
            and to see yourself through a frame that honors everything you carry.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <ECCard className="bg-indigo-900/10 border-indigo-500/20">
            <h2 className="text-xl font-serif text-white mb-3">What has shifted in your awareness?</h2>
            <p className="text-slate-300 leading-relaxed">
              Your nervous system now knows what it feels like to slow down and read a child’s behavior through safety, 
              not judgment. You see your lineage as part of your teaching identity. You recognize sociogenic pressure 
              in the small moments. This awareness is already changing how you move.
            </p>
          </ECCard>

          <ECCard className="bg-emerald-900/10 border-emerald-500/20">
            <h2 className="text-xl font-serif text-white mb-3">What will you carry forward?</h2>
            <p className="text-slate-300 leading-relaxed">
              The capacity for repair lives in every interaction. Neuroplasticity shows that repeated attuned relationships 
              reshape the brain (Siegel 2012). Epigenetic flexibility shows environment can alter stress biology (Meaney 2010). 
              As an educator, your presence is part of that ecology. Your students’ futures are not fixed. Neither is yours.
            </p>
          </ECCard>
        </div>

        <div className="space-y-6 pt-8 border-t border-slate-800">
          <div>
            <h2 className="text-2xl font-serif text-white mb-2">
              Your Commitment to Repair
            </h2>
            <p className="text-slate-400 mb-6">
              In your own words, describe the commitments you want to carry into your classroom after completing this journey. 
              What will you do differently? How will you create repair in the lives of the students you serve?
            </p>
            <ECTextArea
              value={commitmentText}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                setCommitmentText(e.target.value)
              }
              placeholder="I commit to..."
              enableSpeech={true}
              className="bg-slate-900/50 min-h-[150px]"
            />
            {saveError && (
              <p className="text-sm text-red-400 mt-2">{saveError}</p>
            )}
            {saveSuccess && (
              <p className="text-sm text-emerald-400 mt-2 flex items-center gap-2">
                <CheckCircle className="w-4 h-4" /> Your commitment has been sealed in the archive.
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <ECButton 
              onClick={handleSaveCommitment} 
              disabled={saving || !commitmentText.trim() || saveSuccess}
              loading={saving}
              className="flex-1"
            >
              {saveSuccess ? "Commitment Saved" : "Submit My Commitment"}
            </ECButton>
            
            <ECButton 
              variant="secondary" 
              onClick={handleDownloadJourney} 
              disabled={loadingJournals}
              icon={Download}
            >
              Download My Journey (PDF)
            </ECButton>
            
            {onExit && (
              <ECButton variant="ghost" onClick={onExit} icon={LogOut}>
                Exit Study
              </ECButton>
            )}
          </div>
        </div>

        <p className="text-center text-slate-500 text-sm italic pt-12">
          Thank you for walking this path with depth and honesty. <br/>
          May your teaching carry the presence of those who came before you, and may your students feel the safety you cultivate.
        </p>
      </div>
    </ECPageShell>
  );
};

export default CompletionScreen;
