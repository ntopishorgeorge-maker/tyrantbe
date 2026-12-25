import React, { useState, useMemo } from 'react';
import { Search, SlidersHorizontal, Trash2, Sparkles, X, RotateCcw } from 'lucide-react';
import { hexToHue, LUXURY_PALETTE } from '../utils/imageProcessor';

const CATEGORIES = ['Tops', 'Bottoms', 'Outerwear', 'Dresses/One-Piece', 'Footwear', 'Headwear', 'Bags & Accessories'];
const MATERIALS = ['Cashmere', 'Silk', 'Linen', 'Cotton', 'Wool', 'Leather', 'Suede', 'Denim', 'Synthetic/Tech', 'Knit'];
const WEIGHTS = ['Featherlight / Sheer', 'Lightweight', 'Mid-weight', 'Heavyweight / Structured'];
const SEASONS = ['All-Season', 'Spring/Summer', 'Autumn/Winter'];
const WEIGHT_ORDER = { 'Featherlight / Sheer': 1, 'Lightweight': 2, 'Mid-weight': 3, 'Heavyweight / Structured': 4 };

export default function ArchiveView({ garments, onDeleteGarment, onClearSamples, onStyleInAtelier }) {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [selectedMaterials, setSelectedMaterials] = useState([]);
  const [selectedWeights, setSelectedWeights] = useState([]);
  const [selectedSeasons, setSelectedSeasons] = useState([]);

  const hasSampleItems = useMemo(() => garments.some((g) => g.isSample), [garments]);
  const toggleFilter = (list, setList, value) => setList((prev) => prev.includes(value) ? prev.filter((i) => i !== value) : [...prev, value]);
  const activeFilterCount = selectedCategories.length + selectedColors.length + selectedMaterials.length + selectedWeights.length + selectedSeasons.length;

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = garments.filter((item) => {
      if (q && ![item.name, item.material, item.primaryColor?.family].some((v) => v?.toLowerCase().includes(q))) return false;
      if (selectedCategories.length && !selectedCategories.includes(item.category)) return false;
      if (selectedColors.length && !selectedColors.includes(item.primaryColor?.family)) return false;
      if (selectedMaterials.length && !selectedMaterials.includes(item.material)) return false;
      if (selectedWeights.length && !selectedWeights.includes(item.weight)) return false;
      if (selectedSeasons.length && !selectedSeasons.includes(item.season)) return false;
      return true;
    });
    return [...filtered].sort((a, b) => {
      if (sortBy === 'hue') return hexToHue(a.primaryColor?.hex || '#141413') - hexToHue(b.primaryColor?.hex || '#141413');
      if (sortBy === 'weight') return (WEIGHT_ORDER[a.weight] || 2) - (WEIGHT_ORDER[b.weight] || 2);
      if (sortBy === 'alpha') return a.name.localeCompare(b.name);
      if (sortBy === 'worn') return (b.wearCount || 0) - (a.wearCount || 0);
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
  }, [garments, search, sortBy, selectedCategories, selectedColors, selectedMaterials, selectedWeights, selectedSeasons]);

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 space-y-8">
      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-taupe absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by garment, cashmere, silk, obsidian..." className="w-full bg-ivory/80 border border-hairline pl-10 pr-8 py-2.5 text-xs rounded-[2px]" />
            {search && <button onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-taupe"><X className="w-3.5 h-3.5" /></button>}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {hasSampleItems && <button onClick={onClearSamples} className="px-3 py-2.5 border border-hairline bg-ivory/50 text-taupe hover:text-obsidian micro-label text-[10px] rounded-[2px]">Clear Sample Wardrobe</button>}
            <button onClick={() => setFiltersOpen((p) => !p)} className={`px-3.5 py-2.5 border flex items-center gap-2 rounded-[2px] ${filtersOpen || activeFilterCount > 0 ? 'border-espresso bg-espresso text-alabaster' : 'border-hairline bg-ivory/80 text-obsidian'}`}>
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="micro-label text-[10px]">Refine {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}</span>
            </button>
            <div className="flex items-center gap-2 border border-hairline bg-ivory/80 px-3 py-2 rounded-[2px]">
              <span className="micro-label text-[9px] text-taupe">Sort:</span>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="bg-transparent text-xs text-obsidian focus:outline-none">
                <option value="newest">Newest Added</option>
                <option value="hue">Color Spectrum (Hue)</option>
                <option value="weight">Lightest to Heaviest</option>
                <option value="alpha">Alphabetical (A–Z)</option>
                <option value="worn">Most Worn</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button onClick={() => setSelectedCategories([])} className={`px-3 py-1.5 border micro-label text-[10px] whitespace-nowrap rounded-[2px] ${selectedCategories.length === 0 ? 'border-espresso bg-espresso text-alabaster' : 'border-hairline bg-ivory/50 text-taupe'}`}>All Silhouettes</button>
          {CATEGORIES.map((cat) => (
            <button key={cat} onClick={() => toggleFilter(selectedCategories, setSelectedCategories, cat)} className={`px-3 py-1.5 border micro-label text-[10px] whitespace-nowrap rounded-[2px] ${selectedCategories.includes(cat) ? 'border-espresso bg-espresso text-alabaster' : 'border-hairline bg-ivory/50 text-taupe'}`}>{cat}</button>
          ))}
        </div>

        {filtersOpen && (
          <div className="p-6 bg-ivory border border-hairline rounded-[2px] space-y-6">
            <div className="flex items-center justify-between border-b border-hairline pb-3">
              <span className="micro-label text-[10px]">Multi-Faceted Archive Index</span>
              {activeFilterCount > 0 && <button onClick={() => { setSelectedCategories([]); setSelectedColors([]); setSelectedMaterials([]); setSelectedWeights([]); setSelectedSeasons([]); setSearch(''); }} className="text-xs text-taupe flex items-center gap-1"><RotateCcw className="w-3 h-3" />Reset All</button>}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <span className="micro-label text-[9px] text-taupe block mb-2.5">Color Family</span>
                <div className="flex flex-wrap gap-1.5">
                  {LUXURY_PALETTE.map((swatch) => (
                    <button key={swatch.name} onClick={() => toggleFilter(selectedColors, setSelectedColors, swatch.name)} className={`px-2 py-1 border text-[11px] flex items-center gap-1.5 rounded-[2px] ${selectedColors.includes(swatch.name) ? 'border-espresso bg-espresso text-alabaster' : 'border-hairline bg-alabaster'}`}>
                      <span className="w-2.5 h-2.5 rounded-full border border-hairline" style={{ backgroundColor: swatch.hex }} />{swatch.name}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <span className="micro-label text-[9px] text-taupe block mb-2.5">Material</span>
                <div className="flex flex-wrap gap-1.5">
                  {MATERIALS.map((mat) => <button key={mat} onClick={() => toggleFilter(selectedMaterials, setSelectedMaterials, mat)} className={`px-2.5 py-1 border text-[11px] rounded-[2px] ${selectedMaterials.includes(mat) ? 'border-espresso bg-espresso text-alabaster' : 'border-hairline bg-alabaster'}`}>{mat}</button>)}
                </div>
              </div>
              <div>
                <span className="micro-label text-[9px] text-taupe block mb-2.5">Weight</span>
                <div className="space-y-1.5">{WEIGHTS.map((w) => <button key={w} onClick={() => toggleFilter(selectedWeights, setSelectedWeights, w)} className={`w-full text-left px-2.5 py-1.5 border text-[11px] rounded-[2px] ${selectedWeights.includes(w) ? 'border-espresso bg-espresso text-alabaster' : 'border-hairline bg-alabaster'}`}>{w}</button>)}</div>
              </div>
              <div>
                <span className="micro-label text-[9px] text-taupe block mb-2.5">Seasonality</span>
                <div className="space-y-1.5">{SEASONS.map((s) => <button key={s} onClick={() => toggleFilter(selectedSeasons, setSelectedSeasons, s)} className={`w-full text-left px-2.5 py-1.5 border text-[11px] rounded-[2px] ${selectedSeasons.includes(s) ? 'border-espresso bg-espresso text-alabaster' : 'border-hairline bg-alabaster'}`}>{s}</button>)}</div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
        {filteredAndSorted.map((item) => (
          <article key={item.id} className="group flex flex-col bg-ivory/40 border border-hairline rounded-[2px] overflow-hidden hover:border-champagne transition-colors">
            <div className="relative aspect-[3/4] bg-ivory overflow-hidden border-b border-hairline">
              <img src={item.imageUrl} alt={item.name} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                <span className="bg-alabaster/90 border border-hairline px-2 py-0.5 micro-label text-[9px]">{item.category.split('/')[0]}</span>
                {item.isSample && <span className="bg-ivory/90 border border-hairline px-2 py-0.5 micro-label text-[8px] text-taupe">Sample</span>}
              </div>
              <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-obsidian/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-between gap-2">
                <button onClick={() => onStyleInAtelier(item)} className="flex-1 py-2 px-3 bg-alabaster/95 text-obsidian micro-label text-[9px] flex items-center justify-center gap-1.5 rounded-[2px]"><Sparkles className="w-3 h-3 text-champagne" />Style Piece</button>
                <button onClick={() => onDeleteGarment(item.id)} className="p-2 bg-alabaster/95 hover:bg-red-950 hover:text-alabaster text-obsidian rounded-[2px]"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-editorial text-lg leading-snug text-obsidian">{item.name}</h3>
                  <div className="flex items-center gap-1 shrink-0 pt-1">
                    <span className="w-3 h-3 rounded-full border border-hairline" style={{ backgroundColor: item.primaryColor?.hex }} />
                    {item.secondaryColor && <span className="w-3 h-3 rounded-full border border-hairline -ml-1.5" style={{ backgroundColor: item.secondaryColor?.hex }} />}
                  </div>
                </div>
                <p className="text-[11px] text-taupe mt-1">{item.material} · {item.primaryColor?.family}</p>
              </div>
              <div className="pt-2.5 border-t border-hairline/70 flex items-center justify-between text-[10px] text-taupe">
                <span>{item.season}</span><span>{item.weight.split(' ')[0]}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
