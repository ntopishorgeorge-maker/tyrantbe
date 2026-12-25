const NEUTRAL_FAMILIES = new Set([
  'Obsidian', 'Charcoal', 'Slate', 'Alabaster', 'Ecru', 'Camel', 'Espresso', 'Champagne',
]);
const WEIGHT_RANK = {
  'Featherlight / Sheer': 1,
  'Lightweight': 2,
  'Mid-weight': 3,
  'Heavyweight / Structured': 4,
};

export function areGarmentsHarmonious(itemA, itemB) {
  if (!itemA || !itemB) return true;
  if (itemA.season !== 'All-Season' && itemB.season !== 'All-Season' && itemA.season !== itemB.season) {
    return false;
  }
  if (Math.abs((WEIGHT_RANK[itemA.weight] || 2) - (WEIGHT_RANK[itemB.weight] || 2)) > 2) {
    return false;
  }
  const famA = itemA.primaryColor?.family || 'Obsidian';
  const famB = itemB.primaryColor?.family || 'Alabaster';
  if (NEUTRAL_FAMILIES.has(famA) || NEUTRAL_FAMILIES.has(famB) || famA === famB) return true;
  return itemA.colorTemp === itemB.colorTemp;
}

export function generateOutfit({
  garments, currentSlots, lockedSlots, includeOuterwear, includeHeadwear, harmoniousMode,
}) {
  const byCategory = {
    Headwear: garments.filter((g) => g.category === 'Headwear'),
    Outerwear: garments.filter((g) => g.category === 'Outerwear'),
    Top: garments.filter((g) => g.category === 'Tops'),
    Bottom: garments.filter((g) => g.category === 'Bottoms'),
    Footwear: garments.filter((g) => g.category === 'Footwear'),
  };
  const nextSlots = { ...currentSlots };
  if (!includeHeadwear && !lockedSlots.Headwear) nextSlots.Headwear = null;
  if (!includeOuterwear && !lockedSlots.Outerwear) nextSlots.Outerwear = null;

  const activeSlotOrder = ['Bottom', 'Top', 'Footwear'];
  if (includeOuterwear || lockedSlots.Outerwear) activeSlotOrder.push('Outerwear');
  if (includeHeadwear || lockedSlots.Headwear) activeSlotOrder.push('Headwear');

  const selectedAnchors = activeSlotOrder
    .filter((slot) => lockedSlots[slot] && nextSlots[slot])
    .map((slot) => nextSlots[slot]);

  for (const slot of activeSlotOrder) {
    if (lockedSlots[slot]) continue;
    const pool = byCategory[slot] || [];
    if (!pool.length) { nextSlots[slot] = null; continue; }
    let candidates = [...pool];
    if (harmoniousMode && selectedAnchors.length > 0) {
      const hPool = candidates.filter((cand) =>
        selectedAnchors.every((anchor) => areGarmentsHarmonious(cand, anchor))
      );
      if (hPool.length > 0) candidates = hPool;
    }
    if (candidates.length > 1 && nextSlots[slot]) {
      const f = candidates.filter((c) => c.id !== nextSlots[slot].id);
      if (f.length > 0) candidates = f;
    }
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    nextSlots[slot] = chosen;
    selectedAnchors.push(chosen);
  }
  return nextSlots;
}
