import React, { useRef } from 'react';
import { Plus, Download, Upload, Sparkles, Grid, BookOpen } from 'lucide-react';

export default function Header({ activeTab, setActiveTab, stats, onOpenUpload, onExportJSON, onImportJSON }) {
  const fileInputRef = useRef(null);
  return (
    <header className="sticky top-0 z-30 bg-alabaster/95 backdrop-blur-sm border-b border-hairline">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-20 flex items-center justify-between gap-4">
        <button onClick={() => setActiveTab('archive')} className="text-left focus:outline-none">
          <span className="block font-editorial text-2xl sm:text-[28px] tracking-[0.14em] text-obsidian uppercase leading-none">Atelier Archive</span>
          <span className="micro-label text-[9px] text-taupe tracking-[0.22em] mt-1 block">Private Wardrobe &amp; Styling Engine</span>
        </button>
        <nav className="hidden md:flex items-center gap-10">
          {[
            { id: 'archive', label: 'The Archive', icon: Grid, count: stats.totalGarments },
            { id: 'atelier', label: 'The Atelier', icon: Sparkles },
            { id: 'lookbook', label: 'The Lookbook', icon: BookOpen, count: stats.totalOutfits },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`relative py-2 flex items-center gap-2 transition-colors ${isActive ? 'text-obsidian' : 'text-taupe hover:text-obsidian'}`}>
                <Icon className="w-3.5 h-3.5 stroke-[1.5]" />
                <span className="micro-label">{tab.label}</span>
                {typeof tab.count === 'number' && <span className="text-[10px] text-taupe">({tab.count})</span>}
                {isActive && <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-espresso" />}
              </button>
            );
          })}
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <button onClick={onExportJSON} className="px-2.5 py-2 border border-hairline bg-ivory/60 hover:bg-ivory text-obsidian flex items-center gap-1.5 rounded-[2px]">
            <Download className="w-3.5 h-3.5 text-taupe" />
            <span className="hidden xl:inline micro-label text-[10px]">Export</span>
          </button>
          <button onClick={() => fileInputRef.current?.click()} className="px-2.5 py-2 border border-hairline bg-ivory/60 hover:bg-ivory text-obsidian flex items-center gap-1.5 rounded-[2px]">
            <Upload className="w-3.5 h-3.5 text-taupe" />
            <span className="hidden xl:inline micro-label text-[10px]">Restore</span>
          </button>
          <input ref={fileInputRef} type="file" accept="application/json" onChange={(e) => { if (e.target.files?.[0]) { onImportJSON(e.target.files[0]); e.target.value = ''; } }} className="hidden" />
          <button onClick={onOpenUpload} className="px-4 py-2.5 bg-espresso hover:bg-obsidian text-alabaster flex items-center gap-2 rounded-[2px]">
            <Plus className="w-3.5 h-3.5" />
            <span className="micro-label text-[10px] tracking-[0.16em]">Catalog Piece</span>
          </button>
        </div>
      </div>
      <div className="border-t border-hairline bg-ivory/60">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-6 sm:gap-10">
            <div><span className="micro-label text-[9px] text-taupe mr-2">Archive Pieces</span><span className="font-editorial text-base font-medium">{stats.totalGarments}</span></div>
            <div><span className="micro-label text-[9px] text-taupe mr-2">Curated Looks</span><span className="font-editorial text-base font-medium">{stats.totalOutfits}</span></div>
            <div className="flex items-center gap-2">
              <span className="micro-label text-[9px] text-taupe">Dominant Palette</span>
              {stats.dominantSwatch ? (
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full border border-hairline" style={{ backgroundColor: stats.dominantSwatch.hex }} />
                  {stats.dominantSwatch.family}
                </span>
              ) : <span className="text-taupe">—</span>}
            </div>
          </div>
          <div className="hidden lg:flex items-center gap-4 text-[11px] text-taupe">
            {Object.entries(stats.categoryCounts).map(([cat, count]) => (
              <span key={cat}>{cat.split('/')[0]}: <strong className="text-obsidian">{count}</strong></span>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
