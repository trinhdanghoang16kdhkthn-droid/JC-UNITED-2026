
import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { 
  db, 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc 
} from './firebase';
import { View, Transaction, Member, Match, MonthlyReport } from './types';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import MemberManager from './components/MemberManager';
import FinanceManager from './components/FinanceManager';
import AIAdvisor from './components/AIAdvisor';
import MatchManager from './components/MatchManager';
import MonthlyReportArchive from './components/MonthlyReportArchive';
import AdminSettings from './components/AdminSettings';
import AuthOverlay from './components/AuthOverlay';
import { Loader2, Cloud } from 'lucide-react';

const MainApp = () => {
  const { role, logout, loading: authLoading } = useAuth();
  const [currentView, setCurrentView] = useState<View>('DASHBOARD');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // REAL-TIME DATA STATES
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [reports, setReports] = useState<MonthlyReport[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  const isAdmin = role === 'admin';

  // Firestore Real-time Sync Listeners
  useEffect(() => {
    if (!role) return;

    // 1. Transactions Listener (Newest first)
    const unsubTransactions = onSnapshot(
      query(collection(db, 'transactions'), orderBy('date', 'desc')), 
      (snap) => {
        setTransactions(snap.docs.map(d => ({ id: d.id, ...d.data() } as Transaction)));
      }
    );

    // 2. Members Listener
    const unsubMembers = onSnapshot(
      collection(db, 'members'), 
      (snap) => {
        setMembers(snap.docs.map(d => ({ id: d.id, ...d.data() } as Member)));
      }
    );

    // 3. Matches Listener
    const unsubMatches = onSnapshot(
      query(collection(db, 'matches'), orderBy('date', 'desc')), 
      (snap) => {
        setMatches(snap.docs.map(d => ({ id: d.id, ...d.data() } as Match)));
      }
    );

    // 4. Reports Listener
    const unsubReports = onSnapshot(
      query(collection(db, 'reports'), orderBy('month', 'desc')), 
      (snap) => {
        setReports(snap.docs.map(d => ({ id: d.id, ...d.data() } as MonthlyReport)));
        setDataLoading(false);
      }
    );

    return () => {
      unsubTransactions();
      unsubMembers();
      unsubMatches();
      unsubReports();
    };
  }, [role]);

  if (authLoading) return (
    <div className="h-screen bg-slate-900 flex flex-col items-center justify-center gap-4">
      <Loader2 className="text-white animate-spin" size={48} />
      <p className="text-white text-[10px] font-black uppercase tracking-widest opacity-50">Initializing Firebase Cloud...</p>
    </div>
  );

  // If not logged in as Admin or Guest, show the login choice overlay
  if (!role) return <AuthOverlay />;

  const renderContent = () => {
    if (dataLoading) return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-slate-400">
        <Loader2 className="animate-spin" size={32} />
        <p className="text-[10px] font-black uppercase tracking-widest">Fetching data from Firestore...</p>
      </div>
    );

    switch (currentView) {
      case 'DASHBOARD':
        return <Dashboard transactions={transactions} members={members} matches={matches} />;
      case 'FINANCE':
        return <FinanceManager 
                  transactions={transactions} 
                  members={members} 
                  matches={matches}
                  monthlyReports={reports}
                  onAddTransaction={async (t) => { if(isAdmin) await addDoc(collection(db, 'transactions'), t); }} 
                  onUpdateTransaction={async (t) => { if(isAdmin) await updateDoc(doc(db, 'transactions', t.id), t as any); }} 
                  onDeleteTransaction={async (id) => { if(isAdmin) await deleteDoc(doc(db, 'transactions', id)); }} 
                  onUpdateMember={async (m) => { if(isAdmin) await updateDoc(doc(db, 'members', m.id), m as any); }} 
                  onSaveReport={async (r) => { if(isAdmin) await addDoc(collection(db, 'reports'), r); }}
                  onDeleteReport={async (id) => { if(isAdmin) await deleteDoc(doc(db, 'reports', id)); }}
                  isAdmin={isAdmin} 
                />;
      case 'MEMBERS':
        return <MemberManager 
                  members={members} 
                  onAddMember={async (m) => { if(isAdmin) await addDoc(collection(db, 'members'), m); }} 
                  onUpdateMember={async (m) => { if(isAdmin) await updateDoc(doc(db, 'members', m.id), m as any); }} 
                  onDeleteMember={async (id) => { if(isAdmin) await deleteDoc(doc(db, 'members', id)); }} 
                  isAdmin={isAdmin} 
                />;
      case 'MATCHES':
        return <MatchManager 
                  matches={matches} 
                  members={members} 
                  transactions={transactions} 
                  onAddMatch={async (m) => { if(isAdmin) await addDoc(collection(db, 'matches'), m); }} 
                  onUpdateMatch={async (m) => { if(isAdmin) await updateDoc(doc(db, 'matches', m.id), m as any); }} 
                  onDeleteMatch={async (id) => { if(isAdmin) await deleteDoc(doc(db, 'matches', id)); }} 
                  onAddTransaction={async (t) => { if(isAdmin) await addDoc(collection(db, 'transactions'), t); }} 
                  isAdmin={isAdmin} 
                />;
      case 'AI_INSIGHTS':
        return <AIAdvisor transactions={transactions} members={members} matches={matches} />;
      case 'ARCHIVE':
        return <MonthlyReportArchive 
                  transactions={transactions} 
                  members={members} 
                  matches={matches} 
                  monthlyReports={reports} 
                  onSaveReport={async (r) => { if(isAdmin) await addDoc(collection(db, 'reports'), r); }} 
                  onDeleteReport={async (id) => { if(isAdmin) await deleteDoc(doc(db, 'reports', id)); }}
                  isAdmin={isAdmin} 
                />;
      case 'SETTINGS':
        return isAdmin ? <AdminSettings /> : null;
      default:
        return <Dashboard transactions={transactions} members={members} matches={matches} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar 
        currentView={currentView} 
        setCurrentView={setCurrentView} 
        isOpen={isSidebarOpen} 
        setIsOpen={setIsSidebarOpen} 
        user={{ 
          name: isAdmin ? "Ban Cán Sự" : "Thành Viên", 
          email: isAdmin ? (useAuth().user?.email || "Admin Mode") : "Guest Mode", 
          isAdmin 
        }} 
        onLogout={logout} 
      />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="md:hidden bg-white border-b border-slate-200 p-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <div className="bg-slate-900 p-1 rounded"><span className="text-white font-black text-xs px-1">JC</span></div>
            <h1 className="text-lg font-bold text-slate-800 tracking-tighter uppercase">JC UNITED</h1>
          </div>
          <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-slate-600"><Loader2 size={24} /></button>
        </header>
        <main className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth custom-scrollbar">
          <div className="max-w-7xl mx-auto">{renderContent()}</div>
        </main>
        <footer className="px-8 py-2 bg-white border-t border-slate-100 flex items-center justify-between text-[8px] font-black text-slate-400 uppercase tracking-widest">
           <div className="flex items-center gap-2"><Cloud size={10} className="text-blue-500" /> Powered by Google Cloud Platform</div>
           <div>Sync Status: {dataLoading ? 'Connecting...' : 'Synchronized'}</div>
        </footer>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
