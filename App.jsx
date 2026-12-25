import React, { useState, useEffect, useMemo } from 'react';
import Header from './components/Header';
import ArchiveView from './components/ArchiveView';
import IngestionModal from './components/IngestionModal';
import AtelierView from './components/AtelierView';
import LookbookView from './components/LookbookView';
import { dbService } from './utils/db';
import { SAMPLE_CAPSULE } from './utils/sampleCapsule';

export default function App() {
  const [activeTab, setActiveTab] = useState('archive');
  const [garments, setGarments] = useState([]);
  const [outfits, setOutfits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [atelierSeedSlots, setAtelierSeedSlots] = useState(null);
  const [toast, setToast] = useState('');

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3200); };

  useEffect(() => {
    async function initStore() {
      try {
        const initialized = await dbService.getMeta('initialized');
        let storedGarments = await dbService.getAllGarments();
        const storedOutfits = await dbService.getAllOutfits();
        if (!initialized && storedGarments.length === 0) {
          await dbService.saveGarmentsBulk(SAMPLE_CAPSULE);
          await dbService.setMeta('initialized', true);
          storedGarments = SAMPLE_CAPSULE;
        }
        setGarments(storedGarments);
        setOutfits(storedOutfits);
      } finally {
        setLoading(false);
      }
    }
    initStore();
  }, []);

  const stats = useMemo(() => {
    const colorCounts = {};
    const categoryCounts = { Tops: 0, Bottoms: 0, Outerwear: 0, Footwear: 0 };
    garments.forEach((g) => {
      const fam = g.primaryColor?.family;
      if (fam) colorCounts[fam] = (colorCounts[fam] || 0) + 1;
      if (Object.prototype.hasOwnProperty.call(categoryCounts, g.category)) categoryCounts[g.category] += 1;
    });
    let dominantSwatch = null, maxColor = 0;
    for (const [family, count] of Object.entries(colorCounts)) {
      if (count > maxColor) {
        maxColor = count;
        const sample = garments.find((g) => g.primaryColor?.family === family);
        dominantSwatch = { family, hex: sample?.primaryColor?.hex || '#141413' };
      }
    }
    return { totalGarments: garments.length, totalOutfits: outfits.length, dominantSwatch, categoryCounts };
  }, [garments, outfits]);

  const handleSaveGarment = async (g) => { await dbService.saveGarment(g); setGarments((p) => [g, ...p]); showToast(`Cataloged "${g.name}"`); };
  const handleDeleteGarment = async (id) => { await dbService.deleteGarment(id); setGarments((p) => p.filter((g) => g.id !== id)); showToast('Piece removed.'); };
  const handleClearSamples = async () => { await dbService.clearSampleGarments(); setGarments((p) => p.filter((g) => !g.isSample)); showToast('Sample capsule cleared.'); };
  const handleStyleInAtelier = (g) => {
    const map = { Tops: 'Top', Bottoms: 'Bottom', Outerwear: 'Outerwear', Footwear: 'Footwear', Headwear: 'Headwear' };
    if (map[g.category]) setAtelierSeedSlots({ [map[g.category]]: g });
    setActiveTab('atelier');
  };
  const handleSaveLook = async (o) => { await dbService.saveOutfit(o); setOutfits((p) => [o, ...p]); };
  const handleDeleteOutfit = async (id) => { await dbService.deleteOutfit(id); setOutfits((p) => p.filter((o) => o.id !== id)); showToast('Look deleted.'); };
  const handleRemixOutfit = (slots) => { setAtelierSeedSlots(slots); setActiveTab('atelier'); };
  const handleIncrementWear = async (ids) => {
    const updated = garments.map((g) => ids.includes(g.id) ? { ...g, wearCount: (g.wearCount || 0) + 1 } : g);
    setGarments(updated);
    for (const id of ids) { const t = updated.find((g) => g.id === id); if (t) await dbService.saveGarment(t); }
  };
  const handleExportJSON = async () => {
    const json = await dbService.exportArchiveJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `atelier-archive-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    URL.revokeObjectURL(url); showToast('Backup exported.');
  };
  const handleImportJSON = async (file) => {
    try {
      const summary = await dbService.importArchiveJSON(await file.text());
      setGarments(await dbService.getAllGarments());
      setOutfits(await dbService.getAllOutfits());
      showToast(`Restored ${summary.garmentsCount} pieces and ${summary.outfitsCount} looks.`);
    } catch { showToast('Invalid JSON backup.'); }
  };

  if (loading) return <div className="min-h-screen bg-alabaster flex items-center justify-center"><span className="font-editorial text-2xl tracking-[0.16em] uppercase">Atelier Archive</span></div>;

  return (
    <div className="min-h-screen bg-alabaster text-obsidian flex flex-col">
      <Header activeTab={activeTab} setActiveTab={setActiveTab} stats={stats} onOpenUpload={() => setUploadOpen(true)} onExportJSON={handleExportJSON} onImportJSON={handleImportJSON} />
      <main className="flex-1">
        {activeTab === 'archive' && <ArchiveView garments={garments} onDeleteGarment={handleDeleteGarment} onClearSamples={handleClearSamples} onStyleInAtelier={handleStyleInAtelier} />}
        {activeTab === 'atelier' && <AtelierView garments={garments} initialSlots={atelierSeedSlots} onSaveLook={handleSaveLook} onIncrementWear={handleIncrementWear} />}
        {activeTab === 'lookbook' && <LookbookView outfits={outfits} onDeleteOutfit={handleDeleteOutfit} onRemixOutfit={handleRemixOutfit} />}
      </main>
      <IngestionModal isOpen={uploadOpen} onClose={() => setUploadOpen(false)} onSaveGarment={handleSaveGarment} />
      {toast && <div className="fixed bottom-6 right-6 z-50 bg-espresso text-alabaster px-5 py-3 border border-champagne/40 text-xs rounded-[2px]">{toast}</div>}
    </div>
  );
}
