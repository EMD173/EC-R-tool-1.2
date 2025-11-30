
import { Participant, AssessmentResponse, JournalEntry, ModuleProgress, ParticipantFlowState } from '../types';

// Storage Keys
const KEY_PARTICIPANTS = 'ec_participants';
const KEY_ASSESSMENTS = 'ec_assessments';
const KEY_JOURNALS = 'ec_journals';
const KEY_PROGRESS = 'ec_progress';
const KEY_CURRENT_USER_ID = 'ec_current_user_id';

class DataService {
  private isDemoMode = false;

  setDemoMode(isDemo: boolean) {
    this.isDemoMode = isDemo;
  }

  // Helper to get keys based on mode to isolate data
  private getKey(key: string): string {
    return this.isDemoMode ? `demo_${key}` : key;
  }

  private get<T>(key: string): T[] {
    const data = localStorage.getItem(this.getKey(key));
    return data ? JSON.parse(data) : [];
  }

  private set<T>(key: string, data: T[]) {
    localStorage.setItem(this.getKey(key), JSON.stringify(data));
  }

  // --- Participant ---

  async createParticipant(cohortLabel?: string): Promise<Participant> {
    const participants = this.get<Participant>(KEY_PARTICIPANTS);
    const newId = this.isDemoMode 
      ? `DEMO-USER-${Math.floor(Math.random() * 1000)}`
      : `P-${Date.now().toString(36).toUpperCase()}`;
      
    const participant: Participant = {
      id: newId,
      createdAt: new Date().toISOString(),
      consentGiven: true,
      cohortLabel: cohortLabel || "General"
    };
    participants.push(participant);
    this.set(KEY_PARTICIPANTS, participants);
    localStorage.setItem(this.getKey(KEY_CURRENT_USER_ID), newId);
    
    // Initialize flow state
    this.setParticipantFlowState(newId, 'pre');
    
    return participant;
  }

  getCurrentParticipantId(): string | null {
    return localStorage.getItem(this.getKey(KEY_CURRENT_USER_ID));
  }

  logout() {
    localStorage.removeItem(this.getKey(KEY_CURRENT_USER_ID));
    // Do not reset isDemoMode here immediately, let App handle it
  }

  // --- Flow State ---

  getParticipantFlowState(participantId: string): ParticipantFlowState {
    const key = `ec_flow_state_${participantId}`;
    const stored = localStorage.getItem(this.getKey(key));
    // Default to 'pre' if not found
    return (stored as ParticipantFlowState) || 'pre';
  }

  setParticipantFlowState(participantId: string, state: ParticipantFlowState) {
    const key = `ec_flow_state_${participantId}`;
    localStorage.setItem(this.getKey(key), state);
  }

  // --- Assessments ---

  async saveAssessmentResponse(response: AssessmentResponse): Promise<void> {
    const responses = this.get<AssessmentResponse>(KEY_ASSESSMENTS);
    // Remove existing response for same question if any (upsert)
    const filtered = responses.filter(r => !(r.participantId === response.participantId && r.questionId === response.questionId));
    filtered.push(response);
    this.set(KEY_ASSESSMENTS, filtered);
  }

  async getParticipantAssessments(participantId: string): Promise<AssessmentResponse[]> {
    const responses = this.get<AssessmentResponse>(KEY_ASSESSMENTS);
    return responses.filter(r => r.participantId === participantId);
  }

  // --- Journals ---

  async saveJournalEntry(entry: JournalEntry): Promise<void> {
    const journals = this.get<JournalEntry>(KEY_JOURNALS);
    journals.push(entry);
    this.set(KEY_JOURNALS, journals);
  }

  async getParticipantJournals(participantId: string): Promise<JournalEntry[]> {
    const journals = this.get<JournalEntry>(KEY_JOURNALS);
    return journals.filter(j => j.participantId === participantId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  // --- Progress ---

  async updateModuleProgress(participantId: string, moduleId: string, status: "active" | "completed"): Promise<void> {
    const progressList = this.get<ModuleProgress>(KEY_PROGRESS);
    const index = progressList.findIndex(p => p.participantId === participantId && p.moduleId === moduleId);
    
    if (index >= 0) {
      progressList[index].status = status;
      if (status === 'completed') progressList[index].completedAt = new Date().toISOString();
      if (status === 'active' && !progressList[index].startedAt) progressList[index].startedAt = new Date().toISOString();
    } else {
      progressList.push({
        participantId,
        moduleId,
        status,
        completedAt: status === 'completed' ? new Date().toISOString() : undefined,
        startedAt: new Date().toISOString()
      });
    }
    this.set(KEY_PROGRESS, progressList);
  }

  async resetModuleProgress(participantId: string, moduleId: string): Promise<void> {
    const progressList = this.get<ModuleProgress>(KEY_PROGRESS);
    const index = progressList.findIndex(p => p.participantId === participantId && p.moduleId === moduleId);
    
    if (index >= 0) {
      // Revert to active, remove completedAt
      progressList[index].status = 'active';
      progressList[index].completedAt = undefined;
      // We keep startedAt to show they have accessed it before
      this.set(KEY_PROGRESS, progressList);
    }
  }

  async getParticipantProgress(participantId: string): Promise<ModuleProgress[]> {
    return this.get<ModuleProgress>(KEY_PROGRESS).filter(p => p.participantId === participantId);
  }

  // --- Researcher ---

  async getAllParticipants(): Promise<Participant[]> {
    // Researcher always accesses production data unless specified otherwise
    const rawData = localStorage.getItem(KEY_PARTICIPANTS); 
    return rawData ? JSON.parse(rawData) : [];
  }

  async getAllData(): Promise<{ participants: Participant[], assessments: AssessmentResponse[], journals: JournalEntry[], progress: ModuleProgress[] }> {
    // Force read from production keys for researcher export
    const getProd = <T>(key: string): T[] => {
      const d = localStorage.getItem(key);
      return d ? JSON.parse(d) : [];
    };

    return {
      participants: getProd(KEY_PARTICIPANTS),
      assessments: getProd(KEY_ASSESSMENTS),
      journals: getProd(KEY_JOURNALS),
      progress: getProd(KEY_PROGRESS)
    };
  }

  // --- Demo Seeding ---
  async seedDemoData() {
    this.setDemoMode(true);
    // Only seed if empty to avoid duplicates on reload
    if (this.get(KEY_PARTICIPANTS).length > 0) return; 

    const pId = "DEMO-USER-01";
    const participants = [{ id: pId, createdAt: new Date().toISOString(), consentGiven: true, cohortLabel: "Demo Cohort" }];
    const journals: JournalEntry[] = [
      { id: "j1", participantId: pId, moduleId: "week1", text: "I realized today that my anxiety before staff meetings is an inherited response.", createdAt: new Date().toISOString(), analysisTags: ["awareness", "somatic"], themes: ["Inheritance"] },
      { id: "j2", participantId: pId, moduleId: "week2", text: "The chaos in the schedule felt like intentional entropy.", createdAt: new Date().toISOString(), analysisTags: ["sociogenic_entropy"], themes: ["Systemic"] }
    ];
    
    this.set(KEY_PARTICIPANTS, participants);
    this.set(KEY_JOURNALS, journals);
    localStorage.setItem(this.getKey(KEY_CURRENT_USER_ID), pId);
    
    // Seed flow state for demo
    this.setParticipantFlowState(pId, 'modules');
  }
}

export const dataService = new DataService();
