/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Settings, Facebook, MessageCircle } from 'lucide-react';
import { PromptGenerator } from './components/PromptGenerator';

type Language = 'vi' | 'jp';

export default function App() {
  const [lang, setLang] = useState<Language>('vi');
  const [showSettings, setShowSettings] = useState(false);

  return (
    <div className="min-h-screen bg-[#050505] text-[#e6edf3] font-sans selection:bg-[#d4a843] selection:text-black">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-[#050505]/80 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#d4a843] rounded-full flex items-center justify-center text-black font-black text-xl">
              TR
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">Tokyo Retouch</h1>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#d4a843] font-medium">Studio Pro</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <button 
              onClick={() => setShowSettings(true)}
              className="p-2.5 rounded-full bg-white/5 border border-white/10 text-white/60 hover:text-[#d4a843] hover:border-[#d4a843]/50 transition-all"
              title={lang === 'vi' ? "Cài đặt API" : "API設定"}
            >
              <Settings size={20} />
            </button>
            <div className="flex bg-white/5 p-1 rounded-full border border-white/10">
              <button 
                onClick={() => setLang('vi')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${lang === 'vi' ? 'bg-[#d4a843] text-black' : 'text-white/60 hover:text-white'}`}
              >
                VN
              </button>
              <button 
                onClick={() => setLang('jp')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${lang === 'jp' ? 'bg-[#d4a843] text-black' : 'text-white/60 hover:text-white'}`}
              >
                JP
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Hero Section */}
          <div className="mb-16 text-center">
            <h2 className="text-5xl md:text-7xl font-serif font-bold text-white mb-6 tracking-tight">
              {lang === 'vi' ? 'Kiến tạo khoảnh khắc' : '永遠の瞬間を創造する'}
              <span className="text-[#d4a843]">.</span>
            </h2>
            <p className="text-white/40 max-w-2xl mx-auto text-lg md:text-xl font-light leading-relaxed">
              {lang === 'vi' 
                ? 'Công cụ AI tối ưu dành cho các nhiếp ảnh gia và nhà làm phim đám cưới chuyên nghiệp.' 
                : 'プロのウェディングフォトグラファーとビデオグラファーのための究極のAIツール。'}
            </p>
          </div>

          <PromptGenerator lang={lang} showSettings={showSettings} setShowSettings={setShowSettings} />
        </div>
      </main>

      <footer className="border-t border-white/5 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3 opacity-50">
            <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center text-black font-black text-[10px]">
              TR
            </div>
            <span className="text-xs uppercase tracking-widest font-medium">Tokyo Retouch © 2026</span>
          </div>
          <div className="flex gap-6 items-center">
            <a 
              href="https://www.facebook.com/profile.php?id=61586501134703" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-white/30 hover:text-[#d4a843] transition-all flex items-center gap-2 group"
            >
              <Facebook size={18} className="group-hover:scale-110 transition-transform" />
              <span className="text-[10px] uppercase tracking-[0.2em] font-bold">Facebook</span>
            </a>
            <a 
              href="https://zalo.me/324519403595546099" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-white/30 hover:text-[#d4a843] transition-all flex items-center gap-2 group"
            >
              <MessageCircle size={18} className="group-hover:scale-110 transition-transform" />
              <span className="text-[10px] uppercase tracking-[0.2em] font-bold">Zalo</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
