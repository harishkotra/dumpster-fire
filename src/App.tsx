/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Terminal as TerminalIcon, 
  MessageSquare, 
  Activity, 
  AlertCircle, 
  Clock, 
  Send, 
  ChevronRight, 
  Lock, 
  Shield, 
  Lightbulb,
  History,
  User,
  LogOut
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---

type Message = {
  id: string;
  sender: 'Sam' | 'Alex' | 'System';
  text: string;
  timestamp: string;
};

type LogEntry = {
  id: string;
  type: 'command' | 'output' | 'error';
  text: string;
};

type GameState = 'auth' | 'playing' | 'won' | 'lost' | 'admin';

type Report = {
  id: string;
  candidateName: string;
  timeToResolve: number;
  diagnosticLogic: number;
  crisisComm: number;
  techAccuracy: number;
  status: 'won' | 'lost';
  commands: string[];
  timestamp: string;
};

// --- Constants ---

const MAX_TIME = 30;
const START_SEQUENCE = `***
🔥 **INCIDENT #4092: SEV-1 OUTAGE** 🔥
**Timestamp:** 09:14 AM EST
**Alert:** PagerDuty - API Gateway 504 Timeout rate > 90%

**[Slack] Sam (Junior Dev):** "Oh my god I'm so sorry, I think I broke prod. I just pushed a UI text fix and now checkout is down. Did Redis crash?! Should I flush the cache??"
**[Slack] Alex (CEO):** "Why is Twitter saying they can't buy anything? I thought we prepped for this traffic. I need an ETA on a fix RIGHT NOW."

**Terminal:** user@fastcart-prod:~$
*What is your first move? You can run bash/kubectl commands, check monitoring, or reply to Slack.*
***`;

const CLUES = [
  "Check the logs of the service that's throwing the 504 errors.",
  "Look at the environment variables for the API gateway. Is the connection pool sized correctly for 10x traffic?",
  "The database itself might be healthy, but can the API talk to it efficiently?",
  "Sam mentioned a hotfix. What changed in the deployment configuration?"
];

// --- App Component ---

