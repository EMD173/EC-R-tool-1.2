
import React, { useEffect, useState } from 'react';
import { ECPageShell, ECCard, ECButton, ECSectionHeader, ECTag, ECAlert } from './ui/UIComponents';
import { dataService } from '../services/dataService';
import { Participant, AssessmentResponse, JournalEntry, ModuleProgress } from '../types';
import { modulesConfig } from '../config/modules_config';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Download, Users, FileText, Activity, LayoutDashboard, ScrollText, ClipboardList, Database } from 'lucide-react';

type Tab = 'overview' | 'participants' | 'journals' | 'assessments' | 'exports';

const ResearcherDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [data, setData] = useState<{
    participants: Participant[];
    assessments: AssessmentResponse[];
    journals: JournalEntry[];
    progress: ModuleProgress[];
  } | null>(null);

  useEffect(() => {
    const loadData = async () => {
      const allData = await dataService.getAllData();
      setData(allData);
    };
    loadData();
  }, []);

  if (!data) return <ECPageShell><div className="text-center mt-20 text-slate-400 animate-pulse">Loading secure dataset...</div></ECPageShell>;

  // --- Export Logic ---

  const downloadFile = (content: string, fileName: string, type: 'json' | 'csv') => {
    const blob = new Blob([content], { type: type === 'json' ? 'application/json' : 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJSON = () => {
    downloadFile(JSON.stringify(data, null, 2), `ec_full_backup_${new Date().toISOString()}.json`, 'json');
  };

  const handleExportParticipantsCSV = () => {
    // Matches Dissertation Dictionary: ID, CreatedAt, CohortLabel
    const headers = ["id", "createdAt", "cohortLabel"];
    const rows = data.participants.map(p => {
        return [p.id, p.createdAt, p.cohortLabel || ""].join(",");
    });
    downloadFile([headers.join(","), ...rows].join("\n"), `ec_participants_${new Date().toISOString()}.csv`, 'csv');
  };

  const handleExportJournalsCSV = () => {
    const headers = ["id", "participantId", "moduleId", "createdAt", "tags", "text"];
    const rows = data.journals.map(j => [
      j.id,
      j.participantId,
      j.moduleId,
      j.createdAt,
      `"${(j.analysisTags || []).join(";")}"`,
      `"${(j.text || "").replace(/"/g, '""')}"`
    ].join(","));
    downloadFile([headers.join(","), ...rows].join("\n"), `ec_journals_${new Date().toISOString()}.csv`, 'csv');
  };

  const handleExportAssessmentsCSV = () => {
    const headers = ["participantId", "section", "questionId", "responseType", "numericValue", "textValue", "createdAt"];
    const rows = data.assessments.map(a => [
      a.participantId,
      a.section,
      a.questionId,
      a.responseType,
      a.numericValue ?? "",
      `"${(a.textValue || "").replace(/"/g, '""')}"`,
      a.createdAt
    ].join(","));
    downloadFile([headers.join(","), ...rows].join("\n"), `ec_assessments_${new Date().toISOString()}.csv`, 'csv');
  };

  // --- Sub-components ---

  const ConstructSummaryTable = () => {
    // Mapping Question ID (suffix-agnostic) to Construct
    const mapping: Record<string, string> = {
      'Q1': 'defiance_biology',
      'Q2': 'lineage_awareness',
      'Q3': 'sociogenic_harm',
      'Q6': 'repair_orientation'
    };

    const stats = Object.entries(mapping).map(([qKey, construct]) => {
      const getMean = (section: 'pre' | 'post') => {
        const values = data.assessments
          .filter(a => a.section === section && a.responseType === 'likert' && (a.questionId === qKey || a.questionId.startsWith(qKey)))
          .map(a => a.numericValue || 0);
        
        if (values.length === 0) return 0;
        return values.reduce((sum, v) => sum + v, 0) / values.length;
      };

      const preMean = getMean('pre');
      const postMean = getMean('post');
      return {
        construct,
        preMean,
        postMean,
        change: postMean - preMean
      };
    });

    return (
      <ECCard title="Construct Summary Analysis">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-400">
            <thead className="text-xs uppercase bg-slate-900/50 text-slate-300">
              <tr>
                <th className="px-4 py-3">Construct</th>
                <th className="px-4 py-3 text-right">Pre Mean</th>
                <th className="px-4 py-3 text-right">Post Mean</th>
                <th className="px-4 py-3 text-right">Change (Δ)</th>
              </tr>
            </thead>
            <tbody>
              {stats.map(s => (
                <tr key={s.construct} className="border-b border-slate-700/50 hover:bg-slate-800/30">
                  <td className="px-4 py-3 font-medium text-slate-200"><ECTag label={s.construct} /></td>
                  <td className="px-4 py-3 text-right">{s.preMean.toFixed(2)}</td>
                  <td className="px-4 py-3 text-right">{s.postMean.toFixed(2)}</td>
                  <td className={`px-4 py-3 text-right font-bold ${s.change > 0 ? 'text-emerald-400' : s.change < 0 ? 'text-amber-400' : 'text-slate-500'}`}>
                    {s.change > 0 ? '+' : ''}{s.change.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ECCard>
    );
  };

  const OverviewTab = () => {
    const getModuleCompletionCount = (moduleId: string) => {
        return data.progress.filter(p => p.moduleId === moduleId && p.status === 'completed').length;
    };
    
    const chartData = modulesConfig.map(m => ({
        name: `Wk ${m.weekNumber}`,
        count: getModuleCompletionCount(m.id)
    }));

    return (
        <div className="space-y-8 animate-fade-in">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <ECCard className="flex items-center space-x-4 border-l-4 border-l-indigo-500">
                  <div className="p-3 bg-indigo-500/10 rounded-full text-indigo-400"><Users /></div>
                  <div>
                      <div className="text-3xl font-bold text-white">{data.participants.length}</div>
                      <div className="text-slate-400 text-sm">Total Participants</div>
                  </div>
                </ECCard>
                <ECCard className="flex items-center space-x-4 border-l-4 border-l-violet-500">
                  <div className="p-3 bg-violet-500/10 rounded-full text-violet-400"><FileText /></div>
                  <div>
                      <div className="text-3xl font-bold text-white">{data.journals.length}</div>
                      <div className="text-slate-400 text-sm">Journal Entries</div>
                  </div>
                </ECCard>
                <ECCard className="flex items-center space-x-4 border-l-4 border-l-emerald-500">
                  <div className="p-3 bg-emerald-500/10 rounded-full text-emerald-400"><Activity /></div>
                  <div>
                      <div className="text-3xl font-bold text-white">{data.assessments.length}</div>
                      <div className="text-slate-400 text-sm">Assessments Completed</div>
                  </div>
                </ECCard>
            </div>

            <ConstructSummaryTable />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <ECCard title="Module Completion Progress">
                  <div className="h-64 w-full mt-4">
                      <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                          <XAxis dataKey="name" stroke="#64748b" tick={{fill: '#94a3b8'}} />
                          <YAxis stroke="#64748b" tick={{fill: '#94a3b8'}} allowDecimals={false} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f1f5f9' }}
                            itemStyle={{ color: '#8b5cf6' }}
                            cursor={{fill: '#334155', opacity: 0.2}}
                          />
                          <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]}>
                          {chartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#6366f1' : '#8b5cf6'} />
                          ))}
                          </Bar>
                      </BarChart>
                      </ResponsiveContainer>
                  </div>
                </ECCard>

                <ECCard title="Recent Activity Feed">
                  <div className="space-y-3 max-h-72 overflow-y-auto pr-2 custom-scrollbar">
                      {[...data.journals].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 8).map(j => (
                      <div key={j.id} className="p-3 bg-slate-900/50 rounded-lg border border-slate-700/50 hover:bg-slate-800/50 transition-colors">
                          <div className="flex justify-between items-start mb-1">
                            <span className="text-xs font-mono text-ec-accent">{j.participantId}</span>
                            <span className="text-xs text-slate-500">{new Date(j.createdAt).toLocaleDateString()}</span>
                          </div>
                          <div className="text-xs text-slate-400 mb-1">{modulesConfig.find(m => m.id === j.moduleId)?.title || j.moduleId}</div>
                          <div className="flex gap-1 flex-wrap">
                            {j.analysisTags?.slice(0, 3).map(tag => <ECTag key={tag} label={tag} />)}
                          </div>
                      </div>
                      ))}
                      {data.journals.length === 0 && <p className="text-slate-500 text-center py-4">No activity recorded yet.</p>}
                  </div>
                </ECCard>
            </div>
        </div>
    );
  };

  const ParticipantsTab = () => (
    <ECCard title="Participant Roster" className="animate-fade-in">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-400">
            <thead className="text-xs uppercase bg-slate-900/50 text-slate-300">
              <tr>
                <th className="px-4 py-3 rounded-tl-lg">ID</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Module Progress</th>
                <th className="px-4 py-3">Journals</th>
                <th className="px-4 py-3 rounded-tr-lg">Last Active</th>
              </tr>
            </thead>
            <tbody>
              {data.participants.map(p => {
                const pJournals = data.journals.filter(j => j.participantId === p.id);
                const pProgress = data.progress.filter(pr => pr.participantId === p.id && pr.status === 'completed');
                const lastActive = pJournals.length > 0 
                    ? pJournals.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0].createdAt 
                    : p.createdAt;
                
                return (
                  <tr key={p.id} className="border-b border-slate-700/50 hover:bg-slate-800/30 transition-colors">
                    <td className="px-4 py-3 font-mono text-ec-accent font-medium">{p.id}</td>
                    <td className="px-4 py-3">{new Date(p.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                        <div className="flex gap-1">
                            {modulesConfig.map((m, i) => (
                                <div key={m.id} className={`w-2 h-2 rounded-full ${pProgress.find(pr => pr.moduleId === m.id) ? 'bg-emerald-500' : 'bg-slate-700'}`} title={`Week ${m.weekNumber}`} />
                            ))}
                        </div>
                    </td>
                    <td className="px-4 py-3">{pJournals.length}</td>
                    <td className="px-4 py-3 text-xs">{new Date(lastActive).toLocaleString()}</td>
                  </tr>
                );
              })}
              {data.participants.length === 0 && (
                <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">No participants registered.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </ECCard>
  );

  const JournalsTab = () => (
      <div className="space-y-6 animate-fade-in">
          <ECCard title="Qualitative Data: Ritual Journals">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-400">
                    <thead className="text-xs uppercase bg-slate-900/50 text-slate-300">
                    <tr>
                        <th className="px-4 py-3 w-32">Date</th>
                        <th className="px-4 py-3 w-32">Participant</th>
                        <th className="px-4 py-3 w-40">Module</th>
                        <th className="px-4 py-3">Reflection Excerpt</th>
                        <th className="px-4 py-3 w-48">Analysis Tags</th>
                    </tr>
                    </thead>
                    <tbody>
                    {data.journals.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(j => (
                        <tr key={j.id} className="border-b border-slate-700/50 hover:bg-slate-800/30 transition-colors align-top">
                            <td className="px-4 py-3 whitespace-nowrap">{new Date(j.createdAt).toLocaleDateString()}</td>
                            <td className="px-4 py-3 font-mono text-xs">{j.participantId}</td>
                            <td className="px-4 py-3 text-xs">{modulesConfig.find(m => m.id === j.moduleId)?.title || j.moduleId}</td>
                            <td className="px-4 py-3">
                                <p className="line-clamp-2 italic text-slate-300 mb-1">"{j.text}"</p>
                            </td>
                            <td className="px-4 py-3">
                                <div className="flex flex-wrap gap-1">
                                    {j.analysisTags?.map(t => <span key={t} className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-900/40 text-indigo-300 border border-indigo-500/20">{t}</span>)}
                                </div>
                            </td>
                        </tr>
                    ))}
                     {data.journals.length === 0 && (
                        <tr>
                            <td colSpan={5} className="px-4 py-8 text-center text-slate-500">No journal entries recorded.</td>
                        </tr>
                      )}
                    </tbody>
                </table>
            </div>
          </ECCard>
      </div>
  );

  const AssessmentsTab = () => (
    <div className="space-y-6 animate-fade-in">
        <ECCard title="Quantitative & Qualitative Assessment Data">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-400">
                    <thead className="text-xs uppercase bg-slate-900/50 text-slate-300">
                    <tr>
                        <th className="px-4 py-3">Participant</th>
                        <th className="px-4 py-3">Phase</th>
                        <th className="px-4 py-3">Type</th>
                        <th className="px-4 py-3">Question ID</th>
                        <th className="px-4 py-3">Response</th>
                    </tr>
                    </thead>
                    <tbody>
                    {data.assessments.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((a, i) => (
                        <tr key={i} className="border-b border-slate-700/50 hover:bg-slate-800/30 transition-colors">
                            <td className="px-4 py-3 font-mono text-xs">{a.participantId}</td>
                            <td className="px-4 py-3 uppercase text-xs font-bold tracking-wider">
                                <span className={`px-2 py-0.5 rounded ${a.section === 'pre' ? 'bg-blue-900/30 text-blue-300' : 'bg-emerald-900/30 text-emerald-300'}`}>
                                    {a.section}
                                </span>
                            </td>
                            <td className="px-4 py-3 text-xs">{a.responseType}</td>
                            <td className="px-4 py-3 text-slate-500 text-xs font-mono">{a.questionId}</td>
                            <td className="px-4 py-3">
                                {a.responseType === 'likert' ? (
                                    <div className="flex items-center gap-2">
                                        <span className="font-bold text-white">{a.numericValue}</span>
                                        <div className="w-24 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                                            <div className="h-full bg-ec-accent" style={{width: `${((a.numericValue || 0) / 5) * 100}%`}}></div>
                                        </div>
                                    </div>
                                ) : (
                                    <span className="italic text-slate-300 line-clamp-1">"{a.textValue}"</span>
                                )}
                            </td>
                        </tr>
                    ))}
                    {data.assessments.length === 0 && (
                        <tr>
                            <td colSpan={5} className="px-4 py-8 text-center text-slate-500">No assessment data collected.</td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>
        </ECCard>
    </div>
  );

  const ExportsTab = () => (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
          <ECCard title="Data Export Center" className="md:col-span-2">
              <p className="text-slate-400 mb-6">
                  Download research data for analysis in external tools (SPSS, R, Excel). 
                  Ensure you handle all exported files according to IRB data security protocols.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button onClick={handleExportJSON} className="flex items-center justify-between p-4 bg-slate-800 border border-slate-600 rounded-xl hover:bg-slate-700 hover:border-ec-accent transition-all group">
                      <div className="flex items-center gap-3">
                          <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-400 group-hover:bg-indigo-500/30"><Database className="w-5 h-5"/></div>
                          <div className="text-left">
                              <div className="font-semibold text-slate-200">Full System Backup</div>
                              <div className="text-xs text-slate-500">JSON Format • All Collections</div>
                          </div>
                      </div>
                      <Download className="w-5 h-5 text-slate-500 group-hover:text-white" />
                  </button>

                  <button onClick={handleExportParticipantsCSV} className="flex items-center justify-between p-4 bg-slate-800 border border-slate-600 rounded-xl hover:bg-slate-700 hover:border-ec-accent transition-all group">
                      <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400 group-hover:bg-blue-500/30"><Users className="w-5 h-5"/></div>
                          <div className="text-left">
                              <div className="font-semibold text-slate-200">Participant Roster</div>
                              <div className="text-xs text-slate-500">CSV Format • IDs & Dates</div>
                          </div>
                      </div>
                      <Download className="w-5 h-5 text-slate-500 group-hover:text-white" />
                  </button>

                  <button onClick={handleExportJournalsCSV} className="flex items-center justify-between p-4 bg-slate-800 border border-slate-600 rounded-xl hover:bg-slate-700 hover:border-ec-accent transition-all group">
                      <div className="flex items-center gap-3">
                          <div className="p-2 bg-violet-500/20 rounded-lg text-violet-400 group-hover:bg-violet-500/30"><ScrollText className="w-5 h-5"/></div>
                          <div className="text-left">
                              <div className="font-semibold text-slate-200">Journal Entries</div>
                              <div className="text-xs text-slate-500">CSV Format • Text & Tags</div>
                          </div>
                      </div>
                      <Download className="w-5 h-5 text-slate-500 group-hover:text-white" />
                  </button>

                  <button onClick={handleExportAssessmentsCSV} className="flex items-center justify-between p-4 bg-slate-800 border border-slate-600 rounded-xl hover:bg-slate-700 hover:border-ec-accent transition-all group">
                      <div className="flex items-center gap-3">
                          <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-400 group-hover:bg-emerald-500/30"><ClipboardList className="w-5 h-5"/></div>
                          <div className="text-left">
                              <div className="font-semibold text-slate-200">Assessments</div>
                              <div className="text-xs text-slate-500">CSV Format • Pre & Post</div>
                          </div>
                      </div>
                      <Download className="w-5 h-5 text-slate-500 group-hover:text-white" />
                  </button>
              </div>
          </ECCard>
          
          <div className="md:col-span-2">
            <ECAlert variant="info" title="Data Privacy Reminder">
                This dashboard displays anonymized participant data. Do not attempt to re-identify participants. 
                Keep your researcher access code secure.
            </ECAlert>
          </div>
      </div>
  );

  return (
    <ECPageShell className="max-w-7xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <ECSectionHeader title="Researcher Dashboard" subtitle="Dissertation Data & Analytics" />
      </div>

      {/* Tabs Navigation */}
      <div className="flex gap-1 mb-8 border-b border-slate-700/50 overflow-x-auto hide-scrollbar">
        {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'participants', label: 'Participants', icon: Users },
            { id: 'journals', label: 'Journals', icon: ScrollText },
            { id: 'assessments', label: 'Assessments', icon: ClipboardList },
            { id: 'exports', label: 'Data Exports', icon: Database },
        ].map((tab) => (
            <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id as Tab)}
                className={`
                    flex items-center gap-2 px-5 py-3 rounded-t-lg transition-all whitespace-nowrap border-t border-l border-r
                    ${activeTab === tab.id 
                        ? 'bg-slate-800 text-white border-slate-700 border-b-slate-800 -mb-px shadow-sm' 
                        : 'bg-slate-900/50 text-slate-400 border-transparent hover:text-white hover:bg-slate-800/50'
                    }
                `}
            >
                <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? 'text-ec-accent' : ''}`} /> 
                {tab.label}
            </button>
        ))}
      </div>

      <div className="min-h-[500px]">
        {activeTab === 'overview' && <OverviewTab />}
        {activeTab === 'participants' && <ParticipantsTab />}
        {activeTab === 'journals' && <JournalsTab />}
        {activeTab === 'assessments' && <AssessmentsTab />}
        {activeTab === 'exports' && <ExportsTab />}
      </div>
      
    </ECPageShell>
  );
};

export default ResearcherDashboard;
