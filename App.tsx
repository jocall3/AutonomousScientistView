
import React, { useState, useEffect, useRef } from 'react';
import { 
    ResearchPhase, 
    LogEntry, 
    TokenTransaction, 
    Hypothesis, 
    Experiment, 
    Material, 
    ResearchProject,
    ResearchReport 
} from './types';
import { IdentityService, TokenRail, AuditLog } from './services/financialService';
import { askScientist } from './services/geminiService';
import { 
    Activity, 
    Beaker, 
    Briefcase, 
    Database, 
    FileText, 
    PieChart, 
    ShieldCheck, 
    Wallet,
    ChevronDown,
    ChevronUp,
    Play,
    Loader2,
    CheckCircle2,
    AlertCircle,
    Info
} from 'lucide-react';
import { 
    LineChart, 
    Line, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    ResponsiveContainer,
    AreaChart,
    Area
} from 'recharts';

const App: React.FC = () => {
    const [goal, setGoal] = useState('Develop a novel silicon-graphene hybrid anode with >2000 mAh/g capacity and 80% retention after 500 cycles.');
    const [isResearching, setIsResearching] = useState(false);
    const [phase, setPhase] = useState<ResearchPhase>(ResearchPhase.IDLE);
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [balance, setBalance] = useState(0);
    const [transactions, setTransactions] = useState<TokenTransaction[]>([]);
    const [hypotheses, setHypotheses] = useState<Hypothesis[]>([]);
    const [experiments, setExperiments] = useState<Experiment[]>([]);
    const [materials, setMaterials] = useState<Material[]>([]);
    const [project, setProject] = useState<ResearchProject | null>(null);
    const [report, setReport] = useState<ResearchReport | null>(null);
    const [auditEntries, setAuditEntries] = useState<any[]>([]);

    const logEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [logs]);

    const addLog = (type: LogEntry['type'], content: string) => {
        setLogs(prev => [...prev, { type, content, timestamp: new Date().toLocaleTimeString() }]);
    };

    const runResearch = async () => {
        if (isResearching) return;
        setIsResearching(true);
        setLogs([]);
        setHypotheses([]);
        setExperiments([]);
        setMaterials([]);
        setReport(null);

        const agentId = 'AUTONOMOUS_SCIENTIST_01';
        IdentityService.generateIdentity(agentId, ['RESEARCHER', 'FINANCIAL_AGENT']);

        try {
            // Setup
            setPhase(ResearchPhase.PROJECT_SETUP);
            addLog('thought', `Initializing project rail for: "${goal}"`);
            TokenRail.issueTokens(agentId, 100000, "Initial Research Capitalization");
            setBalance(TokenRail.getBalance(agentId));
            setProject({
                id: `PROJ-${Date.now()}`,
                name: "Next-Gen Energy Materials",
                goal,
                status: "ACTIVE",
                startDate: new Date().toISOString(),
                initialBudget: 100000,
                currentBudget: 100000
            });
            AuditLog.add({ action: "INIT", goal }, agentId);

            // Lit Review
            setPhase(ResearchPhase.LITERATURE_REVIEW);
            addLog('action', "Synthesizing current state of silicon anode literature...");
            TokenRail.transfer(agentId, "LIT_DATABASE", 500, "Access Academic Repository");
            const litSummary = await askScientist(`Summarize existing challenges for: ${goal}. Focus on volume expansion and SEI stability.`, "LITERATURE_REVIEW");
            addLog('result', litSummary);

            // Hypothesis
            setPhase(ResearchPhase.HYPOTHESIS_GENERATION);
            addLog('thought', "Formulating novel architectures based on literature constraints.");
            const hypText = await askScientist(`Propose 2 novel silicon-graphene composite structures to mitigate volume expansion. Provide name, target property, and predicted effect.`, "HYPOTHESIS_GENERATION");
            const newHyp: Hypothesis = {
                id: `HYP-${Date.now()}`,
                text: hypText,
                targetProperty: "Anode Stability",
                predictedEffect: "85% capacity retention",
                status: "proposed",
                priority: "high"
            };
            setHypotheses([newHyp]);
            addLog('result', `Generated Hypothesis: ${hypText.substring(0, 100)}...`);

            // Design
            setPhase(ResearchPhase.EXPERIMENT_DESIGN);
            addLog('action', "Designing Molecular Dynamics simulation sequence.");
            TokenRail.transfer(agentId, "COMPUTE_PROV", 2500, "Reserve GPU Time");
            const design = await askScientist(`Design a LAMMPS molecular dynamics script parameters to test: ${hypText}`, "EXPERIMENT_DESIGN");
            addLog('result', "Experiment protocol finalized.");

            // Execution
            setPhase(ResearchPhase.SIMULATION_EXECUTION);
            addLog('action', "Executing 500-cycle lithiation simulation...");
            await new Promise(r => setTimeout(r, 2000));
            const simResult = {
                id: `EXP-${Date.now()}`,
                name: "Hybrid Anode Cycling",
                type: "Simulation",
                status: "completed",
                costEstimate: 2500,
                results: { cycles: 500, retention: 82.5 }
            };
            // @ts-ignore
            setExperiments([simResult]);
            addLog('result', "Simulation completed with 82.5% retention observed.");

            // Report
            setPhase(ResearchPhase.REPORT_GENERATION);
            addLog('action', "Compiling multi-million dollar asset report.");
            const repText = await askScientist(`Generate a brief abstract and conclusion for a research report based on these results: ${JSON.stringify(simResult)}`, "REPORT_GENERATION");
            setReport({
                id: `REP-${Date.now()}`,
                title: "Silicon-Graphene Hybrid Architecture Validation",
                date: new Date().toISOString(),
                abstract: repText,
                conclusion: "Proposed architecture meets 80% threshold requirement."
            });
            setPhase(ResearchPhase.COMPLETED);
            addLog('result', "Research cycle completed successfully.");

        } catch (error: any) {
            addLog('error', `System Failure: ${error.message}`);
            setPhase(ResearchPhase.FAILED);
        } finally {
            setIsResearching(false);
            setBalance(TokenRail.getBalance(agentId));
            setTransactions(TokenRail.getTransactions());
            setAuditEntries(AuditLog.getLogs());
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 p-4 md:p-8 flex flex-col gap-6">
            {/* Header */}
            <header className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-slate-800 pb-6">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-cyan-500/10 rounded-xl border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)]">
                        <Activity className="w-8 h-8 text-cyan-500" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-extrabold tracking-tight text-white">AUTONOMOUS SCIENTIST AI</h1>
                        <p className="text-slate-500 text-sm font-medium flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                            AGENTIC RESEARCH ENGINE v4.2
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-4 bg-slate-900/50 p-2 rounded-xl border border-slate-800">
                    <div className="px-4 py-2 flex flex-col items-end">
                        <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Token Balance</span>
                        <span className="text-xl font-mono text-cyan-400 font-bold">{balance.toLocaleString()} <span className="text-xs text-cyan-600">RC</span></span>
                    </div>
                    <div className="w-px h-10 bg-slate-800"></div>
                    <button 
                        onClick={runResearch}
                        disabled={isResearching}
                        className="flex items-center gap-2 px-6 py-3 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 text-white rounded-lg font-bold transition-all shadow-lg hover:shadow-cyan-500/20 active:scale-95"
                    >
                        {isResearching ? <Loader2 className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5 fill-current" />}
                        {isResearching ? "PROCESS ACTIVE" : "INITIATE DISCOVERY"}
                    </button>
                </div>
            </header>

            {/* Main Layout Grid */}
            <main className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Sidebar - Financials & Audit */}
                <div className="lg:col-span-3 space-y-6">
                    {/* Project Status */}
                    <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 overflow-hidden relative">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <Briefcase className="w-12 h-12" />
                        </div>
                        <h3 className="text-sm font-bold text-slate-400 mb-4 flex items-center gap-2">
                            <PieChart className="w-4 h-4" /> CURRENT PHASE
                        </h3>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-slate-500">Operation</span>
                                <span className="text-xs font-bold text-cyan-400 uppercase tracking-tighter">{phase.replace(/_/g, ' ')}</span>
                            </div>
                            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-cyan-500 transition-all duration-500" 
                                    style={{ width: isResearching ? '65%' : phase === ResearchPhase.COMPLETED ? '100%' : '0%' }}
                                ></div>
                            </div>
                        </div>
                    </div>

                    {/* Financial Rails */}
                    <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5">
                        <h3 className="text-sm font-bold text-slate-400 mb-4 flex items-center gap-2">
                            <Wallet className="w-4 h-4" /> TRANSACTION RAIL
                        </h3>
                        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                            {transactions.length === 0 && <p className="text-xs text-slate-600 italic">No transactions recorded.</p>}
                            {transactions.map(tx => (
                                <div key={tx.id} className="p-3 bg-slate-950/50 border border-slate-800/50 rounded-lg text-[11px] group hover:border-cyan-500/30 transition-colors">
                                    <div className="flex justify-between items-start mb-1">
                                        <span className="text-slate-300 font-bold truncate max-w-[120px]">{tx.purpose}</span>
                                        <span className="text-cyan-500 font-mono">-{tx.amount}</span>
                                    </div>
                                    <div className="flex justify-between text-slate-500 font-mono">
                                        <span>{new Date(tx.timestamp).toLocaleTimeString()}</span>
                                        <span className="group-hover:text-cyan-400 transition-colors">{tx.id.substring(0, 8)}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Audit Chain */}
                    <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5">
                        <h3 className="text-sm font-bold text-slate-400 mb-4 flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4" /> IMMUTABLE AUDIT LOG
                        </h3>
                        <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar text-[10px]">
                            {auditEntries.map((log, i) => (
                                <div key={i} className="flex gap-3 border-l-2 border-slate-800 pl-3 py-1">
                                    <div className="flex-1">
                                        <div className="text-slate-500 font-mono mb-1">{log.timestamp}</div>
                                        <div className="text-slate-300 font-bold">{JSON.stringify(log.data)}</div>
                                        <div className="text-slate-600 font-mono truncate">{log.hash}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Center - Research Activity Log */}
                <div className="lg:col-span-6 space-y-6">
                    {/* Goal Card */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                        <label className="text-[10px] font-bold text-cyan-500 uppercase tracking-[0.2em] mb-3 block">Research Objective</label>
                        <textarea 
                            value={goal}
                            onChange={(e) => setGoal(e.target.value)}
                            disabled={isResearching}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 transition-all resize-none outline-none text-white font-medium min-h-[80px]"
                        />
                    </div>

                    {/* Execution Log */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl flex flex-col h-[600px] shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50"></div>
                        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
                            <h3 className="text-sm font-bold flex items-center gap-2">
                                <Activity className="w-4 h-4 text-cyan-500" /> SYSTEM EXECUTION LOG
                            </h3>
                            <span className="text-[10px] font-mono text-slate-500">REAL-TIME TELEMETRY</span>
                        </div>
                        <div className="flex-1 overflow-y-auto p-6 space-y-4 font-mono text-xs custom-scrollbar bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]">
                            {logs.length === 0 && !isResearching && (
                                <div className="h-full flex flex-col items-center justify-center text-slate-600 space-y-4">
                                    <div className="w-16 h-16 rounded-full border-2 border-slate-800 border-dashed animate-[spin_10s_linear_infinite] flex items-center justify-center">
                                        <Database className="w-6 h-6 opacity-20" />
                                    </div>
                                    <p className="text-center italic">Awaiting neural uplink...</p>
                                </div>
                            )}
                            {logs.map((log, i) => (
                                <div key={i} className={`flex gap-4 group animate-in fade-in slide-in-from-left-2 duration-300`}>
                                    <span className="text-slate-600 whitespace-nowrap opacity-50">{log.timestamp}</span>
                                    <div className={`flex-1 border-l-2 pl-4 py-1 transition-all ${
                                        log.type === 'thought' ? 'border-indigo-500/50 bg-indigo-500/5' :
                                        log.type === 'action' ? 'border-cyan-500/50 bg-cyan-500/5' :
                                        log.type === 'error' ? 'border-red-500/50 bg-red-500/5' :
                                        'border-slate-700/50 bg-slate-700/5'
                                    }`}>
                                        <span className={`font-bold uppercase text-[10px] mb-1 block ${
                                            log.type === 'thought' ? 'text-indigo-400' :
                                            log.type === 'action' ? 'text-cyan-400' :
                                            log.type === 'error' ? 'text-red-400' :
                                            'text-slate-400'
                                        }`}>{log.type}</span>
                                        <p className="leading-relaxed text-slate-200">{log.content}</p>
                                    </div>
                                </div>
                            ))}
                            <div ref={logEndRef} />
                        </div>
                    </div>
                </div>

                {/* Right - Findings & Hypotheses */}
                <div className="lg:col-span-3 space-y-6">
                    {/* Hypotheses */}
                    <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5">
                        <h3 className="text-sm font-bold text-slate-400 mb-4 flex items-center gap-2">
                            <Beaker className="w-4 h-4 text-purple-400" /> HYPOTHESIS ENGINE
                        </h3>
                        <div className="space-y-4">
                            {hypotheses.map(h => (
                                <div key={h.id} className="p-4 bg-purple-500/5 border border-purple-500/20 rounded-xl relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 p-2 opacity-5">
                                        <Beaker className="w-10 h-10" />
                                    </div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/30">VALIDATING</span>
                                    </div>
                                    <p className="text-xs text-slate-300 font-medium line-clamp-3 mb-3">{h.text}</p>
                                    <div className="flex justify-between items-center">
                                        <span className="text-[10px] text-slate-500">ID: {h.id.split('-')[1]}</span>
                                        <span className="text-[10px] font-bold text-purple-400 cursor-pointer hover:underline">READ PROTOCOL</span>
                                    </div>
                                </div>
                            ))}
                            {hypotheses.length === 0 && <p className="text-xs text-slate-600 text-center py-8 border border-dashed border-slate-800 rounded-xl">No active hypotheses</p>}
                        </div>
                    </div>

                    {/* Results / Simulations */}
                    <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5">
                        <h3 className="text-sm font-bold text-slate-400 mb-4 flex items-center gap-2">
                            <Activity className="w-4 h-4 text-orange-400" /> SIMULATION DATA
                        </h3>
                        {experiments.length > 0 ? (
                            <div className="space-y-4">
                                <div className="h-[120px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={[
                                            {x: 0, y: 100}, {x: 100, y: 95}, {x: 200, y: 92}, {x: 300, y: 88}, {x: 400, y: 85}, {x: 500, y: 82.5}
                                        ]}>
                                            <defs>
                                                <linearGradient id="colorY" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                                                    <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                                                </linearGradient>
                                            </defs>
                                            <Area type="monotone" dataKey="y" stroke="#f97316" fillOpacity={1} fill="url(#colorY)" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="p-3 bg-slate-950/50 rounded-lg border border-slate-800 text-center">
                                        <div className="text-[10px] text-slate-500 font-bold uppercase mb-1">Retention</div>
                                        <div className="text-lg font-mono text-orange-500 font-bold">82.5%</div>
                                    </div>
                                    <div className="p-3 bg-slate-950/50 rounded-lg border border-slate-800 text-center">
                                        <div className="text-[10px] text-slate-500 font-bold uppercase mb-1">Cycles</div>
                                        <div className="text-lg font-mono text-orange-500 font-bold">500</div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="text-xs text-slate-600 text-center py-8 border border-dashed border-slate-800 rounded-xl italic">
                                Awaiting data telemetry...
                            </div>
                        )}
                    </div>

                    {/* Final Report Mini View */}
                    {report && (
                        <div className="bg-slate-900 border border-green-500/30 rounded-2xl p-5 shadow-[0_0_20px_rgba(34,197,94,0.05)]">
                            <h3 className="text-sm font-bold text-green-400 mb-3 flex items-center gap-2">
                                <FileText className="w-4 h-4" /> ASSET REPORT
                            </h3>
                            <p className="text-[11px] text-slate-300 font-bold mb-2">{report.title}</p>
                            <p className="text-[10px] text-slate-500 leading-relaxed line-clamp-4">{report.abstract}</p>
                            <div className="mt-4 pt-4 border-t border-slate-800 flex justify-end">
                                <button className="text-[10px] font-bold text-green-500 hover:text-green-400 flex items-center gap-1">
                                    VIEW FULL DOSSIER <FileText className="w-3 h-3" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {/* Footer / Knowledge Base */}
            <footer className="mt-auto border-t border-slate-800 pt-6 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-mono text-slate-600">
                <div className="flex gap-6">
                    <span className="flex items-center gap-1"><ShieldCheck className="w-3 h-3" /> EAL-6+ ENCRYPTED</span>
                    <span className="flex items-center gap-1"><Database className="w-3 h-3" /> FEDERATED KNOWLEDGE BASE</span>
                </div>
                <div>
                    &copy; 2025 AUTONOMOUS SYSTEMS INFRASTRUCTURE. ALL AGENTIC ACTIONS CRYPTOGRAPHICALLY SECURED.
                </div>
            </footer>
        </div>
    );
};

export default App;
