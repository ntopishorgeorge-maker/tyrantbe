import React, { useState, useMemo } from 'react';
import { Trash2, Sparkles } from 'lucide-react';

const OCCASIONS = ['All', 'Casual', 'Smart Casual', 'Formal / Evening', 'Resort'];

export default function LookbookView({ outfits, onDeleteOutfit, onRemixOutfit }) {
  const [occasionFilter, setOccasionFilter] = useState('All');
  const filteredOutfits = useMemo(() => {
    const list = occasionFilter === 'All' ? outfits : outfits.filter((o) => o.occasion === occasionFilter);
    return [...list].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }, [outfits, occasionFilter]);

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-hairline pb-6">
        <div>
          <span className="micro-label text-[9px] text-champagne block mb-1">Curated Editorial Compositions</span>
          <h1 className="font-editorial text-3xl sm:text-4xl text-obsidian">The Lookbook <span className="text-taupe text-2xl">({filteredOutfits.length})</span></h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {OCCASIONS.map((occ) => (
            <button key={occ} onClick={() => setOccasionFilter(occ)} className={`px-3 py-1.5 border micro-label text-[10px] rounded-[2px] ${occasionFilter === occ ? 'border-espresso bg-espresso text-alabaster' : 'border-hairline bg-ivory/60 text-taupe'}`}>{occ}</button>
          ))}
        </div>
      </div>

      {filteredOutfits.length === 0 ? (
        <div className="border border-hairline bg-ivory/40 py-24 px-6 text-center rounded-[2px]">
          <p className="font-editorial text-2xl text-obsidian mb-2">Your Lookbook awaits its first composition.</p>
          <p className="text-xs text-taupe">Generate an ensemble in The Atelier and save it here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {filteredOutfits.map((outfit) => {
            const pieces = Object.entries(outfit.slots || {}).filter(([, item]) => Boolean(item)).map(([slot, item]) => ({ slot, item }));
            return (
              <article key={outfit.id} className="bg-ivory/50 border border-hairline rounded-[2px] flex flex-col justify-between overflow-hidden hover:border-champagne transition-colors">
                <div>
                  <div className="p-4 bg-ivory border-b border-hairline grid grid-cols-3 gap-2.5">
                    {pieces.map(({ slot, item }) => (
                      <div key={slot} className="aspect-[3/4] bg-alabaster border border-hairline relative overflow-hidden rounded-[2px]">
                        <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                        <span className="absolute bottom-1 left-1 bg-alabaster/90 px-1.5 py-0.5 micro-label text-[8px] border border-hairline">{slot}</span>
                      </div>
                    ))}
                  </div>
                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="micro-label text-[9px] text-champagne">{outfit.occasion}</span>
                      <span className="text-[10px] text-taupe">{new Date(outfit.createdAt).toLocaleDateString()}</span>
                    </div>
                    <h3 className="font-editorial text-2xl text-obsidian">{outfit.name}</h3>
                    {outfit.notes && <p className="text-xs text-taupe italic border-l-2 border-champagne pl-3">&ldquo;{outfit.notes}&rdquo;</p>}
                  </div>
                </div>
                <div className="px-5 py-3.5 border-t border-hairline bg-alabaster/60 flex items-center justify-between gap-3">
                  <button onClick={() => onRemixOutfit(outfit.slots)} className="flex-1 py-2 px-3 bg-espresso text-alabaster micro-label text-[10px] flex items-center justify-center gap-1.5 rounded-[2px]"><Sparkles className="w-3.5 h-3.5 text-champagne" />Remix in Atelier</button>
                  <button onClick={() => onDeleteOutfit(outfit.id)} className="p-2 border border-hairline bg-ivory hover:bg-red-950 hover:text-alabaster text-taupe rounded-[2px]"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
