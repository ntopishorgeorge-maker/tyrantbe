import React, { useState, useEffect } from 'react';
import { Shuffle, Lock, Unlock, BookmarkCheck, Sparkles, ArrowLeftRight, X, Check } from 'lucide-react';
import { generateOutfit } from '../utils/stylingEngine';

const SLOT_CONFIG = [
  { key: 'Headwear', label: 'Headwear', categoryMatch: 'Headwear' },
  { key: 'Outerwear', label: 'Outerwear', categoryMatch: 'Outerwear' },
  { key: 'Top', label: 'Top', categoryMatch: 'Tops' },
  { key: 'Bottom', label: 'Bottom', categoryMatch: 'Bottoms' },
  { key: 'Footwear', label: 'Footwear', categoryMatch: 'Footwear' },
];
const OCCASIONS = ['Casual', 'Smart Casual', 'Formal / Evening', 'Resort'];

export default function AtelierView({ garments, initialSlots, onSaveLook, onIncrementWear }) {
  const [slots, setSlots] = useState({ Headwear: null, Outerwear: null, Top: null, Bottom: null, Footwear: null });
  const [locked, setLocked] = useState({ Headwear: false, Outerwear: false, Top: false, Bottom: false, Footwear: false });
  const [includeOuterwear, setIncludeOuterwear] = useState(true);
  const [includeHeadwear, setIncludeHeadwear] = useState(false);
  const [harmoniousMode, setHarmoniousMode] = useState(true);
  const [swappingSlot, setSwappingSlot] = useState(null);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [lookName, setLookName] = useState('');
  const [lookOccasion, setLookOccasion] = useState('Smart Casual');
  const [lookNotes, setLookNotes] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    if (initialSlots) {
      setSlots((prev) => ({ ...prev, ...initialSlots }));
      if (initialSlots.Outerwear) setIncludeOuterwear(true);
      if (initialSlots.Headwear) setIncludeHeadwear(true);
    } else if (garments.length > 0 && !slots.Top && !slots.Bottom) {
      handleGenerate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSlots]);

  const handleGenerate = () => {
    setSlots(generateOutfit({ garments, currentSlots: slots, lockedSlots: locked, includeOuterwear, includeHeadwear, harmoniousMode }));
  };

  const handleSaveSubmit = (e) => {
    e.preventDefault();
    const activeItems = Object.entries(slots).filter(([, item]) => Boolean(item)).map(([slot, item]) => ({ slot, item }));
    if (!activeItems.length) return;
    onSaveLook({ id: `look-${Date.now()}`, name: lookName.trim() || `Editorial Look ${new Date().toLocaleDateString()}`, occasion: lookOccasion, notes: lookNotes.trim(), slots, createdAt: Date.now() });
    onIncrementWear(activeItems.map((entry) => entry.item.id));
    setLookName(''); setLookNotes(''); setSaveModalOpen(false); setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  const visibleSlots = SLOT_CONFIG.filter((s) => {
    if (s.key === 'Outerwear') return includeOuterwear || Boolean(slots.Outerwear);
    if (s.key === 'Headwear') return includeHeadwear || Boolean(slots.Headwear);
    return true;
  });

  const activeSlotCategory = SLOT_CONFIG.find((s) => s.key === swappingSlot)?.categoryMatch || 'Tops';
  const drawerItems = garments.filter((g) => g.category === activeSlotCategory);

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 bg-ivory border border-hairline p-6 sm:p-8 rounded-[2px] space-y-6 lg:sticky lg:top-36">
          <div>
            <span className="micro-label text-[9px] text-champagne block mb-1">Automated Styling Canvas</span>
            <h1 className="font-editorial text-3xl text-obsidian">The Atelier</h1>
            <p className="text-xs text-taupe mt-2 leading-relaxed">Lock anchor pieces and generate harmonious silhouettes across your archive.</p>
          </div>
          <div className="pt-4 border-t border-hairline space-y-3">
            <span className="micro-label text-[10px] text-taupe block">Algorithm Mode</span>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setHarmoniousMode(true)} className={`p-3 border text-left rounded-[2px] ${harmoniousMode ? 'border-espresso bg-espresso text-alabaster' : 'border-hairline bg-alabaster'}`}>
                <div className="flex items-center gap-1.5 mb-1"><Sparkles className="w-3.5 h-3.5 text-champagne" /><span className="micro-label text-[9px]">Harmonious</span></div>
                <p className="text-[10px] opacity-80">Neutral bases, season &amp; weight.</p>
              </button>
              <button type="button" onClick={() => setHarmoniousMode(false)} className={`p-3 border text-left rounded-[2px] ${!harmoniousMode ? 'border-espresso bg-espresso text-alabaster' : 'border-hairline bg-alabaster'}`}>
                <div className="flex items-center gap-1.5 mb-1"><Shuffle className="w-3.5 h-3.5" /><span className="micro-label text-[9px]">Pure Random</span></div>
                <p className="text-[10px] opacity-80">Unconstrained pairing.</p>
              </button>
            </div>
          </div>
          <div className="pt-4 border-t border-hairline space-y-2.5">
            <label className="flex items-center justify-between p-2.5 bg-alabaster border border-hairline cursor-pointer rounded-[2px]">
              <span className="text-xs">Include Outerwear Layer</span>
              <input type="checkbox" checked={includeOuterwear} onChange={(e) => { setIncludeOuterwear(e.target.checked); if (!e.target.checked && !locked.Outerwear) setSlots((p) => ({ ...p, Outerwear: null })); }} className="accent-espresso w-4 h-4" />
            </label>
            <label className="flex items-center justify-between p-2.5 bg-alabaster border border-hairline cursor-pointer rounded-[2px]">
              <span className="text-xs">Include Headwear Accent</span>
              <input type="checkbox" checked={includeHeadwear} onChange={(e) => { setIncludeHeadwear(e.target.checked); if (!e.target.checked && !locked.Headwear) setSlots((p) => ({ ...p, Headwear: null })); }} className="accent-espresso w-4 h-4" />
            </label>
          </div>
          <div className="pt-4 border-t border-hairline space-y-3">
            <button type="button" onClick={handleGenerate} className="w-full py-3.5 px-5 bg-espresso hover:bg-obsidian text-alabaster flex items-center justify-center gap-2.5 rounded-[2px]">
              <Shuffle className="w-4 h-4" /><span className="micro-label text-[11px] tracking-[0.18em]">Generate Look</span>
            </button>
            <button type="button" onClick={() => setSaveModalOpen(true)} className="w-full py-3 px-5 border border-espresso bg-alabaster hover:bg-ivory text-obsidian flex items-center justify-center gap-2 rounded-[2px]">
              <BookmarkCheck className="w-4 h-4 text-champagne" /><span className="micro-label text-[10px] tracking-[0.16em]">Save to Lookbook</span>
            </button>
            {savedBanner && <div className="p-2.5 bg-espresso text-alabaster text-xs text-center flex items-center justify-center gap-1.5 rounded-[2px]"><Check className="w-3.5 h-3.5 text-champagne" />Ensemble archived.</div>}
          </div>
        </div>

        <div className="lg:col-span-8 space-y-4">
          {visibleSlots.map((slotDef) => {
            const item = slots[slotDef.key];
            const isLocked = locked[slotDef.key];
            return (
              <div key={slotDef.key} className={`border rounded-[2px] p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-5 ${isLocked ? 'bg-ivory border-champagne' : 'bg-ivory/40 border-hairline'}`}>
                <div onClick={() => setSwappingSlot(slotDef.key)} className="w-28 sm:w-32 aspect-[3/4] bg-alabaster border border-hairline shrink-0 overflow-hidden cursor-pointer rounded-[2px]">
                  {item ? <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-taupe micro-label text-[9px]">Empty</div>}
                </div>
                <div className="flex-1 text-center sm:text-left space-y-1.5">
                  <span className="micro-label text-[10px] text-taupe">{slotDef.label}</span>
                  {item ? (
                    <>
                      <h3 className="font-editorial text-2xl text-obsidian">{item.name}</h3>
                      <p className="text-xs text-taupe">{item.primaryColor?.family} · {item.material} · {item.season}</p>
                    </>
                  ) : <p className="font-editorial text-xl text-taupe italic">No {slotDef.label.toLowerCase()} assigned</p>}
                </div>
                <div className="flex sm:flex-col items-center gap-2 shrink-0">
                  <button type="button" onClick={() => setLocked((p) => ({ ...p, [slotDef.key]: !p[slotDef.key] }))} className={`px-3 py-2 border flex items-center gap-1.5 rounded-[2px] ${isLocked ? 'bg-espresso text-alabaster border-espresso' : 'bg-alabaster text-taupe border-hairline'}`}>
                    {isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}<span className="micro-label text-[9px]">{isLocked ? 'Locked' : 'Lock'}</span>
                  </button>
                  <button type="button" onClick={() => setSwappingSlot(slotDef.key)} className="px-3 py-2 border border-hairline bg-alabaster text-obsidian flex items-center gap-1.5 rounded-[2px]">
                    <ArrowLeftRight className="w-3.5 h-3.5 text-taupe" /><span className="micro-label text-[9px]">Select</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {swappingSlot && (
        <div className="fixed inset-0 z-50 flex justify-end bg-obsidian/40">
          <div className="w-full max-w-md bg-alabaster border-l border-hairline h-full flex flex-col">
            <div className="p-5 border-b border-hairline bg-ivory flex items-center justify-between">
              <h3 className="font-editorial text-2xl">Choose {swappingSlot}</h3>
              <button onClick={() => setSwappingSlot(null)} className="p-2 text-taupe"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 overflow-y-auto flex-1 space-y-3">
              {drawerItems.map((c) => (
                <button key={c.id} onClick={() => { setSlots((p) => ({ ...p, [swappingSlot]: c })); setLocked((p) => ({ ...p, [swappingSlot]: true })); setSwappingSlot(null); }} className="w-full text-left p-3 border border-hairline bg-ivory/50 hover:border-espresso flex items-center gap-4 rounded-[2px]">
                  <img src={c.imageUrl} alt={c.name} className="w-16 aspect-[3/4] object-cover border border-hairline" />
                  <div><p className="font-editorial text-lg">{c.name}</p><p className="text-[11px] text-taupe">{c.material} · {c.primaryColor?.family}</p></div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {saveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/45 p-4">
          <div className="bg-alabaster border border-hairline w-full max-w-md rounded-[2px] overflow-hidden">
            <div className="px-6 py-4 border-b border-hairline bg-ivory flex items-center justify-between">
              <h3 className="font-editorial text-2xl">Archive Ensemble</h3>
              <button onClick={() => setSaveModalOpen(false)} className="text-taupe"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveSubmit} className="p-6 space-y-4">
              <div><label className="micro-label text-[10px] text-taupe block mb-1.5">Look Designation</label><input type="text" required value={lookName} onChange={(e) => setLookName(e.target.value)} className="w-full bg-ivory border border-hairline px-3 py-2 text-sm" /></div>
              <div><label className="micro-label text-[10px] text-taupe block mb-1.5">Occasion</label><select value={lookOccasion} onChange={(e) => setLookOccasion(e.target.value)} className="w-full bg-ivory border border-hairline px-3 py-2 text-xs">{OCCASIONS.map((o) => <option key={o}>{o}</option>)}</select></div>
              <div><label className="micro-label text-[10px] text-taupe block mb-1.5">Styling Notes</label><textarea rows={3} value={lookNotes} onChange={(e) => setLookNotes(e.target.value)} className="w-full bg-ivory border border-hairline px-3 py-2 text-xs" /></div>
              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setSaveModalOpen(false)} className="px-4 py-2 border border-hairline micro-label text-[10px] text-taupe">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-espresso text-alabaster micro-label text-[10px]">Confirm &amp; Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
