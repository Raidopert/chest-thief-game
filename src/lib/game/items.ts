// Генератор 1000 предметов, распределённых по 7 редкостям.
// Имена формируются процедурно из префиксов + базы + суффиксов.
// Каждый предмет имеет слот экипировки (или null) и характеристики.

import {
  RARITIES,
  SET_BY_ITEM_KIND,
  type EquipSlotId,
  type ItemStats,
  type LootItem,
  type RarityId,
  RARITY_STAT_MULT,
} from "./config";

const PREFIXES = [
  "Древний", "Проклятый", "Благословенный", "Огненный", "Ледяной",
  "Громовой", "Теневой", "Звёздный", "Кровавый", "Лунный",
  "Солнечный", "Драконий", "Эльфийский", "Гномий", "Орочий",
  "Демонический", "Ангельский", "Безымянный", "Забытый", "Утраченный",
  "Королевский", "Нищенский", "Воровской", "Разбойничий", "Чёрный",
  "Белый", "Алый", "Изумрудный", "Багровый", "Пепельный",
  "Шипастый", "Парящий", "Тлеющий", "Морозный", "Жаркий",
];

const SUFFIXES = [
  "Хаоса", "Пустоты", "Света", "Тьмы", "Огня",
  "Льда", "Молний", "Тени", "Звёзд", "Крови",
  "Луны", "Солнца", "Дракона", "Эльфов", "Гномов",
  "Орков", "Демона", "Ангела", "Вечности", "Забвения",
  "Бездны", "Скорби", "Надежды", "Отчаяния", "Жадности",
  "Вора", "Короля", "Нищего", "Странника", "Палача",
];

// Базы предметов с указанием слота экипировки и характера стат
// slot: null = нельзя надеть
// kind: "weapon" | "shield" | "armor_head" | "armor_body" | "armor_waist" | "armor_feet" | "amulet" | "artifact" | "consumable"
// + новые: "earring" | "ring" | "bracelet" | "cloak"
interface BaseItem {
  name: string;
  emoji: string;
  kind: string;
}