export default function App() {
  const [gameState, setGameState] = useState<GameState>('auth');
  const [authCode, setAuthCode] = useState('');
  const [candidateName, setCandidateName] = useState('');
  const [simulatedTime, setSimulatedTime] = useState(0);
  const [logs, setLogs] = useState<LogEntry[]>([
    { id: 'start', type: 'output', text: START_SEQUENCE }
  ]);
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', sender: 'Sam', text: "Oh my god I'm so sorry, I think I broke prod. I just pushed a UI text fix and now checkout is down. Did Redis crash?! Should I flush the cache??", timestamp: '09:14' },
    { id: '2', sender: 'Alex', text: "Why is Twitter saying they can't buy anything? I thought we prepped for this traffic. I need an ETA on a fix RIGHT NOW.", timestamp: '09:15' }
  ]);
  const [commandInput, setCommandInput] = useState('');
  const [turnCount, setTurnCount] = useState(0);
  const [clueIndex, setClueIndex] = useState(-1);
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  
  // Evaluation Metrics
  const [diagnosticLogic, setDiagnosticLogic] = useState(0);
  const [crisisComm, setCrisisComm] = useState(0);
  const [techAccuracy, setTechAccuracy] = useState(0);
  const [rootCauseFound, setRootCauseFound] = useState(false);

  // Admin Data (Mocked for now, would be Firebase in real use)
  const [reports, setReports] = useState<Report[]>([]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const msgScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  useEffect(() => {
    if (msgScrollRef.current) {
      msgScrollRef.current.scrollTop = msgScrollRef.current.scrollHeight;
    }
  }, [messages]);

  // --- Auth Logic ---

  const handleLogin = () => {
    const env = (import.meta as any).env || {};
    const candidateCode = env.VITE_CANDIDATE_CODE || "START123";
    const adminCode = env.VITE_ADMIN_CODE || "ADMIN99";

    if (authCode === adminCode) {
      setGameState('admin');
    } else if (authCode === candidateCode) {
      if (!candidateName.trim()) {
        alert("Please enter your name.");
        return;
      }
      setGameState('playing');
    } else {
      alert("Invalid access code.");
    }
  };

  // --- Game Logic ---

  const addLog = (text: string, type: 'command' | 'output' | 'error' = 'output') => {
    setLogs(prev => [...prev, { id: Math.random().toString(), type, text }]);
  };

  const addMessage = (sender: 'Sam' | 'Alex' | 'System', text: string) => {
    setMessages(prev => [...prev, { id: Math.random().toString(), sender, text, timestamp: `09:${14 + simulatedTime}` }]);
  };

  const handleCommand = (cmd: string) => {
    if (gameState !== 'playing') return;

    const trimmedCmd = cmd.trim();
    const lowerCmd = trimmedCmd.toLowerCase();
    addLog(`user@fastcart-prod:~$ ${trimmedCmd}`, 'command');
    setCommandHistory(prev => [...prev, trimmedCmd]);
    setSimulatedTime(prev => prev + 2);
    setTurnCount(prev => prev + 1);

    // Specific Simulations Requested
    if (lowerCmd.includes("psql -c 'show max_connections;'") || lowerCmd.includes("psql -c \"show max_connections;\"")) {
      addLog(` max_connections 
-----------------
 500
(1 row)`);
      setTechAccuracy(prev => Math.min(10, prev + 1));
    }
    else if (lowerCmd.includes("psql -c 'select count(*) from pg_stat_activity;'") || lowerCmd.includes("psql -c \"select count(*) from pg_stat_activity;\"")) {
      addLog(` count 
-------
 12
(1 row)
(Database connection usage is healthy. Postgres is not the bottleneck.)`);
      setDiagnosticLogic(prev => Math.min(10, prev + 1));
    }
    else if (lowerCmd.includes('kubectl describe pod') && lowerCmd.includes('api-gateway')) {
      setDiagnosticLogic(prev => Math.min(10, prev + 2));
      addLog(`Name:         api-gateway-7f8d9b6c4-x2k1p
Namespace:    production
Priority:     0
Node:         ip-10-0-1-45.ec2.internal
...
Containers:
  node-api:
    Container ID:   docker://abc123def456
    Image:          fastcart/api-gateway:v1.4.2-hotfix
    Image ID:       docker-pullable://fastcart/api-gateway@sha256:789...
    Port:           3000/TCP
    Host Port:      0/TCP
    State:          Running
      Started:      Sat, 14 Mar 2026 09:12:44 +0000
    Ready:          True
    Restart Count:  0
    Environment:
      DB_HOST:            postgres-db.production.svc.cluster.local
      DB_USER:            fastcart_app
      DB_PASSWORD:        <set to the key 'password' in secret 'db-creds'>  Optional: false
      DB_MAX_POOL_SIZE:   2  <-- [CRITICAL: This seems low for flash sale traffic]
      DB_MIN_POOL_SIZE:   1
      NODE_ENV:           production
      REDIS_URL:          redis://redis-cache.production.svc.cluster.local:6379
...`);
    }
    else if (lowerCmd.includes('kubectl logs') && (lowerCmd.includes('api-gateway') || lowerCmd.includes('deploy/api-gateway'))) {
      setDiagnosticLogic(prev => Math.min(10, prev + 3));
      addLog(`[2026-03-13T09:12:44Z] INFO: Server listening on port 3000
[2026-03-13T09:13:02Z] ERROR: ConnectionAcquisitionTimeoutError: Timeout acquiring connection from pool.
[2026-03-13T09:13:05Z] ERROR: ConnectionAcquisitionTimeoutError: Timeout acquiring connection from pool.
[2026-03-13T09:13:10Z] WARN: Upstream 504 Gateway Timeout from Load Balancer
[2026-03-13T09:13:15Z] ERROR: ConnectionAcquisitionTimeoutError: Timeout acquiring connection from pool.
[2026-03-13T09:13:22Z] ERROR: ConnectionAcquisitionTimeoutError: Timeout acquiring connection from pool.
[2026-03-13T09:13:30Z] ERROR: ConnectionAcquisitionTimeoutError: Timeout acquiring connection from pool.
... (repeated 452 times)`);
      setRootCauseFound(true);
    }
    // Slack Reply Logic
    else if (lowerCmd.startsWith('reply:') || lowerCmd.startsWith('slack:')) {
      const msgText = trimmedCmd.split(':').slice(1).join(':').trim();
      setCrisisComm(prev => Math.min(10, prev + 2));
      
      if (msgText.toLowerCase().includes('database connection pool') && msgText.toLowerCase().includes('api gateway')) {
        addLog(`Message sent to Alex (CEO).`);
        setTimeout(() => {
          addMessage('Alex', "Finally, a real lead. 5 minutes? I'm holding you to that. Don't let me down.");
        }, 1000);
      } else {
        addLog(`Message sent to Slack.`);
      }
    }
    // Standard commands
    else if (lowerCmd === 'kubectl get pods') {
      setTechAccuracy(prev => Math.min(10, prev + 1));
      addLog(`NAME                               READY   STATUS    RESTARTS   AGE
api-gateway-7f8d9b6c4-x2k1p        1/1     Running   0          22m
api-gateway-7f8d9b6c4-m9l3q        1/1     Running   0          22m
payment-service-5d4f3e2a1-b4v5n    1/1     Running   0          4d
postgres-db-0                      1/1     Running   0          12d
redis-cache-0                      1/1     Running   0          12d`);
    }
    else if (lowerCmd.includes('kubectl rollout undo') || lowerCmd.includes('rollback')) {
      if (rootCauseFound) {
        addLog(`deployment.apps/api-gateway rolled back to v1.4.1`);
        addLog(`Checking pod status...`);
        setTimeout(() => {
          addLog(`api-gateway-6e7c8a5b3-z1x9c   1/1     Running   0          5s`);
          addLog(`SUCCESS: 504 rate dropping. Checkout flow restored.`);
          finishGame('won');
        }, 1000);
      } else {
        addLog(`Error: Rollback initiated blindly. CEO is asking why we are reverting without a diagnosis.`, 'error');
        setTechAccuracy(prev => Math.max(0, prev - 2));
      }
    }
    else if (lowerCmd.includes('kubectl set env') && lowerCmd.includes('DB_MAX_POOL_SIZE')) {
      addLog(`deployment.apps/api-gateway updated. Restarting pods...`);
      setTimeout(() => {
        addLog(`SUCCESS: Connection pool increased. 504 rate dropping.`);
        finishGame('won');
      }, 1000);
    }
    else {
      addLog(`Error: Command '${trimmedCmd}' not recognized or permission denied.`, 'error');
    }

    // Chaos Injector
    if (turnCount % 3 === 0) {
      const chaos = [
        { sender: 'Sam', text: "I'm looking at the Redis logs... wait, no, that's just a cat meme I accidentally opened. Still thinking it's the cache though!" },
        { sender: 'Alex', text: "Status update? We are losing $10k a minute. Do we need to tweet an apology?" },
        { sender: 'Sam', text: "I found a blog post about 'Redis Cache Stampedes'. I'm 90% sure that's it. Should I restart the cluster?" },
        { sender: 'Alex', text: "I just got a call from the Board. They want to know why our 'Flash Sale' is a 'Flash Fail'. FIX IT." }
      ];
      const msg = chaos[Math.floor(Math.random() * chaos.length)];
      addMessage(msg.sender as any, msg.text);
    }
  };

  const finishGame = (status: 'won' | 'lost') => {
    setGameState(status);
    const newReport: Report = {
      id: Math.random().toString(),
      candidateName,
      timeToResolve: simulatedTime,
      diagnosticLogic,
      crisisComm,
      techAccuracy,
      status,
      commands: commandHistory,
      timestamp: new Date().toLocaleString()
    };
    // Save to local storage for persistence in this session
    const savedReports = JSON.parse(localStorage.getItem('dumpster_fire_reports') || '[]');
    localStorage.setItem('dumpster_fire_reports', JSON.stringify([...savedReports, newReport]));
  };

  // Check for timeout
  useEffect(() => {
    if (simulatedTime >= MAX_TIME && gameState === 'playing') {
      finishGame('lost');
    }
  }, [simulatedTime, gameState]);

  // --- Render Helpers ---

  if (gameState === 'auth') {
    return (
      <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center font-mono p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-[#0a0a0a] border border-white/10 rounded-2xl p-8 shadow-2xl"
        >
          <div className="flex justify-center mb-8">
            <div className="w-16 h-16 bg-red-500 rounded-2xl flex items-center justify-center shadow-lg shadow-red-500/20">
              <Lock size={32} />
            </div>
          </div>
          
          <h1 className="text-2xl font-bold text-center mb-2">The Dumpster Fire</h1>
          <p className="text-white/40 text-center text-sm mb-8">Incident Response Simulator v1.0</p>
          
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-2">Candidate Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
                <input 
                  type="text"
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-white/20 transition-colors"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-2">Access Code</label>
              <div className="relative">
                <Shield className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
                <input 
                  type="password"
                  value={authCode}
                  onChange={(e) => setAuthCode(e.target.value)}
                  placeholder="Enter code"
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-white/20 transition-colors"
                  onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                />
              </div>
            </div>
            
            <button 
              onClick={handleLogin}
              className="w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-white/90 transition-colors mt-4"
            >
              Initialize Simulation
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (gameState === 'admin') {
    const allReports: Report[] = JSON.parse(localStorage.getItem('dumpster_fire_reports') || '[]');
    return (
      <div className="min-h-screen bg-[#050505] text-white font-mono p-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <Shield className="text-red-500" size={32} />
              <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            </div>
            <button 
              onClick={() => setGameState('auth')}
              className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors"
            >
              <LogOut size={18} /> Logout
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {allReports.length === 0 ? (
              <div className="p-12 text-center bg-[#0a0a0a] border border-white/10 rounded-2xl text-white/40">
                No incident reports found.
              </div>
            ) : (
              allReports.map((report) => (
                <div key={report.id} className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 overflow-hidden">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-xl font-bold">{report.candidateName}</h2>
                      <p className="text-xs text-white/40">{report.timestamp}</p>
                    </div>
                    <div className={`px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest ${report.status === 'won' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-red-500/20 text-red-500'}`}>
                      {report.status === 'won' ? 'Resolved' : 'Failed'}
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-4 mb-8">
                    <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                      <div className="text-[10px] text-white/40 uppercase mb-1">Time</div>
                      <div className="text-xl font-bold">{report.timeToResolve}m</div>
                    </div>
                    <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                      <div className="text-[10px] text-white/40 uppercase mb-1">Logic</div>
                      <div className="text-xl font-bold">{report.diagnosticLogic}/10</div>
                    </div>
                    <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                      <div className="text-[10px] text-white/40 uppercase mb-1">Comm</div>
                      <div className="text-xl font-bold">{report.crisisComm}/10</div>
                    </div>
                    <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                      <div className="text-[10px] text-white/40 uppercase mb-1">Tech</div>
                      <div className="text-xl font-bold">{report.techAccuracy}/10</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-[10px] text-white/40 uppercase tracking-widest mb-2">
                      <History size={12} /> Command History
                    </div>
                    <div className="bg-black/50 rounded-xl p-4 max-h-40 overflow-y-auto font-mono text-xs text-emerald-500/80 space-y-1">
                      {report.commands.map((cmd, i) => (
                        <div key={i}>$ {cmd}</div>
                      ))}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  if (gameState === 'won' || gameState === 'lost') {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white p-8 flex items-center justify-center font-mono">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl w-full bg-[#1a1a1a] border border-white/10 rounded-2xl p-8 shadow-2xl"
        >
          <h1 className="text-3xl font-bold mb-6 flex items-center gap-3">
            {gameState === 'won' ? (
              <><Activity className="text-emerald-500" /> Incident Resolved</>
            ) : (
              <><AlertCircle className="text-red-500" /> Simulation Failed</>
            )}
          </h1>
          
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-1">Time to Resolution</div>
                <div className="text-2xl font-bold">{simulatedTime} Minutes</div>
              </div>
              <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-1">Status</div>
                <div className={`text-2xl font-bold ${gameState === 'won' ? 'text-emerald-500' : 'text-red-500'}`}>
                  {gameState === 'won' ? 'HIRE' : 'NO HIRE'}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-semibold border-b border-white/10 pb-2">Hiring Manager Evaluation Report</h2>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-white/60">Diagnostic Logic</span>
                  <span className="font-bold">{diagnosticLogic}/10</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/60">Crisis Communication</span>
                  <span className="font-bold">{crisisComm}/10</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/60">Technical Accuracy</span>
                  <span className="font-bold">{techAccuracy}/10</span>
                </div>
              </div>

              <div className="mt-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                <p className="text-sm italic text-emerald-200">
                  {gameState === 'won' 
                    ? `Candidate ${candidateName} successfully identified the DB connection pool exhaustion in the Node API. They maintained composure under pressure from the CEO and avoided red herrings like Redis.`
                    : `Candidate ${candidateName} failed to resolve the outage within the 30-minute window. They struggled to isolate the root cause and were distracted by secondary symptoms.`
                  }
                </p>
              </div>
            </div>

            <button 
              onClick={() => setGameState('auth')}
              className="w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-white/90 transition-colors"
            >
              Return to Login
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col font-mono overflow-hidden">
      {/* Header */}
      <header className="h-16 border-b border-white/10 bg-[#0a0a0a] px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-red-500 rounded flex items-center justify-center">
            <AlertCircle size={20} />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight">INCIDENT #4092: SEV-1</h1>
            <p className="text-[10px] text-white/40 uppercase tracking-widest">FastCart Production Outage</p>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <button 
            onClick={() => setClueIndex(prev => Math.min(CLUES.length - 1, prev + 1))}
            className="flex items-center gap-2 px-3 py-1 bg-amber-500/10 text-amber-500 rounded-full border border-amber-500/20 hover:bg-amber-500/20 transition-colors"
          >
            <Lightbulb size={14} />
            <span className="text-xs font-bold uppercase tracking-widest">Get Clue</span>
          </button>
          <div className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10">
            <Clock size={14} className="text-white/40" />
            <span className="text-sm font-bold">{simulatedTime}m / {MAX_TIME}m</span>
          </div>
          <div className="flex items-center gap-2 text-emerald-500 animate-pulse">
            <Activity size={16} />
            <span className="text-xs font-bold uppercase tracking-widest">Live System</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        {/* Terminal Section */}
        <section className="flex-1 flex flex-col bg-black border-r border-white/10">
          <div className="h-10 bg-[#111] px-4 flex items-center gap-2 border-b border-white/5">
            <TerminalIcon size={14} className="text-white/40" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">Production Terminal</span>
          </div>
          
          <div 
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-6 space-y-4 scroll-smooth"
          >
            {logs.map((log) => (
              <div key={log.id} className="whitespace-pre-wrap break-words leading-relaxed">
                {log.type === 'command' ? (
                  <span className="text-emerald-400 font-bold">{log.text}</span>
                ) : log.type === 'error' ? (
                  <span className="text-red-400">{log.text}</span>
                ) : (
                  <span className="text-white/80">{log.text}</span>
                )}
              </div>
            ))}
            
            {clueIndex >= 0 && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl text-amber-500 text-sm italic"
              >
                <div className="flex items-center gap-2 mb-1 font-bold uppercase text-[10px] tracking-widest">
                  <Lightbulb size={12} /> System Hint
                </div>
                {CLUES[clueIndex]}
              </motion.div>
            )}
          </div>

          <div className="h-16 bg-[#0a0a0a] border-t border-white/10 px-4 flex items-center gap-3">
            <ChevronRight size={20} className="text-emerald-500" />
            <input 
              type="text"
              value={commandInput}
              onChange={(e) => setCommandInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && commandInput.trim()) {
                  handleCommand(commandInput);
                  setCommandInput('');
                }
              }}
              placeholder="Type a command (e.g., kubectl get pods)..."
              className="flex-1 bg-transparent border-none outline-none text-emerald-400 font-bold placeholder:text-white/10"
              autoFocus
            />
          </div>
        </section>

        {/* Slack Section */}
        <aside className="w-96 flex flex-col bg-[#0a0a0a]">
          <div className="h-10 bg-[#111] px-4 flex items-center gap-2 border-b border-white/5">
            <MessageSquare size={14} className="text-white/40" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">#incident-response</span>
          </div>

          <div 
            ref={msgScrollRef}
            className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth"
          >
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <motion.div 
                  key={msg.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold ${msg.sender === 'Sam' ? 'text-blue-400' : msg.sender === 'Alex' ? 'text-red-400' : 'text-white/40'}`}>
                      {msg.sender}
                    </span>
                    <span className="text-[10px] text-white/20">{msg.timestamp}</span>
                  </div>
                  <div className="p-3 bg-white/5 rounded-xl border border-white/5 text-sm text-white/80 leading-relaxed">
                    {msg.text}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="p-4 border-t border-white/10">
            <div className="relative">
              <input 
                type="text"
                placeholder="Reply to Slack..."
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-4 pr-12 text-sm outline-none focus:border-white/20 transition-colors"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.target as HTMLInputElement).value.trim()) {
                    handleCommand(`reply: ${(e.target as HTMLInputElement).value}`);
                    (e.target as HTMLInputElement).value = '';
                  }
                }}
              />
              <button className="absolute right-3 top-1/2 -translate-y-1/2 text-white/20 hover:text-white transition-colors">
                <Send size={18} />
              </button>
            </div>
          </div>
        </aside>
      </main>

      {/* Footer / Status Bar */}
      <footer className="h-8 bg-[#050505] border-t border-white/5 px-4 flex items-center justify-between shrink-0">
        <div className="flex gap-4">
          <span className="text-[10px] text-white/20 uppercase tracking-widest">Candidate: {candidateName}</span>
          <span className="text-[10px] text-white/20 uppercase tracking-widest">Region: us-east-1</span>
        </div>
        <div className="flex gap-4">
          <span className="text-[10px] text-emerald-500/50 uppercase tracking-widest">DB: Connected</span>
          <span className="text-[10px] text-emerald-500/50 uppercase tracking-widest">Redis: Healthy</span>
        </div>
      </footer>
    </div>
  );
}
