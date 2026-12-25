import React, { useState, useRef } from 'react';
import { X, UploadCloud, Sparkles, Check } from 'lucide-react';
import { processGarmentImage, LUXURY_PALETTE } from '../utils/imageProcessor';

const CATEGORIES = ['Tops', 'Bottoms', 'Outerwear', 'Dresses/One-Piece', 'Footwear', 'Headwear', 'Bags & Accessories'];
const MATERIALS = ['Cashmere', 'Silk', 'Linen', 'Cotton', 'Wool', 'Leather', 'Suede', 'Denim', 'Synthetic/Tech', 'Knit'];
const WEIGHTS = ['Featherlight / Sheer', 'Lightweight', 'Mid-weight', 'Heavyweight / Structured'];
const SEASONS = ['All-Season', 'Spring/Summer', 'Autumn/Winter'];
const OCCASIONS = ['Casual', 'Smart Casual', 'Formal / Evening', 'Resort'];
const TEMPS = ['Neutral', 'Warm', 'Cool'];

export default function IngestionModal({ isOpen, onClose, onSaveGarment }) {
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Tops');
  const [material, setMaterial] = useState('Cashmere');
  const [weight, setWeight] = useState('Mid-weight');
  const [season, setSeason] = useState('All-Season');
  const [occasion, setOccasion] = useState('Smart Casual');
  const [colorTemp, setColorTemp] = useState('Neutral');
  const [primaryColor, setPrimaryColor] = useState({ hex: '#141413', family: 'Obsidian', temp: 'Neutral' });
  const [secondaryColor, setSecondaryColor] = useState({ hex: '#F4F1EA', family: 'Alabaster', temp: 'Neutral' });
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleFile = async (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    setProcessing(true);
    try {
      const processed = await processGarmentImage(file);
      setImageUrl(processed.imageUrl);
      setPrimaryColor(processed.primaryColor);
      setSecondaryColor(processed.secondaryColor);
      setColorTemp(processed.primaryColor.temp);
      if (!name) {
        setName(file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()));
      }
    } finally {
      setProcessing(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!imageUrl || !name.trim()) return;
    onSaveGarment({
      id: `garment-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: name.trim(), category, primaryColor, secondaryColor, colorTemp, material, weight, season, occasion,
      imageUrl, wearCount: 0, isSample: false, createdAt: Date.now(),
    });
    setImageUrl(''); setName('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/45 backdrop-blur-[2px] p-4 overflow-y-auto">
      <div className="bg-alabaster border border-hairline w-full max-w-4xl rounded-[2px] overflow-hidden my-auto">
        <div className="px-6 py-4 border-b border-hairline bg-ivory flex items-center justify-between">
          <div>
            <span className="micro-label text-[9px] text-taupe block">Garment Ingestion Studio</span>
            <h2 className="font-editorial text-2xl text-obsidian">Catalog New Archive Piece</h2>
          </div>
          <button onClick={onClose} className="p-2 text-taupe hover:text-obsidian"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-5 p-6 border-b md:border-b-0 md:border-r border-hairline bg-ivory/40 space-y-5">
            <div
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files?.[0]); }}
              onClick={() => fileInputRef.current?.click()}
              className={`aspect-[3/4] w-full border cursor-pointer relative overflow-hidden flex flex-col items-center justify-center text-center p-6 rounded-[2px] ${dragging ? 'border-champagne bg-champagne/10' : 'border-hairline bg-alabaster hover:border-taupe'}`}
            >
              {imageUrl ? (
                <img src={imageUrl} alt="Preview" className="w-full h-full object-cover absolute inset-0" />
              ) : (
                <div className="space-y-3">
                  <UploadCloud className="w-8 h-8 text-taupe mx-auto" />
                  <p className="font-editorial text-lg text-obsidian">{processing ? 'Analyzing weave...' : 'Drop garment photograph'}</p>
                  <p className="text-xs text-taupe">Auto-compressed for offline IndexedDB storage.</p>
                </div>
              )}
              <input ref={fileInputRef} type="file" accept="image/*" onChange={(e) => handleFile(e.target.files?.[0])} className="hidden" />
            </div>
            <div className="border border-hairline bg-alabaster p-3.5 rounded-[2px] space-y-3">
              <div className="flex items-center justify-between">
                <span className="micro-label text-[9px] text-taupe flex items-center gap-1.5"><Sparkles className="w-3 h-3 text-champagne" />Pigment Analysis</span>
                <span className="text-[10px] text-taupe">{primaryColor.hex}</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select value={primaryColor.family} onChange={(e) => { const f = LUXURY_PALETTE.find((p) => p.name === e.target.value); if (f) { setPrimaryColor({ hex: f.hex, family: f.name, temp: f.temp }); setColorTemp(f.temp); } }} className="bg-ivory border border-hairline px-2 py-1 text-xs">
                  {LUXURY_PALETTE.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}
                </select>
                <select value={secondaryColor.family} onChange={(e) => { const f = LUXURY_PALETTE.find((p) => p.name === e.target.value); if (f) setSecondaryColor({ hex: f.hex, family: f.name, temp: f.temp }); }} className="bg-ivory border border-hairline px-2 py-1 text-xs">
                  {LUXURY_PALETTE.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}
                </select>
              </div>
            </div>
          </div>
          <div className="md:col-span-7 p-6 space-y-5">
            <div>
              <label className="micro-label text-[10px] text-taupe block mb-1.5">Garment Designation *</label>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Double-Faced Cashmere Crewneck" className="w-full bg-ivory/70 border border-hairline px-3.5 py-2.5 text-sm" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="micro-label text-[10px] text-taupe block mb-1.5">Category</label><select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full bg-ivory/70 border border-hairline px-3 py-2.5 text-xs">{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
              <div><label className="micro-label text-[10px] text-taupe block mb-1.5">Material</label><select value={material} onChange={(e) => setMaterial(e.target.value)} className="w-full bg-ivory/70 border border-hairline px-3 py-2.5 text-xs">{MATERIALS.map((m) => <option key={m}>{m}</option>)}</select></div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="micro-label text-[10px] text-taupe block mb-1.5">Visual Weight</label><select value={weight} onChange={(e) => setWeight(e.target.value)} className="w-full bg-ivory/70 border border-hairline px-3 py-2.5 text-xs">{WEIGHTS.map((w) => <option key={w}>{w}</option>)}</select></div>
              <div><label className="micro-label text-[10px] text-taupe block mb-1.5">Temperature</label><div className="grid grid-cols-3 gap-1.5">{TEMPS.map((t) => <button type="button" key={t} onClick={() => setColorTemp(t)} className={`py-2 text-xs border ${colorTemp === t ? 'bg-espresso text-alabaster border-espresso' : 'bg-ivory/70 text-taupe border-hairline'}`}>{t}</button>)}</div></div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="micro-label text-[10px] text-taupe block mb-1.5">Seasonality</label><select value={season} onChange={(e) => setSeason(e.target.value)} className="w-full bg-ivory/70 border border-hairline px-3 py-2.5 text-xs">{SEASONS.map((s) => <option key={s}>{s}</option>)}</select></div>
              <div><label className="micro-label text-[10px] text-taupe block mb-1.5">Occasion</label><select value={occasion} onChange={(e) => setOccasion(e.target.value)} className="w-full bg-ivory/70 border border-hairline px-3 py-2.5 text-xs">{OCCASIONS.map((o) => <option key={o}>{o}</option>)}</select></div>
            </div>
            <div className="pt-4 border-t border-hairline flex justify-end gap-3">
              <button type="button" onClick={onClose} className="px-5 py-2.5 border border-hairline text-taupe micro-label text-[10px]">Cancel</button>
              <button type="submit" disabled={!imageUrl || !name.trim()} className="px-6 py-2.5 bg-espresso disabled:opacity-40 text-alabaster micro-label text-[10px] flex items-center gap-2"><Check className="w-3.5 h-3.5" />Save to Archive</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
