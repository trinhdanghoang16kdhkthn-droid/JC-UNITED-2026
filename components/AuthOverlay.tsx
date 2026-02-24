
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ShieldCheck, User as UserIcon, AlertCircle, ChevronRight, Mail, Key, Loader2 } from 'lucide-react';

const AuthOverlay: React.FC = () => {
  const { loginAdmin, loginViewer } = useAuth();
  const [mode, setMode] = useState<'GUEST' | 'ADMIN'>('GUEST');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await loginAdmin(email, password);
    } catch (err: any) {
      if (err.message === "PERMISSION_DENIED") {
        setError("Tài khoản không có quyền Admin trong hệ thống.");
      } else {
        setError("Email hoặc mật khẩu không chính xác.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleViewerLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const success = loginViewer(password);
    if (!success) setError("Mật khẩu xem quỹ không chính xác.");
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl overflow-hidden animate-fade-in-up">
        <div className="bg-slate-900 p-10 text-center text-white relative">
          <div className="relative z-10">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl border-4 border-slate-800">
              <span className="text-black text-3xl font-[1000] tracking-tighter">JC</span>
            </div>
            <h1 className="text-2xl font-black tracking-tight uppercase">JC UNITED CLOUD</h1>
            <p className="text-slate-400 text-[9px] font-black uppercase tracking-[0.4em] mt-2">Hệ thống quản lý Google Cloud</p>
          </div>
        </div>

        <div className="flex p-2 bg-slate-100 m-6 rounded-2xl">
          <button 
            onClick={() => { setMode('GUEST'); setError(null); setPassword(''); }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${mode === 'GUEST' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <UserIcon size={14} /> Thành viên
          </button>
          <button 
            onClick={() => { setMode('ADMIN'); setError(null); setPassword(''); }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${mode === 'ADMIN' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <ShieldCheck size={14} /> Ban cán sự
          </button>
        </div>

        <div className="px-8 pb-10">
          <form onSubmit={mode === 'ADMIN' ? handleAdminLogin : handleViewerLogin} className="space-y-4">
            {mode === 'ADMIN' && (
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email quản trị</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-100 focus:border-black rounded-2xl outline-none font-bold"
                    placeholder="admin@gmail.com"
                  />
                </div>
              </div>
            )}
            
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                {mode === 'ADMIN' ? 'Mật khẩu Admin' : 'Mật khẩu xem quỹ'}
              </label>
              <div className="relative">
                <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-100 focus:border-black rounded-2xl outline-none font-bold"
                  placeholder="••••••"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-4 bg-red-50 text-red-600 text-[10px] font-black rounded-2xl border border-red-100 uppercase tracking-tight animate-shake">
                <AlertCircle size={14} /> {error}
              </div>
            )}

            <button 
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-6 py-5 bg-black hover:bg-slate-800 text-white font-black uppercase tracking-widest rounded-2xl transition-all shadow-xl active:scale-95 text-xs disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" size={18} /> : mode === 'ADMIN' ? 'Xác thực Admin' : 'Vào xem quỹ'}
              {!loading && <ChevronRight size={18} />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AuthOverlay;
