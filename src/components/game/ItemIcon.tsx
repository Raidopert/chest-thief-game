"use client";

import { getIconId } from "@/lib/game/items";
import { RARITY_BY_ID } from "@/lib/game/config";
import { assetUrl } from "@/lib/utils";

// Маппинг категории предмета на PNG-иконку
// Иконки сгенерированы через AI в готическом стиле dark fantasy
const CATEGORY_TO_PNG: Record<string, string> = {
  // Оружие
  sword: "sword",
  dagger: "dagger",
  staff: "staff",
  hammer: "hammer",
  spear: "spear",
  axe: "axe",
  bow: "bow",
  // Щиты
  shield: "shield",
  // Броня
  helmet: "helmet",
  crown: "crown",
  armor: "armor",
  cloak: "cloak",
  belt: "belt",
  boots: "boots",
  // Аксессуары
  amulet: "amulet",
  ring: "ring",
  // Новые типы
  earring: "earring",
  bracelet: "bracelet",
  // Артефакты и материалы
  crystal: "crystal",
  potion: "potion",
  scroll: "scroll",
  // Эмодзи → PNG-иконка
  "🪄": "staff",     // посох / скипетр
  "🔮": "orb",       // орб
  "🧿": "talisman",  // талисман
  "🏺": "relic",     // реликварий
};

// Маппинг эмодзи на PNG-иконку (для предметных эмодзи в основном)
const EMOJI_TO_PNG: Record<string, string> = {
  "⚔": "sword",
  "🔪": "dagger",
  "🏹": "bow",
  "🪄": "staff",
  "🔨": "hammer",
  "🔱": "spear",
  "🪓": "axe",
  "🏏": "mace",
  "🛡": "shield",
  "⛑": "helmet",
  "👑": "crown",
  "🦺": "armor",
  "🧥": "cloak",
  "🟫": "belt",
  "🥾": "boots",
  "🦵": "boots",
  "👟": "boots",
  "👢": "boots",
  "📿": "amulet",
  "💍": "ring",
  "💎": "crystal",
  "🧪": "potion",
  "💧": "potion",
  "💪": "potion",
  "🍀": "potion",
  "💨": "potion",
  "🍷": "potion",
  "📜": "scroll",
  "🧩": "crystal",
  "🔆": "crystal",
  "🪙": "crystal",
  "🪬": "scroll",
  "🧿": "talisman",
  "🫧": "crystal",
  "🔴": "crystal",
  "🔵": "crystal",
  "🟢": "crystal",
  "🟡": "crystal",
  "🟣": "crystal",
  "✨": "crystal",
};

// CSS-фильтр для редкости — применяет цветовой tint к base PNG
function rarityFilter(rarity: string): string {
  const filters: Record<string, string> = {
    common: "saturate(0.6) brightness(0.85)",
    uncommon: "sepia(0.3) hue-rotate(60deg) saturate(1.4) brightness(0.95)",
    rare: "hue-rotate(190deg) saturate(1.5) brightness(0.95)",
    epic: "hue-rotate(270deg) saturate(1.8) brightness(0.9)",
    legendary: "sepia(0.4) hue-rotate(-15deg) saturate(1.8) brightness(1.1)",
    mythic: "hue-rotate(-30deg) saturate(2) brightness(1.05) contrast(1.1)",
    divine: "sepia(0.3) hue-rotate(35deg) saturate(2.2) brightness(1.2) contrast(1.15)",
  };
  return filters[rarity] ?? "none";
}

export function ItemIcon({ emoji, rarity, size = 24, category }: { emoji: string; rarity: string; size?: number; category?: string }) {
  // 1) Проверяем category (weapon, shield, armor, etc.)
  let pngName: string | null = null;
  if (category && CATEGORY_TO_PNG[category]) {
    pngName = CATEGORY_TO_PNG[category];
  }
  // 2) Проверяем getIconId (старый маппинг)
  if (!pngName) {
    const iconId = getIconId(emoji);
    if (iconId && CATEGORY_TO_PNG[iconId]) {
      pngName = CATEGORY_TO_PNG[iconId];
    }
  }
  // 3) Проверяем прямое соответствие эмодзи → PNG
  if (!pngName && EMOJI_TO_PNG[emoji]) {
    pngName = EMOJI_TO_PNG[emoji];
  }

  const color = RARITY_BY_ID[rarity as keyof typeof RARITY_BY_ID]?.color ?? "#9ca3af";

  if (pngName) {
    return (
      <img
        src={assetUrl(`icons/png/${pngName}.png`)}
        alt={emoji}
        width={size}
        height={size}
        style={{
          objectFit: "contain",
          filter: `${rarityFilter(rarity)} drop-shadow(0 0 6px ${color}aa)`,
          borderRadius: "12%",
        }}
        draggable={false}
      />
    );
  }

  // Fallback — эмодзи
  return <span style={{ fontSize: size * 0.85, filter: `drop-shadow(0 0 4px ${color}88)` }}>{emoji}</span>;
}
