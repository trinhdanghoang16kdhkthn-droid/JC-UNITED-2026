
import React, { useState } from 'react';
import { db, doc, setDoc } from '../firebase';
import { ShieldCheck, Key, Check, Cloud } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const AdminSettings: React.FC = () => {
  const { viewerPassword } = useAuth();
  const [newPass, setNewPass] = useState('');
  const [updated, setUpdated] = useState(false);

  const handleUpdatePass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass.length < 4) return;
    
    await setDoc(doc(db, 'settings', 'system'), { 
      viewerPassword: newPass 
    }, { merge: true });
    
    setNewPass('');
    setUpdated(true);
    setTimeout(() => setUpdated(false), 3000);
  };

  return (
    <div className="max-w-xl mx-auto space-y-8 animate-fade-in pb-12">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-4 bg-slate-900 text-white rounded-2xl shadow-xl"><ShieldCheck size={28} /></div>
        <div>
          <h2 className="text-3xl font-[1000] text-slate-900 uppercase tracking-tight">CÀI ĐẶT CLOUD</h2>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] mt-1">Google Cloud Config</p>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 p-8">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
          <Key size={18} className="text-red-600" /> Cấu hình mật khẩu khách xem
        </h3>
        <form onSubmit={handleUpdatePass} className="space-y-6">
          <div>
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Mật khẩu Viewer hiện tại</label>
            <div className="px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-mono text-sm text-slate-800 font-bold">
              {viewerPassword}
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Thiết lập mật khẩu mới</label>
            <input
              type="text"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder="Nhập tối thiểu 4 ký tự..."
              className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-black font-bold text-sm"
            />
          </div>
          <button
            type="submit"
            className={`w-full py-4 font-black rounded-2xl shadow-xl transition-all text-xs uppercase tracking-widest flex items-center justify-center gap-2 ${
              updated ? 'bg-green-600 text-white' : 'bg-black text-white hover:bg-slate-800'
            }`}
          >
            {updated ? <><Check size={18}/> Đã đồng bộ Cloud</> : <><Cloud size={16}/> Cập nhật toàn hệ thống</>}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminSettings;
