
import { Participant, JournalEntry, ModuleProgress, AssessmentResponse } from '../types';

export const getDemoSeedData = () => {
  const pId = "DEMO-USER-01";
  const now = new Date().toISOString();
  const yesterday = new Date(Date.now() - 86400000).toISOString();

  const participants: Participant[] = [
    { id: pId, createdAt: yesterday, consentGiven: true },
    { id: "DEMO-USER-02", createdAt: yesterday, consentGiven: true }
  ];

  const journals: JournalEntry[] = [
    { 
      id: "j1", 
      participantId: pId, 
      moduleId: "module-1", 
      text: "I realized today that my anxiety before staff meetings is an inherited response. It feels like a tightening in my chest that isn't mine.", 
      createdAt: yesterday, 
      analysisTags: ["awareness", "somatic", "historical_self"],
      themes: ["Inheritance", "Body Awareness"]
    },
    { 
      id: "j2", 
      participantId: pId, 
      moduleId: "module-2", 
      text: "The chaos in the schedule felt like intentional entropy. I had to step back and breathe.", 
      createdAt: now, 
      analysisTags: ["sociogenic_entropy", "regulation"],
      themes: ["Systemic Stress", "Coping"]
    }
  ];

  const assessments: AssessmentResponse[] = [
    { participantId: pId, section: "pre", questionId: "pre_1", responseType: "likert", numericValue: 4, createdAt: yesterday },
    { participantId: pId, section: "pre", questionId: "pre_2", responseType: "likert", numericValue: 2, createdAt: yesterday },
    { participantId: pId, section: "pre", questionId: "pre_3", responseType: "text", textValue: "Healing implies a return to a state before damage.", createdAt: yesterday },
  ];

  const progress: ModuleProgress[] = [
    { participantId: pId, moduleId: "module-1", status: "completed", completedAt: yesterday },
    { participantId: pId, moduleId: "module-2", status: "completed", completedAt: now },
    { participantId: pId, moduleId: "module-3", status: "active" }
  ];

  return { participants, journals, assessments, progress, currentUserId: pId };
};