const ITEM_BASES: BaseItem[] = [
  // Оружие (leftHand/rightHand) — 7 видов
  { name: "меч",     emoji: "⚔",  kind: "weapon" },
  { name: "кинжал",  emoji: "🔪", kind: "weapon" },
  { name: "посох",   emoji: "🪄", kind: "weapon" },
  { name: "молот",   emoji: "🔨", kind: "weapon" },
  { name: "копьё",   emoji: "🔱", kind: "weapon" },
  { name: "секира",  emoji: "🪓", kind: "weapon" },
  { name: "булава",  emoji: "🏏", kind: "weapon" },
  // Щиты
  { name: "щит",     emoji: "🛡", kind: "shield" },
  { name: "баклер",  emoji: "🪞", kind: "shield" },
  { name: "павеза",  emoji: "🛡", kind: "shield" },
  // Шлемы — 4 вида
  { name: "шлем",       emoji: "⛑", kind: "armor_head" },
  { name: "корона",     emoji: "👑", kind: "armor_head" },
  { name: "диадема",    emoji: "✨", kind: "armor_head" },
  { name: "барбют",     emoji: "⛑", kind: "armor_head" },
  // Нагрудники — 4 вида
  { name: "нагрудник",  emoji: "🛡", kind: "armor_body" },
  { name: "кираса",     emoji: "🦺", kind: "armor_body" },
  { name: "латы",       emoji: "🦺", kind: "armor_body" },
  { name: "бригандина", emoji: "🧥", kind: "armor_body" },
  // Плащи (НОВОЕ) — 5 видов, slots: cloak
  { name: "плащ",         emoji: "🧥", kind: "cloak" },
  { name: "мантия",       emoji: "🧥", kind: "cloak" },
  { name: "накидка",      emoji: "🎭", kind: "cloak" },
  { name: "саван",        emoji: "👻", kind: "cloak" },
  { name: "ошейник-плащ", emoji: "🧣", kind: "cloak" },
  // Пояс — 3 вида
  { name: "пояс",       emoji: "🟫", kind: "armor_waist" },
  { name: "кушак",      emoji: "🟫", kind: "armor_waist" },
  { name: "ремень",     emoji: "🟫", kind: "armor_waist" },
  // Сапоги — 4 вида
  { name: "сапоги",     emoji: "🥾", kind: "armor_feet" },
  { name: "поножи",     emoji: "🦵", kind: "armor_feet" },
  { name: "сабо",       emoji: "👟", kind: "armor_feet" },
  { name: "ботинки",    emoji: "👢", kind: "armor_feet" },
  // Амулеты/ожерелья — 4 вида
  { name: "амулет",     emoji: "📿", kind: "amulet" },
  { name: "ожерелье",   emoji: "📿", kind: "amulet" },
  { name: "подвеска",   emoji: "🔱", kind: "amulet" },
  { name: "горжет",     emoji: "💍", kind: "amulet" },
  // Серьги (НОВОЕ) — 6 видов, slots: earringL/earringR
  { name: "серьга",         emoji: "💎", kind: "earring" },
  { name: "кафф",           emoji: "👂", kind: "earring" },
  { name: "кольцо-серьга",  emoji: "💍", kind: "earring" },
  { name: "жемчужная серьга", emoji: "🫧", kind: "earring" },
  { name: "рубиновая серьга", emoji: "🔴", kind: "earring" },
  { name: "сапфировая серьга", emoji: "🔵", kind: "earring" },
  // Кольца (НОВОЕ) — 6 видов, slots: ringL/ringR
  { name: "кольцо",         emoji: "💍", kind: "ring" },
  { name: "перстень",       emoji: "💍", kind: "ring" },
  { name: "печатка",        emoji: "🏅", kind: "ring" },
  { name: "обруч",          emoji: "⚪", kind: "ring" },
  { name: "сигнет",         emoji: "🏅", kind: "ring" },
  { name: "кольцо-проклятие", emoji: "🌀", kind: "ring" },
  // Браслеты (НОВОЕ) — 5 видов, slots: braceletL/braceletR
  { name: "браслет",       emoji: "📿", kind: "bracelet" },
  { name: "наручни",       emoji: "🦾", kind: "bracelet" },
  { name: "наручь",        emoji: "🦾", kind: "bracelet" },
  { name: "запястье",      emoji: "⭕", kind: "bracelet" },
  { name: "оберег",        emoji: "🧿", kind: "bracelet" },
  // Артефакты — разное (6 видов)
  { name: "перчатки",   emoji: "🧤", kind: "artifact" },
  { name: "наплечники", emoji: "🎽", kind: "artifact" },
  { name: "скипетр",    emoji: "🪄", kind: "artifact" },
  { name: "орб",        emoji: "🔮", kind: "artifact" },
  { name: "талисман",   emoji: "🧿", kind: "artifact" },
  { name: "реликварий", emoji: "🏺", kind: "artifact" },
  // Расходники (не надеваются)
  { name: "зелье здоровья", emoji: "🧪", kind: "consumable" },
  { name: "зелье маны",     emoji: "💧", kind: "consumable" },
  { name: "зелье силы",     emoji: "💪", kind: "consumable" },
  { name: "зелье удачи",    emoji: "🍀", kind: "consumable" },
  { name: "зелье скорости", emoji: "💨", kind: "consumable" },
  { name: "эликсир жизни",  emoji: "🍷", kind: "consumable" },
  // Материалы (не надеваются)
  { name: "кристалл",   emoji: "💎", kind: "material" },
  { name: "руна",       emoji: "🪬", kind: "material" },
  { name: "свиток",     emoji: "📜", kind: "material" },
  { name: "фрагмент",   emoji: "🧩", kind: "material" },
  { name: "эссенция",   emoji: "🔆", kind: "material" },
  { name: "слиток",     emoji: "🪙", kind: "material" },
  // Драгоценные камни (артефакты — можно надеть)
  { name: "жемчужина", emoji: "🫧", kind: "artifact" },
  { name: "рубин",     emoji: "🔴", kind: "artifact" },
  { name: "сапфир",    emoji: "🔵", kind: "artifact" },
  { name: "изумруд",   emoji: "🟢", kind: "artifact" },
  { name: "алмаз",     emoji: "💎", kind: "artifact" },
  { name: "топаз",     emoji: "🟡", kind: "artifact" },
  { name: "аметист",   emoji: "🟣", kind: "artifact" },
];

// Простой детерминированный ГПСЧ для повторяемых предметов
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function randInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

// Определяет слот экипировки по типу базы
function slotForKind(kind: string): EquipSlotId | null {
  switch (kind) {
    case "weapon":
    case "shield":
      // конкретная рука выбирается игроком при надевании — храним как any-hand
      return "leftHand"; // заглушка — real slot определяется при надевании
    case "armor_head":   return "head";
    case "armor_body":   return "body";
    case "armor_waist":  return "waist";
    case "armor_feet":   return "feet";
    case "amulet":       return "amulet";
    case "cloak":        return "cloak";        // НОВОЕ
    case "earring":      return "earringL";     // НОВОЕ — заглушка, реальный slot выбирается
    case "ring":         return "ringL";        // НОВОЕ
    case "bracelet":     return "braceletL";    // НОВОЕ
    case "artifact":     return "artifact1";    // заглушка
    default:             return null; // consumable, material
  }
}

