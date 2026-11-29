"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useGameStore } from "@/lib/game/store";
import { EQUIP_SLOTS, RARITIES, RARITY_BY_ID, type EquipSlotId, type InventoryStack, type ItemStats, type RarityId } from "@/lib/game/config";
import { itemCategory } from "@/lib/game/items";
import ItemCard from "./ItemCard";
import { ItemIcon } from "./ItemIcon";

const RARITY_ORDER: RarityId[] = ["divine","mythic","legendary","epic","rare","uncommon","common"];

// "Сила" предмета — для сортировки и подсветки лучших
function itemPower(stats: ItemStats): number {
  return stats.attack * 1.0
    + stats.defense * 0.8
    + stats.speed * 0.6
    + stats.luck * 0.5
    + ((stats as any).magPower ?? 0) * 1.0
    + ((stats as any).magDefense ?? 0) * 0.8
    + ((stats as any).maxHp ?? 0) * 0.05;
}

export default function LootInventory() {
  const inventory = useGameStore((s) => s.inventory);
  const sellStack = useGameStore((s) => s.sellStack);
  const sellAllByRarity = useGameStore((s) => s.sellAllByRarity);
  const sellJunk = useGameStore((s) => s.sellJunk);
  const equipBestItems = useGameStore((s) => s.equipBestItems);
  const equipItem = useGameStore((s) => s.equipItem);
  const isSlotCompatible = useGameStore((s) => s.isSlotCompatible);
  const [filter, setFilter] = useState<RarityId | "all">("all");
  const [selected, setSelected] = useState<typeof inventory[0] | null>(null);
  const [draggedStack, setDraggedStack] = useState<InventoryStack | null>(null);
  const [hovered, setHovered] = useState<InventoryStack | null>(null);

  const grouped = useMemo(() => {
    const map = new Map<RarityId, typeof inventory>();
    for (const r of RARITY_ORDER) map.set(r, []);
    for (const stack of inventory) {
      const list = map.get(stack.rarity) ?? [];
      list.push(stack);
      map.set(stack.rarity, list);
    }
    for (const [, stacks] of map.entries()) {
      stacks.sort((a, b) => {
        if (a.slot && !b.slot) return -1;
        if (!a.slot && b.slot) return 1;
        return itemPower(b.stats) - itemPower(a.stats);
      });
    }
    return map;
  }, [inventory]);

  const totalValue = useMemo(() => inventory.reduce((s, st) => s + st.baseValue * st.count, 0), [inventory]);
  const totalCount = useMemo(() => inventory.reduce((s, st) => s + st.count, 0), [inventory]);
  const filteredGrouped = filter === "all" ? grouped : new Map([[filter, grouped.get(filter) ?? []]]);

  // Сколько "мусора" (common/uncommon/rare/epic) — для кнопки продажи
  const junkRarities: RarityId[] = ["common", "uncommon", "rare", "epic"];
  const junkStacks = inventory.filter((s) => junkRarities.includes(s.rarity));
  const junkCount = junkStacks.reduce((s, st) => s + st.count, 0);
  const junkValue = junkStacks.reduce((s, st) => s + st.baseValue * st.count, 0);

  return (
    <div className="flex flex-col h-full rounded-2xl gothic-ornate-panel overflow-hidden">
      {/* Шапка */}
      <div className="p-3 border-b border-zinc-700/40 flex items-center justify-between flex-wrap gap-2">
        <div>
          <div className="text-xs uppercase tracking-widest text-zinc-400 font-mono gothic-font">Кладовая</div>
          <div className="text-zinc-200 font-bold text-sm">
            {totalCount} шт · {totalValue.toLocaleString("ru-RU")} 💰
          </div>
        </div>
        <div className="flex gap-2">
          {/* Кнопка "Надеть лучшее" — премиум стиль */}
          {totalCount > 0 && (
            <button
              onClick={() => equipBestItems()}
              className="btn-blood-gold px-3 py-2 rounded-lg text-xs font-bold"
              title="Автоматически надеть лучшие предметы по параметрам на героя"
            >
              ✨ Надеть лучшее
            </button>
          )}
          {/* Кнопка "Продать мусор" — премиум стиль */}
          {junkCount > 0 && (
            <button
              onClick={() => sellJunk()}
              className="btn-cursed-silver px-3 py-2 rounded-lg text-xs font-bold"
              title="Продать весь мусор (common/uncommon/rare/epic) — НЕ легендарные+. Экипировка героя не трогается."
            >
              💰 Продать мусор ({junkValue.toLocaleString("ru-RU")}💰)
            </button>
          )}
        </div>
      </div>

      {/* Пустое состояние */}
      {inventory.length === 0 && (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <motion.div
            className="text-5xl mb-3 opacity-40"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            📦
          </motion.div>
          <div className="text-sm text-zinc-400 gothic-font mb-1">Кладовая пуста</div>
          <div className="text-xs text-zinc-600 mb-4">Открой сундук, чтобы наполнить её лутом</div>
          <div className="text-[10px] text-purple-400/50 font-mono">→ Перейди на вкладку «Добыча»</div>
        </div>
      )}

      {/* Фильтр */}
      {inventory.length > 0 && (
        <div className="px-2 py-2 border-b border-zinc-700/40 flex flex-wrap gap-1">
          <button onClick={() => setFilter("all")} className={`text-xs px-2 py-1 rounded font-mono ${filter === "all" ? "bg-zinc-200 text-black" : "text-zinc-400 hover:bg-purple-950/30"}`}>все</button>
          {RARITIES.map((r) => {
            const count = grouped.get(r.id)?.reduce((s, st) => s + st.count, 0) ?? 0;
            return (
              <button key={r.id} onClick={() => setFilter(r.id)} disabled={count === 0} className="text-xs px-2 py-1 rounded font-mono disabled:opacity-30" style={{ color: r.color, background: filter === r.id ? r.color + "33" : "transparent", border: `1px solid ${r.color}55` }}>
                {r.emoji} {count}
              </button>
            );
          })}
        </div>
      )}

      {/* === СЕТКА-СУМКА с ячейками как в Diablo === */}
      {inventory.length > 0 && (
        <div className="flex-1 overflow-y-auto p-2 space-y-2" style={{ maxHeight: "calc(100vh - 360px)" }}>
          {RARITY_ORDER.map((rarityId) => {
            const stacks = filteredGrouped.get(rarityId) ?? [];
            if (stacks.length === 0) return null;
            const r = RARITY_BY_ID[rarityId];
            const sumValue = stacks.reduce((s, st) => s + st.baseValue * st.count, 0);
            return (
              <div key={rarityId} className="rounded-lg p-2" style={{ background: r.color + "11", border: `1px solid ${r.color}33` }}>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <span style={{ color: r.color }}>{r.emoji}</span>
                    <span className="text-xs font-bold gothic-font" style={{ color: r.color }}>{r.name}</span>
                    <span className="text-[11px] text-zinc-500 font-mono">({stacks.length})</span>
                  </div>
                  <button onClick={() => sellAllByRarity(rarityId)} className="text-xs px-2 py-0.5 rounded font-mono text-emerald-200 hover:bg-emerald-900/40 border border-emerald-700/30">
                    продать · {sumValue.toLocaleString("ru-RU")}💰
                  </button>
                </div>
                {/* Сетка ячеек 6 колонок — миниатюры предметов */}
                <div className="grid grid-cols-6 gap-1">
                  <AnimatePresence>
                    {stacks.map((st) => {
                      const cat = itemCategory(st.itemId);
                      const isEquippable = st.slot !== null;
                      const isDragging = draggedStack?.uid === st.uid;
                      const isHovered = hovered?.uid === st.uid;
                      return (
                        <motion.div
                          key={st.uid}
                          layout
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: isDragging ? 0.4 : 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          draggable={isEquippable}
                          onDragStart={(e) => {
                            setDraggedStack(st);
                            // @ts-expect-error dataTransfer is on event
                            if (e.dataTransfer) {
                              // @ts-expect-error setData
                              e.dataTransfer.setData("text/plain", st.uid);
                              // @ts-expect-error effectAllowed
                              e.dataTransfer.effectAllowed = "move";
                            }
                          }}
                          onDragEnd={() => setDraggedStack(null)}
                          onMouseEnter={() => setHovered(st)}
                          onMouseLeave={() => setHovered((h) => h?.uid === st.uid ? null : h)}
                          onClick={() => setSelected(st)}
                          className={`relative rounded-md aspect-square flex items-center justify-center cursor-${isEquippable ? "grab" : "pointer"} transition-all hover:scale-105 ${isDragging ? "scale-95" : ""}`}
                          style={{
                            background: r.color + "22",
                            border: `1.5px solid ${r.color}${isHovered ? "" : "55"}`,
                            boxShadow: isHovered ? `0 0 8px ${r.color}aa` : `inset 0 0 8px ${r.color}22`,
                          }}
                          title={`${st.name} · ${r.name}\n${formatStatsTooltip(st.stats)}\n${isEquippable ? "📋 Перетащи на героя чтобы надеть" : "Расходник"}`}
                        >
                          {/* AI-сгенерированная иконка в готическом стиле */}
                          <ItemIcon
                            emoji={st.emoji}
                            rarity={st.rarity}
                            category={cat}
                            size={36}
                          />
                          {/* Счётчик в стеке */}
                          {st.count > 1 && (
                            <span
                              className="absolute bottom-0 right-0.5 text-[9px] font-mono font-bold text-zinc-100 px-0.5 rounded bg-black/70 leading-none"
                              style={{ textShadow: "0 1px 2px rgba(0,0,0,1)" }}
                            >
                              {st.count}
                            </span>
                          )}
                          {/* Индикатор категории (для equippable) */}
                          {isEquippable && (
                            <span
                              className="absolute top-0 left-0.5 text-[8px] leading-none opacity-70"
                              style={{ color: r.color }}
                            >
                              {cat === "weapon" ? "⚔" : cat === "shield" ? "🛡" : cat === "artifact" ? "💍" : "•"}
                            </span>
                          )}
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* === Tooltip при наведении === */}
      <AnimatePresence>
        {hovered && !selected && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="fixed bottom-2 left-1/2 -translate-x-1/2 z-40 pointer-events-none w-[min(420px,90vw)]"
          >
            <ItemTooltip stack={hovered} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Карточка предмета */}
      <AnimatePresence>
        {selected && <ItemCard stack={selected} onClose={() => setSelected(null)} />}
      </AnimatePresence>

      {/* Подсказка по DnD */}
      {inventory.length > 0 && (
        <div className="text-[10px] text-zinc-500 text-center py-1 font-mono border-t border-zinc-700/40">
          💡 Перетащи предмет на слот героя — наденет. Клик — детали.
        </div>
      )}
    </div>
  );
}

// === Tooltip с параметрами предмета ===
function ItemTooltip({ stack }: { stack: InventoryStack }) {
  const r = RARITY_BY_ID[stack.rarity];
  const cat = itemCategory(stack.itemId);
  return (
    <div
      className="rounded-lg p-2.5 border-2 backdrop-blur-md shadow-2xl"
      style={{
        background: "rgba(8,6,10,0.95)",
        borderColor: r.color,
        boxShadow: `0 0 16px ${r.glow}`,
      }}
    >
      <div className="flex items-start gap-2 mb-1.5">
        <ItemIcon emoji={stack.emoji} rarity={stack.rarity} size={32} />
        <div className="flex-1 min-w-0">
          <div className="text-xs font-bold gothic-font text-zinc-100 truncate">{stack.name}</div>
          <div className="text-[10px] font-mono" style={{ color: r.color }}>
            {r.emoji} {r.name} · {cat} · ×{stack.count}
          </div>
        </div>
        <div className="text-right text-[10px] font-mono text-amber-300">
          {(stack.baseValue * stack.count).toLocaleString("ru-RU")}💰
        </div>
      </div>
      {stack.slot && (
        <div className="text-[10px] font-mono space-y-0.5 pt-1 border-t border-zinc-700/50">
          <StatRow label="⚔ Атака" value={stack.stats.attack} color="#ef4444" />
          <StatRow label="🛡 Защита" value={stack.stats.defense} color="#3b82f6" />
          <StatRow label="💨 Скорость" value={stack.stats.speed} color="#22c55e" />
          <StatRow label="🍀 Удача" value={stack.stats.luck} color="#fbbf24" />
          <StatRow label="✨ Маг.сила" value={(stack.stats as any).magPower ?? 0} color="#a855f7" />
          <StatRow label="🛡 Маг.защита" value={(stack.stats as any).magDefense ?? 0} color="#06b6d4" />
          <StatRow label="❤ HP" value={(stack.stats as any).maxHp ?? 0} color="#dc2626" />
        </div>
      )}
      {stack.set && (
        <div className="text-[10px] text-purple-300 font-mono mt-1.5 pt-1 border-t border-zinc-700/50">
          Сет: {stack.set}
        </div>
      )}
    </div>
  );
}

function StatRow({ label, value, color }: { label: string; value: number; color: string }) {
  if (value === 0) return null;
  return (
    <div className="flex items-center justify-between">
      <span className="text-zinc-400">{label}</span>
      <span style={{ color }} className="font-bold">+{value}</span>
    </div>
  );
}

function formatStatsTooltip(stats: ItemStats): string {
  const parts: string[] = [];
  if (stats.attack > 0) parts.push(`⚔${stats.attack}`);
  if (stats.defense > 0) parts.push(`🛡${stats.defense}`);
  if (stats.speed > 0) parts.push(`💨${stats.speed}`);
  if (stats.luck > 0) parts.push(`🍀${stats.luck}`);
  if ((stats as any).magPower) parts.push(`✨${(stats as any).magPower}`);
  if ((stats as any).magDefense) parts.push(`🛡М${(stats as any).magDefense}`);
  if ((stats as any).maxHp) parts.push(`❤${(stats as any).maxHp}`);
  return parts.join(" ") || "нет статов";
}
