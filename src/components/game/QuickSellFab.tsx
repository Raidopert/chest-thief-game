"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "@/lib/game/store";
import { type RarityId } from "@/lib/game/config";

// Floating Action Button для быстрой продажи мусора.
// Продаёт common/uncommon/rare/epic (НЕ legendary/mythic/divine) из инвентаря (СУМКИ).
// Экипировка героя НЕ трогается.
const JUNK_RARITIES: RarityId[] = ["common", "uncommon", "rare", "epic"];

export default function QuickSellFab() {
  const inventory = useGameStore((s) => s.inventory);
  const sellJunk = useGameStore((s) => s.sellJunk);

  const junkStacks = inventory.filter((s) => JUNK_RARITIES.includes(s.rarity));
  const junkCount = junkStacks.reduce((s, st) => s + st.count, 0);
  const junkValue = junkStacks.reduce((s, st) => s + st.baseValue * st.count, 0);

  if (junkCount === 0) return null;

  return (
    <AnimatePresence>
      <motion.button
        initial={{ opacity: 0, scale: 0.8, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.8, y: 20 }}
        onClick={() => sellJunk()}
        className="fab btn-cursed-silver"
        title={`Продать ${junkCount} мусорных предметов (common/uncommon/rare/epic) за ${junkValue}💰. Legendary+ остаются. Экипировка героя не трогается.`}
      >
        <span className="text-base">💰</span>
        <span>Продать мусор ({junkValue.toLocaleString("ru-RU")}💰)</span>
      </motion.button>
    </AnimatePresence>
  );
}