// Категория предмета для фильтрации в UI надевания
export type ItemCategory =
  | "weapon"
  | "shield"
  | "armor_head"
  | "armor_body"
  | "armor_waist"
  | "armor_feet"
  | "amulet"
  | "cloak"           // НОВОЕ
  | "earring"         // НОВОЕ
  | "ring"            // НОВОЕ
  | "bracelet"        // НОВОЕ
  | "artifact"
  | "consumable"
  | "material";

// Характеристики по типу базы и редкости
function statsForKind(kind: string, mult: number): ItemStats {
  const isJunk = kind === "consumable" || kind === "material";
  const atk = isJunk ? 0 : Math.max(1, Math.round(randIntStats(kind, mult, "atk")));
  const def = Math.max(0, Math.round(randIntStats(kind, mult, "def")));
  const spd = Math.max(0, Math.round(randIntStats(kind, mult, "spd")));
  const luk = Math.max(0, Math.round(randIntStats(kind, mult, "luk")));
  const stats: ItemStats = { attack: atk, defense: def, speed: spd, luck: luk };
  // Магические параметры по типу:
  if (kind === "weapon") {
    if (Math.random() < 0.4) stats.magPower = Math.max(1, Math.round(mult * (1 + Math.random())));
  } else if (kind === "amulet") {
    stats.magPower = Math.max(1, Math.round(mult * 0.8));
  } else if (kind === "artifact") {
    if (Math.random() < 0.5) stats.magDefense = Math.max(1, Math.round(mult * 0.6));
  } else if (kind === "armor_body" || kind === "armor_waist") {
    stats.maxHp = Math.max(5, Math.round(mult * 10 * (1 + Math.random())));
  } else if (kind === "cloak") {
    // Плащ: luck + magDefense (мощная магическая защита)
    stats.magDefense = Math.max(1, Math.round(mult * 1.0));
    if (Math.random() < 0.3) stats.magPower = Math.max(1, Math.round(mult * 0.6));
  } else if (kind === "earring") {
    // Серьги: luck + magPower (магический аксессуар)
    stats.magPower = Math.max(1, Math.round(mult * 0.7));
    if (Math.random() < 0.4) stats.magDefense = Math.max(1, Math.round(mult * 0.5));
  } else if (kind === "ring") {
    // Кольца: versatile — luck + attack или magPower
    if (Math.random() < 0.5) {
      stats.attack = Math.max(1, Math.round(randIntStats("ring", mult, "atk")));
    } else {
      stats.magPower = Math.max(1, Math.round(mult * 0.8));
    }
    if (Math.random() < 0.3) stats.maxHp = Math.max(5, Math.round(mult * 5));
  } else if (kind === "bracelet") {
    // Браслеты: speed + defense + magDefense
    stats.magDefense = Math.max(1, Math.round(mult * 0.7));
    if (Math.random() < 0.5) stats.maxHp = Math.max(5, Math.round(mult * 8));
  }
  return stats;
}

// детерминированный ролл стат по типу
function randIntStats(kind: string, mult: number, stat: "atk" | "def" | "spd" | "luk"): number {
  const base: Record<string, { atk: number; def: number; spd: number; luk: number }> = {
    weapon:        { atk: 3, def: 0, spd: 0, luk: 0 },
    shield:        { atk: 0, def: 3, spd: 0, luk: 0 },
    armor_head:    { atk: 0, def: 2, spd: 0, luk: 1 },
    armor_body:    { atk: 0, def: 4, spd: 0, luk: 0 },
    armor_waist:   { atk: 1, def: 1, spd: 1, luk: 1 },
    armor_feet:    { atk: 0, def: 1, spd: 3, luk: 0 },
    amulet:        { atk: 0, def: 0, spd: 0, luk: 4 },
    artifact:      { atk: 1, def: 1, spd: 1, luk: 2 },
    // НОВЫЕ типы:
    cloak:         { atk: 0, def: 1, spd: 1, luk: 3 },    // плащ — удача/скорость
    earring:       { atk: 0, def: 0, spd: 1, luk: 4 },    // серьга — удача
    ring:          { atk: 2, def: 0, spd: 1, luk: 2 },    // кольцо — атака/удача
    bracelet:      { atk: 0, def: 2, spd: 3, luk: 1 },    // браслет — защита/скорость
    consumable:    { atk: 0, def: 0, spd: 0, luk: 0 },
    material:      { atk: 0, def: 0, spd: 0, luk: 0 },
  };
  const b = base[kind] ?? base.artifact;
  const variance = 0.8 + Math.random() * 0.5;
  return Math.floor(b[stat] * mult * variance);
}

function buildItems(): LootItem[] {
  const items: LootItem[] = [];
  const seen = new Set<string>();
  const rng = mulberry32(1337);

  for (const rarity of RARITIES) {
    const mult = RARITY_STAT_MULT[rarity.id];
    let created = 0;
    let attempts = 0;
    const target = rarity.itemCount;
    while (created < target && attempts < target * 50) {
      attempts++;
      const base = pick(ITEM_BASES, rng);
      const prefix = pick(PREFIXES, rng);
      const suffix = pick(SUFFIXES, rng);
      const tpl = Math.floor(rng() * 4);
      let name: string;
      if (tpl === 0) name = `${prefix} ${base.name}`;
      else if (tpl === 1) name = `${base.name} ${suffix.toLowerCase()}`;
      else if (tpl === 2) name = `${prefix} ${base.name} ${suffix.toLowerCase()}`;
      else name = `${base.name} «${suffix}»`;

      if (seen.has(name)) continue;
      seen.add(name);

      const value = randInt(rng, rarity.valueMin, rarity.valueMax);
      const slot = slotForKind(base.kind);
      const stats = statsForKind(base.kind, mult);
      // сет по типу базы (null для consumable/material)
      const set = slot === null ? null : (SET_BY_ITEM_KIND[base.kind] ?? null);

      items.push({
        id: `${rarity.id}-${created}`,
        name,
        rarity: rarity.id,
        emoji: base.emoji,
        baseValue: value,
        slot,
        stats,
        set,
      });
      created++;
    }
    let filler = 0;
    while (created < target) {
      const base = pick(ITEM_BASES, rng);
      const prefix = pick(PREFIXES, rng);
      const name = `${prefix} ${base.name} #${filler + 1}`;
      if (seen.has(name)) { filler++; continue; }
      seen.add(name);
      const value = randInt(rng, rarity.valueMin, rarity.valueMax);
      const slot = slotForKind(base.kind);
      const stats = statsForKind(base.kind, mult);
      const set = slot === null ? null : (SET_BY_ITEM_KIND[base.kind] ?? null);
      items.push({
        id: `${rarity.id}-${created}`,
        name,
        rarity: rarity.id,
        emoji: base.emoji,
        baseValue: value,
        slot,
        stats,
        set,
      });
      created++;
      filler++;
    }
  }

  return items;
}

export const ALL_ITEMS: LootItem[] = buildItems();

export const ITEMS_BY_RARITY: Record<RarityId, LootItem[]> = RARITIES.reduce(
  (acc, r) => {
    acc[r.id] = ALL_ITEMS.filter((i) => i.rarity === r.id);
    return acc;
  },
  {} as Record<RarityId, LootItem[]>,
);

export const TOTAL_ITEMS = ALL_ITEMS.length;

// Маппинг эмодзи на SVG иконку
const EMOJI_TO_ICON: Record<string, string> = {
  '⚔': 'sword', '🔪': 'dagger', '🏹': 'bow', '🪄': 'staff',
  '🔨': 'hammer', '🔱': 'spear', '🪓': 'axe',
  '🛡': 'shield', '⛑': 'helmet', '👑': 'crown',
  '🦺': 'armor', '🥾': 'boots', '🟫': 'belt',
  '📿': 'amulet', '💍': 'ring', '🔮': 'crystal',
  '🧪': 'potion', '💧': 'potion', '💪': 'potion',
  '🍀': 'potion', '💨': 'potion', '🍷': 'potion',
  '💎': 'crystal', '🪬': 'scroll', '📜': 'scroll',
  '🧩': 'crystal', '🔆': 'crystal', '🪙': 'crystal',
  '🧿': 'amulet', '✨': 'crystal',
};

export function getIconId(emoji: string): string | null {
  return EMOJI_TO_ICON[emoji] ?? null;
}



// Категория для надевания (используется в UI)
export function itemCategory(itemId: string): ItemCategory {
  const it = ALL_ITEMS.find((i) => i.id === itemId);
  if (!it) return "consumable";
  if (it.slot === null) {
    if (it.emoji === "🧪" || it.emoji === "💧" || it.emoji === "💪" ||
        it.emoji === "🍀" || it.emoji === "💨" || it.emoji === "🍷") return "consumable";
    return "material";
  }
  // оружие даёт attack > 0 без defense; щит — defense > 0 без attack
  if (it.slot === "leftHand" || it.slot === "rightHand") {
    return it.stats.attack > it.stats.defense ? "weapon" : "shield";
  }
  if (it.slot === "head") return "armor_head";
  if (it.slot === "body") return "armor_body";
  if (it.slot === "waist") return "armor_waist";
  if (it.slot === "feet") return "armor_feet";
  if (it.slot === "amulet") return "amulet";
  if (it.slot === "cloak") return "cloak";                       // НОВОЕ
  if (it.slot === "earringL" || it.slot === "earringR") return "earring";      // НОВОЕ
  if (it.slot === "ringL" || it.slot === "ringR") return "ring";              // НОВОЕ
  if (it.slot === "braceletL" || it.slot === "braceletR") return "bracelet"; // НОВОЕ
  return "artifact";
}
