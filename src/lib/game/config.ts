// Конфигурация игры: редкости, ключи, сундуки, бустеры

export type RarityId =
  | "common"
  | "uncommon"
  | "rare"
  | "epic"
  | "legendary"
  | "mythic"
  | "divine";

export interface Rarity {
  id: RarityId;
  name: string;        // русское название
  color: string;       // hex цвет
  glow: string;        // цвет свечения (rgba)
  weight: number;      // базовый вес выпадения (из 1000)
  itemCount: number;   // сколько предметов в этой редкости (в сумме 1000)
  valueMin: number;    // минимальная цена продажи
  valueMax: number;    // максимальная цена продажи
  emoji: string;       // иконка редкости
}

// 7 редкостей, веса подобраны так, чтобы сумма = 1000
// РЕЖЕ редкие вещи: legendary/mythic/divine — значительно реже
export const RARITIES: Rarity[] = [
  {
    id: "common",
    name: "Обычный",
    color: "#9ca3af",
    glow: "rgba(156,163,175,0.55)",
    weight: 600,           // было 500 → 60% (чаще обычные)
    itemCount: 500,
    valueMin: 1,
    valueMax: 8,
    emoji: "▢",
  },
  {
    id: "uncommon",
    name: "Необычный",
    color: "#22c55e",
    glow: "rgba(34,197,94,0.55)",
    weight: 270,           // было 250 → 27%
    itemCount: 250,
    valueMin: 8,
    valueMax: 35,
    emoji: "◆",
  },
  {
    id: "rare",
    name: "Редкий",
    color: "#3b82f6",
    glow: "rgba(59,130,246,0.6)",
    weight: 100,           // было 150 → 10% (реже)
    itemCount: 150,
    valueMin: 35,
    valueMax: 140,
    emoji: "✦",
  },
  {
    id: "epic",
    name: "Эпический",
    color: "#a855f7",
    glow: "rgba(168,85,247,0.65)",
    weight: 25,            // было 70 → 2.5% (значительно реже)
    itemCount: 70,
    valueMin: 140,
    valueMax: 600,
    emoji: "❖",
  },
  {
    id: "legendary",
    name: "Легендарный",
    color: "#f59e0b",
    glow: "rgba(245,158,11,0.7)",
    weight: 4,             // было 22 → 0.4% (редкий!)
    itemCount: 22,
    valueMin: 600,
    valueMax: 2500,
    emoji: "★",
  },
  {
    id: "mythic",
    name: "Мифический",
    color: "#ef4444",
    glow: "rgba(239,68,68,0.75)",
    weight: 0.8,           // было 6 → 0.08% (очень редкий!)
    itemCount: 6,
    valueMin: 2500,
    valueMax: 12000,
    emoji: "✺",
  },
  {
    id: "divine",
    name: "Божественный",
    color: "#fbbf24",
    glow: "rgba(251,191,36,0.9)",
    weight: 0.2,           // было 2 → 0.02% (легендарно редкий!)
    itemCount: 2,
    valueMin: 12000,
    valueMax: 60000,
    emoji: "☀",
  },
];

export const RARITY_BY_ID: Record<RarityId, Rarity> = RARITIES.reduce(
  (acc, r) => {
    acc[r.id] = r;
    return acc;
  },
  {} as Record<RarityId, Rarity>,
);

export type KeyRarity =
  | "rusty"
  | "iron"
  | "bronze"
  | "silver"
  | "golden";

export interface KeyType {
  id: KeyRarity;
  name: string;
  color: string;
  emoji: string;
  // Базовый множитель качества лута (от 0 до 1, где 1 = макс)
  qualityBoost: number;
  // Базовый шанс выпадения из кликера (из 10000)
  dropChance: number;
  // Время удержания на сундуке (мс)
  holdTimeMs: number;
  // Цена покупки в магазине (0 = нельзя купить)
  shopPrice?: number;
}

// 5 редкостей ключей. Сумма dropChance = 10000 (100% для случая когда вообще упал ключ)
// РЕЖЕ редкие ключи: silver/golden выпадают значительно реже — их надо заслужить.
export const KEY_TYPES: KeyType[] = [
  {
    id: "rusty",
    name: "Ржавый ключ",
    color: "#9ca3af",
    emoji: "🗝",
    qualityBoost: 0.0,
    dropChance: 6500,        // было 5000 → 65% (чаще)
    holdTimeMs: 400,
  },
  {
    id: "iron",
    name: "Железный ключ",
    color: "#94a3b8",
    emoji: "🔑",
    qualityBoost: 0.12,
    dropChance: 2500,        // было 2800 → 25%
    holdTimeMs: 700,
  },
  {
    id: "bronze",
    name: "Бронзовый ключ",
    color: "#d97706",
    emoji: "🪙",
    qualityBoost: 0.28,
    dropChance: 800,         // было 1400 → 8% (реже)
    holdTimeMs: 1000,
  },
  {
    id: "silver",
    name: "Серебряный ключ",
    color: "#e5e7eb",
    emoji: "🔮",
    qualityBoost: 0.5,
    dropChance: 180,         // было 600 → 1.8% (значительно реже)
    holdTimeMs: 1200,
    shopPrice: 1500,
  },
  {
    id: "golden",
    name: "Золотой ключ",
    color: "#fbbf24",
    emoji: "🌟",
    qualityBoost: 0.78,
    dropChance: 20,          // было 200 → 0.2% (очень редко!)
    holdTimeMs: 1400,
    shopPrice: 12000,
  },
];

export const KEY_BY_ID: Record<KeyRarity, KeyType> = KEY_TYPES.reduce(
  (acc, k) => {
    acc[k.id] = k;
    return acc;
  },
  {} as Record<KeyRarity, KeyType>,
);

// Шанс, что один клик по кликеру вообще уронит ключ (остальное — просто "сила клика")
export const KEY_DROP_RATE_PER_CLICK = 0.12; // 12% за клик (было 18% — реже)

export type ChestVisualKind =
  | "wooden"
  | "iron"
  | "mossy"
  | "steel"
  | "silver"
  | "golden"
  | "crimson"
  | "shadow"
  | "azure"
  | "celestial";

export interface ChestVisual {
  id: ChestVisualKind;
  name: string;
  color: string;       // основной цвет (для свечения/рамки)
  accent: string;      // акцент
  sizeRange: [number, number]; // px
  baseEmoji: string;
  image: string;       // PNG-картинка сундука
  filter: string;      // CSS-фильтр для вариации цвета
}

// Внешний вид сундука. НЕ коррелирует напрямую со скрытым качеством (игрок не знает)
// Готическая тема: 10 видов в стиле Dark Fantasy (Diablo/Bloodborne)
// 3 PNG-картинки + CSS-фильтры дают 10 разных-looking сундуков
export const CHEST_VISUALS: ChestVisual[] = [
  { id: "wooden",    name: "Гнилой",         color: "#3d2817", accent: "#7a5a3a", sizeRange: [70, 100], baseEmoji: "⚰", image: "bg/chest-rotten.png",    filter: "saturate(0.6) brightness(0.7)" },
  { id: "iron",      name: "Окованный",      color: "#27272a", accent: "#71717a", sizeRange: [80, 110], baseEmoji: "⛓", image: "bg/chest-heavy.png",     filter: "none" },
  { id: "mossy",     name: "Чумной",         color: "#365314", accent: "#84cc16", sizeRange: [70, 105], baseEmoji: "☣", image: "bg/chest-rotten.png",    filter: "hue-rotate(60deg) saturate(1.8) brightness(0.8)" },
  { id: "steel",     name: "Могильный",      color: "#3f3f46", accent: "#a1a1aa", sizeRange: [85, 115], baseEmoji: "🪦", image: "bg/chest-heavy.png",     filter: "brightness(1.2) saturate(0.3)" },
  { id: "silver",    name: "Инквизиторский", color: "#4b5563", accent: "#e5e7eb", sizeRange: [90, 120], baseEmoji: "✝", image: "bg/chest-heavy.png",     filter: "brightness(1.4) saturate(0.1) contrast(1.1)" },
  { id: "golden",    name: "Реликварий",     color: "#854d0e", accent: "#fbbf24", sizeRange: [95, 125], baseEmoji: "⛪", image: "bg/chest-reliquary.png", filter: "none" },
  { id: "crimson",   name: "Кровавый",       color: "#7f1d1d", accent: "#dc2626", sizeRange: [85, 115], baseEmoji: "🩸", image: "bg/chest-blood.png",     filter: "none" },
  { id: "shadow",    name: "Проклятый",      color: "#18181b", accent: "#7c3aed", sizeRange: [80, 120], baseEmoji: "👁", image: "bg/chest-demonic.png",   filter: "brightness(0.5) hue-rotate(30deg)" },
  { id: "azure",     name: "Ледяной",        color: "#0c4a6e", accent: "#38bdf8", sizeRange: [90, 120], baseEmoji: "❄", image: "bg/chest-frozen.png",    filter: "none" },
  { id: "celestial", name: "Адский",         color: "#450a0a", accent: "#f97316", sizeRange: [100, 130], baseEmoji: "🔥", image: "bg/chest-demonic.png",   filter: "hue-rotate(-10deg) brightness(1.1) saturate(1.5)" },
];

// Скрытое качество сундука (1-7) — игрок не видит, влияет на редкость лута
export const CHEST_HIDDEN_TIERS = 7;

export interface SpawnedChest {
  id: string;
  visual: ChestVisualKind;
  size: number;
  x: number;           // позиция в % от 0..100
  y: number;           // позиция в % от 0..100
  hiddenTier: number;  // 1..7 (скрытое качество)
  spawnAt: number;     // ts появления
  fadeMs: number;      // длительность появления из прозрачности
  lifeMs: number;      // полное время жизни после проявления
  opened: boolean;
  openingBy?: KeyRarity;
  openProgress: number; // 0..1 прогресс удержания
  isGolden?: boolean;   // золотой сундук (ивент)
}

export interface LootItem {
  id: string;          // уникальный id предмета из списка 1000
  name: string;
  rarity: RarityId;
  emoji: string;
  baseValue: number;
  // Категория для надевания: null = нельзя надеть (зелья, материалы, драгоценности)
  slot: EquipSlotId | null;
  stats: ItemStats;
  // Сет экипировки (для bonus 2/4/6)
  set: string | null;
}

// Стэк в инвентаре
export interface InventoryStack {
  uid: string;         // уникальный id стэка
  itemId: string;
  name: string;
  rarity: RarityId;
  emoji: string;
  baseValue: number;
  count: number;
  slot: EquipSlotId | null;
  stats: ItemStats;
  set: string | null;
}

// Надетый предмет (один экземпляр, не стэк) — для equipped
export interface EquippedItemData {
  uid: string;
  itemId: string;
  name: string;
  rarity: RarityId;
  emoji: string;
  baseValue: number;
  stats: ItemStats;
  slot: EquipSlotId | null;
  set: string | null;
}

export interface LuckBoost {
  multiplier: number;  // множитель к качеству (0..1)
  untilTs: number;     // до какого timestamp действует
}

export interface ShopBooster {
  id: string;
  name: string;
  description: string;
  price: number;
  multiplier: number;
  durationMs: number;
  emoji: string;
}

export const SHOP_BOOSTERS: ShopBooster[] = [
  {
    id: "luck_minor",
    name: "Лёгкая удача",
    description: "+15% к шансу хорошего лута на 3 минуты",
    price: 300,
    multiplier: 0.15,
    durationMs: 3 * 60 * 1000,
    emoji: "🍀",
  },
  {
    id: "luck_medium",
    name: "Зелье удачи",
    description: "+30% к шансу хорошего лута на 5 минут",
    price: 900,
    multiplier: 0.3,
    durationMs: 5 * 60 * 1000,
    emoji: "⚗",
  },
  {
    id: "luck_major",
    name: "Благословение вора",
    description: "+55% к шансу хорошего лута на 10 минут",
    price: 3000,
    multiplier: 0.55,
    durationMs: 10 * 60 * 1000,
    emoji: "🙏",
  },
  {
    id: "luck_mega",
    name: "Длань судьбы",
    description: "+90% к шансу хорошего лута на 20 минут",
    price: 12000,
    multiplier: 0.9,
    durationMs: 20 * 60 * 1000,
    emoji: "👑",
  },
];

// Частота спавна сундуков (мс между попытками)
export const SPAWN_INTERVAL_MS = 1400;
// Максимальное количество сундуков на экране
export const MAX_CHESTS_ON_SCREEN = 7;
// Длительность появления из прозрачности
export const CHEST_FADE_MS_MIN = 1800;
export const CHEST_FADE_MS_MAX = 3400;
// Время жизни после полного проявления
export const CHEST_LIFE_MS_MIN = 14000;
export const CHEST_LIFE_MS_MAX = 22000;

// ============================================================================
// ЭКИПИРОВКА ГЕРОЯ
// ============================================================================

export type EquipSlotId =
  | "head"        // шлем
  | "amulet"      // ожерелье
  | "body"        // нагрудник
  | "cloak"       // плащ (НОВОЕ)
  | "leftHand"    // левая рука (оружие или щит) — душит воришку
  | "rightHand"   // правая рука (оружие или щит) — авто-боец
  | "waist"       // пояс
  | "feet"        // сапоги
  | "earringL"    // серьга левая (НОВОЕ)
  | "earringR"    // серьга правая (НОВОЕ)
  | "ringL"       // кольцо левое (НОВОЕ)
  | "ringR"       // кольцо правое (НОВОЕ)
  | "braceletL"   // браслет левый (НОВОЕ)
  | "braceletR"   // браслет правый (НОВОЕ)
  | "artifact1"
  | "artifact2"
  | "artifact3"
  | "artifact4"
  | "artifact5"
  | "artifact6";

export interface EquipSlot {
  id: EquipSlotId;
  name: string;
  // координаты ячейки на силуэте (в % от 0..100, центр ячейки)
  x: number;
  y: number;
  // размер ячейки (px в относительной системе 0..1 от ширины силуэта)
  w: number;  // доля от ширины
  h: number;
  // категория предметов которые можно вставить
  category: "weapon" | "shield" | "armor" | "amulet" | "artifact" | "earring" | "ring" | "bracelet" | "cloak" | "any";
  // Статичные слоты — НЕ плавающие, фиксированное положение на силуэте
  fixed?: boolean;
}

// 21 ячейка экипировки: 8 основных на силуэте + 2 серьги + 2 кольца + 2 браслета + 1 плащ + 6 артефактов
// Все слоты СТАТИЧНЫЕ — fixed положение, никаких motion.div animate на самих слотах
export const EQUIP_SLOTS: EquipSlot[] = [
  // Основные — на силуэте героя
  { id: "head",      name: "Голова",      x: 50, y: 12, w: 0.18, h: 0.10, category: "armor", fixed: true },
  { id: "amulet",    name: "Ожерелье",    x: 50, y: 26, w: 0.14, h: 0.08, category: "amulet", fixed: true },
  { id: "body",      name: "Нагрудник",   x: 50, y: 38, w: 0.22, h: 0.16, category: "armor", fixed: true },
  { id: "cloak",     name: "Плащ",        x: 78, y: 32, w: 0.14, h: 0.18, category: "cloak", fixed: true },
  { id: "leftHand",  name: "Левая рука",  x: 22, y: 42, w: 0.16, h: 0.12, category: "any", fixed: true },
  { id: "rightHand", name: "Правая рука", x: 88, y: 42, w: 0.16, h: 0.12, category: "any", fixed: true },
  { id: "waist",     name: "Пояс",        x: 50, y: 54, w: 0.20, h: 0.06, category: "armor", fixed: true },
  { id: "feet",      name: "Сапоги",      x: 50, y: 82, w: 0.22, h: 0.10, category: "armor", fixed: true },
  // Серьги — по бокам головы
  { id: "earringL",  name: "Серьга Л",    x: 38, y: 14, w: 0.08, h: 0.06, category: "earring", fixed: true },
  { id: "earringR",  name: "Серьга П",    x: 62, y: 14, w: 0.08, h: 0.06, category: "earring", fixed: true },
  // Кольца — на руках
  { id: "ringL",     name: "Кольцо Л",    x: 18, y: 50, w: 0.06, h: 0.05, category: "ring", fixed: true },
  { id: "ringR",     name: "Кольцо П",    x: 82, y: 50, w: 0.06, h: 0.05, category: "ring", fixed: true },
  // Браслеты — на запястьях
  { id: "braceletL", name: "Браслет Л",   x: 18, y: 56, w: 0.08, h: 0.05, category: "bracelet", fixed: true },
  { id: "braceletR", name: "Браслет П",   x: 82, y: 56, w: 0.08, h: 0.05, category: "bracelet", fixed: true },
  // Артефакты: 6 штук внизу (было 10 — сократили для места)
  { id: "artifact1", name: "Артефакт 1",  x: 15, y: 95, w: 0.13, h: 0.07, category: "artifact", fixed: true },
  { id: "artifact2", name: "Артефакт 2",  x: 32, y: 95, w: 0.13, h: 0.07, category: "artifact", fixed: true },
  { id: "artifact3", name: "Артефакт 3",  x: 50, y: 95, w: 0.13, h: 0.07, category: "artifact", fixed: true },
  { id: "artifact4", name: "Артефакт 4",  x: 68, y: 95, w: 0.13, h: 0.07, category: "artifact", fixed: true },
  { id: "artifact5", name: "Артефакт 5",  x: 85, y: 95, w: 0.13, h: 0.07, category: "artifact", fixed: true },
  { id: "artifact6", name: "Артефакт 6",  x: 50, y: 104, w: 0.13, h: 0.07, category: "artifact", fixed: true },
];

export const ARTIFACT_SLOTS: EquipSlotId[] = [
  "artifact1", "artifact2", "artifact3", "artifact4", "artifact5", "artifact6",
];

// Группы слотов — для проверки совместимости (оружие в любую руку, кольцо в любой ring-слот)
export const SLOT_GROUPS: Record<string, EquipSlotId[]> = {
  hands: ["leftHand", "rightHand"],
  earrings: ["earringL", "earringR"],
  rings: ["ringL", "ringR"],
  bracelets: ["braceletL", "braceletR"],
  artifacts: ARTIFACT_SLOTS,
};

// Базовые статы героя (без экипировки)
export const HERO_BASE = {
  attack: 5,      // урон авто-боя мечом
  defense: 0,     // физическая защита
  speed: 0,       // ускоряет интервал атаки
  luck: 0,        // добавка к luck boost
  magPower: 3,    // магическая сила — множитель урона заклинаний
  magDefense: 0,  // защита от магического урона врага
  maxHp: 100,     // максимум HP героя
};

export interface HeroStats {
  attack: number;
  defense: number;
  speed: number;
  luck: number;
  magPower: number;
  magDefense: number;
  maxHp: number;
}

// ============================================================================
// АВТО-БОЙ (правая рука героя)
// ============================================================================

export interface EnemyType {
  id: string;
  name: string;
  emoji: string;
  hp: number;
  xpReward: number;
  moneyReward: [number, number]; // [min, max]
  keyDropChance: number;         // шанс что с врага выпадет ржавый ключ
  color: string;
  // Магические параметры (новое):
  magDefense: number;            // сопротивление магии 0..0.9 (доля урона, поглощаемой)
  magDamage: number;             // магический урон по герою при атаке (0 = только физический)
  weakness?: MagicSchoolId;      // уязвимость к конкретной школе магии (×1.5 урон)
}

// 4 типа врагов — готическая тема Dark Fantasy, появляются поочерёдно
// Каждый враг имеет magDefense (сопротивление магии) и magDamage (ответный урон)
export const ENEMY_TYPES: EnemyType[] = [
  {
    id: "plague",
    name: "Чумной мертвец",
    emoji: "🧟",
    hp: 18,
    xpReward: 3,
    moneyReward: [1, 4],
    keyDropChance: 0.02,
    color: "#84cc16",
    magDefense: 0.1,
    magDamage: 2,
    weakness: "fire",   // труха легко горит
  },
  {
    id: "skeleton",
    name: "Скелет-воин",
    emoji: "💀",
    hp: 26,
    xpReward: 5,
    moneyReward: [2, 6],
    keyDropChance: 0.03,
    color: "#e5e7eb",
    magDefense: 0.2,
    magDamage: 3,
    weakness: "light",  // святой свет разрущает нежить
  },
  {
    id: "gargoyle",
    name: "Горгулья",
    emoji: "👹",
    hp: 42,
    xpReward: 9,
    moneyReward: [4, 12],
    keyDropChance: 0.04,
    color: "#71717a",
    magDefense: 0.35,
    magDamage: 6,
    weakness: "lightning",  // камень трескается от молний
  },
  {
    id: "demon",
    name: "Демон",
    emoji: "👿",
    hp: 60,
    xpReward: 14,
    moneyReward: [8, 20],
    keyDropChance: 0.06,
    color: "#dc2626",
    magDefense: 0.5,
    magDamage: 12,
    weakness: "light",   // святая магия против демонов
  },
];

export interface BattleEnemy {
  id: string;
  typeId: string;
  hp: number;
  maxHp: number;
  spawnAt: number;
  isElite?: boolean;
  isBoss?: boolean;
  isFloorBoss?: boolean;     // НОВОЕ — финальный босс этажа (15× HP, 3 фазы)
  // Активные status effects, наложенные магией:
  burnUntil?: number;       // горит (DoT огонь) — timestamp окончания
  burnDamage?: number;      // урон огнём за тик
  freezeUntil?: number;     // заморожен (медленные атаки) — ts окончания
  shockUntil?: number;      // удар током (шанс доп. урона) — ts окончания
  bleedUntil?: number;      // кровотечение (DoT кровь) — ts окончания
  bleedDamage?: number;
  // Защита от конкретной школы (临时но после попадания):
  tempMagDefBonus?: number; // временный бонус к защите от магии
}

export interface BattleState {
  currentEnemy: BattleEnemy | null;
  heroLevel: number;
  heroXp: number;
  heroXpNext: number;
  enemiesKilled: number;
  lastAttackAt: number;
  lastReward: { xp: number; money: number; key: boolean; enemyName: string } | null;
  // HP героя (новое):
  heroHp: number;           // текущее HP
  heroMaxHp: number;        // максимальное HP (пересчитывается при надевании/снятии брони)
  // Мана для заклинаний (новое):
  mana: number;
  maxMana: number;
  // Cooldowns заклинаний — timestamp когда можно кастовать снова
  spellCooldowns: Record<string, number>;
  // Последний ручной клик по врагу (для combo кликов)
  lastManualHitAt: number;
  manualHitCombo: number;
  // Активное заклинание (последнее применённое, для UI подсветки)
  lastCastSpell: string | null;
  lastCastAt: number;
  // Количество ручных ударов по врагу (статистика)
  manualHits: number;
  // Timestamp последнего тика регенерации
  lastRegenAt: number;
}

// Базовый интервал атаки (мс) — уменьшается с уровнем и скоростью
export const ATTACK_INTERVAL_BASE_MS = 1100;
export const ATTACK_INTERVAL_MIN_MS = 280;
// XP для следующего уровня: 100 * level^1.4
export function xpForLevel(level: number): number {
  return Math.floor(80 * Math.pow(level, 1.4));
}

// Боссы появляются каждые N убийств
export const BOSS_INTERVAL = 25;
// Шанс элитного врага
export const ELITE_CHANCE = 0.07;
// Множители для элиты/босса
export const ELITE_HP_MULT = 2;
export const ELITE_REWARD_MULT = 2;
export const BOSS_HP_MULT = 5;
export const BOSS_REWARD_MULT = 5;
export const BOSS_KEY_DROP_CHANCE = 0.5; // босс часто даёт ключ

// ============================================================================
// ФИНАЛЬНЫЕ БОССЫ ЭТАЖЕЙ — каждые 50 убийств (DUNGEON_KILLS_PER_FLOOR)
// ============================================================================
// Финальный босс этажа сильнее обычного — HP ×15, награды ×10
// Имеет 3 фазы боя (100-66% / 66-33% / 33-0%) — каждая фаза усиливает атаки
export const FLOOR_BOSS_INTERVAL = 50;           // каждые 50 убийств
export const FLOOR_BOSS_HP_MULT = 15;
export const FLOOR_BOSS_REWARD_MULT = 10;
export const FLOOR_BOSS_KEY_CHANCE = 1.0;        // гарантированный ключ
// Названия финальных боссов по этажам
export const FLOOR_BOSSES: string[] = [
  "Хранитель Склепа",       // этаж 1
  "Костяной Лорд",          // этаж 2
  "Чумной Patriarch",       // этаж 3
  "Капитан Инквизиции",     // этаж 4
  "Владыка Катакомб",       // этаж 5
  "Демон-Предвестник",      // этаж 6
  "Проклятый Саркофаг",     // этаж 7
  "Сердце Бездны",          // этаж 8
  "Трон Крови",             // этаж 9
  "Лорд Забвения",          // этаж 10 — финальный
];

// Фазы боя — когда HP босса опускается ниже порога, его атаки усиливаются
export interface BossPhase {
  hpThreshold: number;      // % HP ниже которого фаза активна
  attackMult: number;       // множитель урона по герою
  speedMult: number;        // множитель скорости атак
  color: string;            // цвет ауры
  name: string;
}
export const BOSS_PHASES: BossPhase[] = [
  { hpThreshold: 100, attackMult: 1.0, speedMult: 1.0, color: "#71717a", name: "Спокойствие" },
  { hpThreshold: 66,  attackMult: 1.5, speedMult: 1.2, color: "#fbbf24", name: "Ярость" },
  { hpThreshold: 33,  attackMult: 2.5, speedMult: 1.5, color: "#dc2626", name: "Кровавая Месть" },
];

// ============================================================================
// ПРЕСТИЖ-ПЕРКИ — перманентные апгрейды за души
// ============================================================================
export interface PrestigePerk {
  id: string;
  name: string;
  description: string;
  emoji: string;
  cost: number;              // стоимость в душах
  effect: string;            // описание эффекта для UI
  // ID эффекта для применения в логике
  effectId: "xp_mult" | "floor_key" | "start_golden" | "crit_mult" | "magic_mult" | "drop_mult";
  effectValue?: number;
}
export const PRESTIGE_PERKS: PrestigePerk[] = [
  {
    id: "xp_boost_1",
    name: "Жажда Знаний I",
    description: "+10% к XP за убийство врагов",
    emoji: "📜",
    cost: 5,
    effect: "+10% XP",
    effectId: "xp_mult",
    effectValue: 0.10,
  },
  {
    id: "xp_boost_2",
    name: "Жажда Знаний II",
    description: "+25% к XP за убийство врагов",
    emoji: "📜",
    cost: 15,
    effect: "+25% XP",
    effectId: "xp_mult",
    effectValue: 0.25,
  },
  {
    id: "floor_key",
    name: "Ключевик",
    description: "При переходе на новый этаж получаешь +1 случайный ключ",
    emoji: "🗝",
    cost: 10,
    effect: "+1 ключ за этаж",
    effectId: "floor_key",
  },
  {
    id: "start_golden",
    name: "Золотой Старт",
    description: "После престижа начинаешь с 1 золотым ключом",
    emoji: "🌟",
    cost: 25,
    effect: "Старт с golden ключом",
    effectId: "start_golden",
  },
  {
    id: "crit_boost",
    name: "Око Крови",
    description: "×2 шанс критического клика",
    emoji: "💥",
    cost: 30,
    effect: "×2 крит шанс",
    effectId: "crit_mult",
    effectValue: 2,
  },
  {
    id: "magic_boost",
    name: "Архимаг",
    description: "+50% к магической силе героя",
    emoji: "✨",
    cost: 35,
    effect: "+50% magPower",
    effectId: "magic_mult",
    effectValue: 0.5,
  },
  {
    id: "drop_boost",
    name: "Жадность",
    description: "+20% к шансу выпадения ключа с кликера",
    emoji: "💰",
    cost: 20,
    effect: "+20% ключей с кликера",
    effectId: "drop_mult",
    effectValue: 0.20,
  },
];

// ============================================================================
// КОЛЕСО ФОРТУНЫ — мини-игра (1 бесплатный спин/день + платные)
// ============================================================================
export interface WheelSegment {
  id: string;
  label: string;
  emoji: string;
  color: string;
  weight: number;            // шанс выпадения (сумма = 100)
  // Тип награды
  reward: {
    type: "money" | "key" | "item" | "xp" | "nothing";
    amount?: number;
    keyRarity?: KeyRarity;
    itemRarity?: RarityId;
  };
}
export const WHEEL_SEGMENTS: WheelSegment[] = [
  { id: "w1", label: "100💰",      emoji: "💰", color: "#fbbf24", weight: 25, reward: { type: "money", amount: 100 } },
  { id: "w2", label: "Железный",   emoji: "🔑", color: "#94a3b8", weight: 20, reward: { type: "key", keyRarity: "iron" } },
  { id: "w3", label: "500💰",      emoji: "💰", color: "#d97706", weight: 15, reward: { type: "money", amount: 500 } },
  { id: "w4", label: "Пусто",      emoji: "🚫", color: "#27272a", weight: 15, reward: { type: "nothing" } },
  { id: "w5", label: "Бронзовый",  emoji: "🪙", color: "#a16207", weight: 12, reward: { type: "key", keyRarity: "bronze" } },
  { id: "w6", label: "2000💰",     emoji: "💰", color: "#facc15", weight: 7,  reward: { type: "money", amount: 2000 } },
  { id: "w7", label: "Epic лут",   emoji: "❖", color: "#a855f7", weight: 4,  reward: { type: "item", itemRarity: "epic" } },
  { id: "w8", label: "Серебряный", emoji: "🔮", color: "#e5e7eb", weight: 1.5, reward: { type: "key", keyRarity: "silver" } },
  { id: "w9", label: "Legend лут", emoji: "★", color: "#f59e0b", weight: 0.5, reward: { type: "item", itemRarity: "legendary" } },
];
export const WHEEL_FREE_SPIN_PER_DAY = 1;
export const WHEEL_PAID_SPIN_COST = 500;        // монет за 1 спин

// ============================================================================
// CLICK STREAM SYSTEM — combo за быстрые клики
// ============================================================================
export const CLICK_STREAM_WINDOW_MS = 5000;     // 5 секунд на серию
export const CLICK_STREAM_THRESHOLD = 30;       // 30 кликов за 5 сек = Bloodlust
export const CLICK_STREAM_BLOODLUST_MS = 10000; // длительность Bloodlust
export const CLICK_STREAM_KEY_MULT = 3;         // ×3 ключи во время Bloodlust

// CHARGED CLICK — удержание для мощного удара
export const CHARGED_CLICK_MS = 1500;           // 1.5 сек зарядки
export const CHARGED_CLICK_MULT = 5;            // ×5 урон/награда

// ============================================================================
// ХАРАКТЕРИСТИКИ ПРЕДМЕТОВ
// ============================================================================

export interface ItemStats {
  attack: number;
  defense: number;
  speed: number;
  luck: number;
  magPower?: number;     // магическая сила (опционально — у посохов/амулетов)
  magDefense?: number;   // защита от магии (опционально — у колец/плащей)
  maxHp?: number;        // бонус к HP (опционально — у нагрудников/поясов)
}

// Базовый множитель стат по редкости
export const RARITY_STAT_MULT: Record<RarityId, number> = {
  common: 1,
  uncommon: 2.4,
  rare: 5.5,
  epic: 12,
  legendary: 28,
  mythic: 65,
  divine: 150,
};

// ============================================================================
// СЕТЫ ЭКИПИРОВКИ
// ============================================================================
export interface EquipSet {
  id: string;
  name: string;
  color: string;
  // бонусы за 2/4/6 предметов одного сета
  bonus2: { stat: keyof ItemStats; mult: number };
  bonus4: { stat: keyof ItemStats; mult: number };
  bonus6?: { stat: keyof ItemStats; mult: number };
}

export const EQUIP_SETS: EquipSet[] = [
  // === ОБЫЧНЫЕ СЕТЫ (базовые, 8 шт) ===
  {
    id: "dragon",
    name: "Драконий",
    color: "#dc2626",
    bonus2: { stat: "attack", mult: 0.15 },
    bonus4: { stat: "attack", mult: 0.35 },
    bonus6: { stat: "attack", mult: 0.7 },
  },
  {
    id: "shadow",
    name: "Теневой",
    color: "#7c3aed",
    bonus2: { stat: "luck", mult: 0.2 },
    bonus4: { stat: "luck", mult: 0.5 },
    bonus6: { stat: "luck", mult: 1.0 },
  },
  {
    id: "light",
    name: "Ангельский",
    color: "#fbbf24",
    bonus2: { stat: "defense", mult: 0.2 },
    bonus4: { stat: "defense", mult: 0.5 },
    bonus6: { stat: "defense", mult: 1.0 },
  },
  {
    id: "plague",
    name: "Чумной",
    color: "#84cc16",
    bonus2: { stat: "speed", mult: 0.2 },
    bonus4: { stat: "speed", mult: 0.5 },
    bonus6: { stat: "speed", mult: 1.0 },
  },
  {
    id: "iron",
    name: "Железный",
    color: "#a1a1aa",
    bonus2: { stat: "defense", mult: 0.15 },
    bonus4: { stat: "defense", mult: 0.35 },
  },
  {
    id: "rogue",
    name: "Воровской",
    color: "#f97316",
    bonus2: { stat: "luck", mult: 0.15 },
    bonus4: { stat: "luck", mult: 0.35 },
  },
  {
    id: "mage",
    name: "Магический",
    color: "#3b82f6",
    bonus2: { stat: "attack", mult: 0.12 },
    bonus4: { stat: "luck", mult: 0.3 },
  },
  {
    id: "royal",
    name: "Королевский",
    color: "#a855f7",
    bonus2: { stat: "attack", mult: 0.1 },
    bonus4: { stat: "defense", mult: 0.25 },
  },
  // === НОВЫЕ РЕДКИЕ СЕТЫ — с магическими параметрами ===
  {
    id: "vampire",
    name: "Вампирский",
    color: "#991b1b",
    bonus2: { stat: "attack", mult: 0.2 },
    bonus4: { stat: "luck", mult: 0.4 },
    bonus6: { stat: "attack", mult: 0.6 },
  },
  {
    id: "frost",
    name: "Морозный",
    color: "#38bdf8",
    bonus2: { stat: "defense", mult: 0.25 },
    bonus4: { stat: "speed", mult: 0.4 },
    bonus6: { stat: "defense", mult: 0.8 },
  },
  {
    id: "storm",
    name: "Грозовой",
    color: "#facc15",
    bonus2: { stat: "speed", mult: 0.25 },
    bonus4: { stat: "attack", mult: 0.4 },
    bonus6: { stat: "speed", mult: 0.8 },
  },
  // === НОВЫЕ ЭПИЧНЫЕ СЕТЫ — мощные гибридные бонусы ===
  {
    id: "inferno",
    name: "Инфернальный",
    color: "#f97316",
    bonus2: { stat: "attack", mult: 0.3 },
    bonus4: { stat: "attack", mult: 0.6 },
    bonus6: { stat: "attack", mult: 1.2 },
  },
  {
    id: "divine",
    name: "Божественный",
    color: "#fde047",
    bonus2: { stat: "defense", mult: 0.3 },
    bonus4: { stat: "luck", mult: 0.6 },
    bonus6: { stat: "defense", mult: 1.2 },
  },
  {
    id: "abyss",
    name: "Бездна",
    color: "#1e1b4b",
    bonus2: { stat: "luck", mult: 0.3 },
    bonus4: { stat: "attack", mult: 0.5 },
    bonus6: { stat: "luck", mult: 1.2 },
  },
  {
    id: "ethereal",
    name: "Эфирный",
    color: "#c084fc",
    bonus2: { stat: "speed", mult: 0.3 },
    bonus4: { stat: "luck", mult: 0.5 },
    bonus6: { stat: "speed", mult: 1.0 },
  },
  // === НОВЫЕ СЕТЫ для новых типов предметов ===
  {
    id: "silverterra",
    name: "Серебряная Земля",
    color: "#cbd5e1",
    bonus2: { stat: "defense", mult: 0.18 },
    bonus4: { stat: "defense", mult: 0.4 },
  },
  {
    id: "bloodmoon",
    name: "Кровавая Луна",
    color: "#b91c1c",
    bonus2: { stat: "attack", mult: 0.18 },
    bonus4: { stat: "luck", mult: 0.4 },
  },
];

export const SET_BY_ID: Record<string, EquipSet> = EQUIP_SETS.reduce(
  (acc, s) => { acc[s.id] = s; return acc; },
  {} as Record<string, EquipSet>,
);

// Присваиваем слотам базовые сеты (по типу предмета)
export const SET_BY_ITEM_KIND: Record<string, string> = {
  weapon:        "dragon",
  shield:        "iron",
  armor_head:    "royal",
  armor_body:    "light",
  armor_waist:   "rogue",
  armor_feet:    "plague",
  amulet:        "mage",
  artifact:      "shadow",       // артефакты по умолчанию
  // Новые типы — новые сеты:
  earring:       "silverterra",  // серьги — Серебряная Земля (DEF бонусы)
  ring:          "bloodmoon",    // кольца — Кровавая Луна (ATK/LUCK)
  bracelet:      "storm",        // браслеты — Грозовой (SPD/ATK)
  cloak:         "vampire",      // плащи — Вампирский (ATK/LUCK)
};

// ============================================================================
// НАВЫКИ ГЕРОЯ
// ============================================================================
export interface HeroSkill {
  id: string;
  name: string;
  description: string;
  unlockLevel: number;
  // множитель эффекта при активации
  effectMult: number;
  // шанс активации (0..1)
  triggerChance: number;
  color: string;
  emoji: string;
}

export const HERO_SKILLS: HeroSkill[] = [
  {
    id: "power_strike",
    name: "Мощный удар",
    description: "+50% к урону следующего удара",
    unlockLevel: 5,
    effectMult: 1.5,
    triggerChance: 0.15,
    color: "#dc2626",
    emoji: "💥",
  },
  {
    id: "vampirism",
    name: "Вампиризм",
    description: "+50% монет при убийстве",
    unlockLevel: 10,
    effectMult: 1.5,
    triggerChance: 0.12,
    color: "#7f1d1d",
    emoji: "🩸",
  },
  {
    id: "critical",
    name: "Критический удар",
    description: "×3 урон следующего удара",
    unlockLevel: 15,
    effectMult: 3,
    triggerChance: 0.1,
    color: "#fbbf24",
    emoji: "⚡",
  },
  {
    id: "chain_lightning",
    name: "Цепная молния",
    description: "Мгновенное убийство (если HP < 30%)",
    unlockLevel: 20,
    effectMult: 999,
    triggerChance: 0.08,
    color: "#67e8f9",
    emoji: "🌩",
  },
  {
    id: "mass_attack",
    name: "Массовая атака",
    description: "×2 урон + удвоенный шанс ключа",
    unlockLevel: 25,
    effectMult: 2,
    triggerChance: 0.1,
    color: "#a855f7",
    emoji: "⚔",
  },
];

// ============================================================================
// МАГИЯ — 6 школ
// ============================================================================
// Каждая школа имеет уникальный эффект и открывается на определённом уровне героя.
// Магия кастуется вручную (клик по кнопке заклинания) — тратит ману и имеет cooldown.
// Урон = magPower * effectMult * schoolMult, с учётом magDefense врага.
// Если у врага weakness к школе — урон ×1.5.

export type MagicSchoolId = "fire" | "ice" | "lightning" | "shadow" | "light" | "blood";

export interface Spell {
  id: MagicSchoolId;
  name: string;
  emoji: string;
  color: string;
  description: string;
  unlockLevel: number;
  manaCost: number;
  cooldownMs: number;
  // Базовый множитель урона (умножается на magPower героя)
  damageMult: number;
  // Длительность status effect в мс (0 = нет эффекта)
  effectDurationMs: number;
  // Тип эффекта
  effectType: "burn" | "freeze" | "shock" | "heal" | "buff" | "bleed" | "instant";
  // Доп. параметр эффекта (DoT damage / heal amount / buff mult)
  effectValue?: number;
}

export const SPELLS: Spell[] = [
  {
    id: "fire",
    name: "Огненный шар",
    emoji: "🔥",
    color: "#f97316",
    description: "Поджигает врага: средний урон + горит 3 сек (DoT)",
    unlockLevel: 3,
    manaCost: 15,
    cooldownMs: 4000,
    damageMult: 1.2,
    effectDurationMs: 3000,
    effectType: "burn",
    effectValue: 1.5,  // DoT урон за тик (×magPower)
  },
  {
    id: "ice",
    name: "Ледяная стрела",
    emoji: "❄️",
    color: "#38bdf8",
    description: "Замораживает врага на 2 сек — атаки героя ускоряются",
    unlockLevel: 6,
    manaCost: 18,
    cooldownMs: 5000,
    damageMult: 1.0,
    effectDurationMs: 2000,
    effectType: "freeze",
  },
  {
    id: "lightning",
    name: "Цепная молния",
    emoji: "⚡",
    color: "#fbbf24",
    description: "Мгновенный высокий урон + шанс шока (×1.5 след. атака)",
    unlockLevel: 9,
    manaCost: 25,
    cooldownMs: 3000,
    damageMult: 1.8,
    effectDurationMs: 1500,
    effectType: "shock",
  },
  {
    id: "shadow",
    name: "Теневой вампиризм",
    emoji: "🌑",
    color: "#7c3aed",
    description: "Урон + лечит героя на 30% от нанесённого урона",
    unlockLevel: 12,
    manaCost: 30,
    cooldownMs: 6000,
    damageMult: 1.4,
    effectDurationMs: 0,
    effectType: "instant",
    effectValue: 0.3,  // доля урона, восстанавливающая HP
  },
  {
    id: "light",
    name: "Святой клинок",
    emoji: "☀️",
    color: "#fef3c7",
    description: "Святой урон — ×1.5 против нежити и демонов",
    unlockLevel: 15,
    manaCost: 35,
    cooldownMs: 5000,
    damageMult: 1.5,
    effectDurationMs: 0,
    effectType: "instant",
  },
  {
    id: "blood",
    name: "Кровавая жертва",
    emoji: "🩸",
    color: "#dc2626",
    description: "Жертвует 15 HP героя для колоссального урона (×3 magPower)",
    unlockLevel: 18,
    manaCost: 0,            // не тратит ману — тратит HP
    cooldownMs: 8000,
    damageMult: 3.0,
    effectDurationMs: 4000,
    effectType: "bleed",
    effectValue: 2.0,       // DoT урон
  },
];

export const SPELL_BY_ID: Record<MagicSchoolId, Spell> = SPELLS.reduce(
  (acc, s) => { acc[s.id] = s; return acc; },
  {} as Record<MagicSchoolId, Spell>,
);

// Базовая мана и регенерация
export const MANA_BASE = 50;
export const MANA_PER_LEVEL = 5;
export const MANA_REGEN_PER_SEC = 3;   // восстановление маны в секунду

// Базовый HP героя и регенерация
export const HP_REGEN_PER_SEC = 1;     // пассивная регенерация HP

// Множители урона для weakness
export const WEAKNESS_MULT = 1.5;
export const RESIST_MULT = 0.5;        // если враг имеет высокую magDefense (>0.7) — урон ×0.5

// Параметры ручного клика по врагу
export const MANUAL_HIT_COOLDOWN_MS = 200;    // минимальная задержка между кликами
export const MANUAL_HIT_COMBO_WINDOW_MS = 600; // окно для combo
export const MANUAL_HIT_COMBO_BONUS = 0.15;    // +15% урон за каждый комбо-клик (до ×3)
export const MANUAL_HIT_MAX_COMBO_MULT = 3;

// ============================================================================
// ПОДЗЕМЕЛЬЯ / ЭТАЖИ
// ============================================================================
export const DUNGEON_KILLS_PER_FLOOR = 50;
// Этажи подземелья: HP врага растёт на 12% за этаж, награды на 20%.
// Этаж 1 = 1.0×, этаж 5 = 1.12^4 ≈ 1.57× HP / 2.07× наград,
// этаж 10 = 1.12^9 ≈ 2.77× HP / 5.16× наград — мягкая экспонента,
// герой с хорошего уровня и сет-бонусами проходит.
export const DUNGEON_HP_MULT_PER_FLOOR = 1.12;
export const DUNGEON_REWARD_MULT_PER_FLOOR = 1.20;
export const DUNGEON_NAMES: string[] = [
  "Склеп Тьмы",
  "Костница",
  "Чумной Корпус",
  "Катакомбы",
  "Адит Инквизиции",
  "Логово Демона",
  "Проклятый Саркофаг",
  "Сердце Бездны",
  "Трон Крови",
  "Бездна Забвения",
];

// ============================================================================
// ДОСТИЖЕНИЯ / ДЕЙЛИКИ
// ============================================================================
export interface Achievement {
  id: string;
  name: string;
  description: string;
  goal: number;
  metric: "clicks" | "chestsOpened" | "itemsFound" | "enemiesKilled" | "heroLevel" | "bossKills" | "eliteKills" | "moneyEarned";
  reward: { money: number; keys?: { rarity: KeyRarity; count: number } };
  emoji: string;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: "click_10",      name: "Палец-Воин",        description: "10 кликов по воришке",       goal: 10,      metric: "clicks",        reward: { money: 50 }, emoji: "👆" },
  { id: "click_100",     name: "Молотильщик",       description: "100 кликов",                  goal: 100,     metric: "clicks",        reward: { money: 200, keys: { rarity: "iron", count: 1 } }, emoji: "🔨" },
  { id: "click_1000",    name: "Несчётный",          description: "1000 кликов",                 goal: 1000,    metric: "clicks",        reward: { money: 5000, keys: { rarity: "silver", count: 1 } }, emoji: "🌀" },
  { id: "chests_5",      name: "Искатель",          description: "Открой 5 сундуков",           goal: 5,       metric: "chestsOpened",  reward: { money: 100 }, emoji: "📦" },
  { id: "chests_25",     name: "Кладоискатель",     description: "Открой 25 сундуков",          goal: 25,      metric: "chestsOpened",  reward: { money: 500, keys: { rarity: "iron", count: 2 } }, emoji: "🗝" },
  { id: "chests_100",    name: "Сундук-Лорд",       description: "Открой 100 сундуков",         goal: 100,     metric: "chestsOpened",  reward: { money: 3000, keys: { rarity: "silver", count: 1 } }, emoji: "👑" },
  { id: "enemy_10",      name: "Палач",             description: "Убей 10 врагов",              goal: 10,      metric: "enemiesKilled", reward: { money: 80 }, emoji: "⚔" },
  { id: "enemy_100",     name: "Лютый",              description: "Убей 100 врагов",             goal: 100,     metric: "enemiesKilled", reward: { money: 800, keys: { rarity: "iron", count: 2 } }, emoji: "💀" },
  { id: "enemy_500",     name: "Истребитель",        description: "Убей 500 врагов",             goal: 500,     metric: "enemiesKilled", reward: { money: 5000, keys: { rarity: "silver", count: 1 } }, emoji: "☠" },
  { id: "level_5",       name: "Стажёр",            description: "Достигни уровня 5",           goal: 5,       metric: "heroLevel",     reward: { money: 200 }, emoji: "📈" },
  { id: "level_10",      name: "Ветеран",           description: "Достигни уровня 10",          goal: 10,      metric: "heroLevel",     reward: { money: 1000, keys: { rarity: "bronze", count: 1 } }, emoji: "🏆" },
  { id: "level_20",      name: "Легенда",           description: "Достигни уровня 20",          goal: 20,      metric: "heroLevel",     reward: { money: 5000, keys: { rarity: "silver", count: 1 } }, emoji: "🌟" },
  { id: "boss_1",        name: "Покоритель Боссов", description: "Убей первого босса",          goal: 1,       metric: "bossKills",     reward: { money: 500, keys: { rarity: "bronze", count: 1 } }, emoji: "👹" },
  { id: "boss_5",        name: "Убийца Громил",     description: "Убей 5 боссов",               goal: 5,       metric: "bossKills",     reward: { money: 3000, keys: { rarity: "silver", count: 1 } }, emoji: "🗡" },
  { id: "elite_5",       name: "Охотник на Элиту",  description: "Убей 5 элитных врагов",       goal: 5,       metric: "eliteKills",    reward: { money: 800, keys: { rarity: "bronze", count: 1 } }, emoji: "★" },
  { id: "money_1000",    name: "Накопитель",        description: "Заработай 1000💰",            goal: 1000,    metric: "moneyEarned",   reward: { money: 500 }, emoji: "💰" },
];

export interface DailyQuest {
  id: string;
  description: string;
  goal: number;
  metric: "clicks" | "chestsOpened" | "enemiesKilled" | "itemsFound" | "moneyEarned";
  reward: { money: number; keys?: { rarity: KeyRarity; count: number } };
  emoji: string;
}

export const DAILY_POOL: DailyQuest[] = [
  { id: "d_click_50",    description: "Кликни 50 раз по воришке",  goal: 50,    metric: "clicks",        reward: { money: 200, keys: { rarity: "iron", count: 1 } }, emoji: "👆" },
  { id: "d_click_200",   description: "Кликни 200 раз",            goal: 200,   metric: "clicks",        reward: { money: 600, keys: { rarity: "iron", count: 2 } }, emoji: "🔥" },
  { id: "d_chests_5",    description: "Открой 5 сундуков",         goal: 5,     metric: "chestsOpened",  reward: { money: 300, keys: { rarity: "iron", count: 1 } }, emoji: "📦" },
  { id: "d_chests_15",   description: "Открой 15 сундуков",        goal: 15,    metric: "chestsOpened",  reward: { money: 800, keys: { rarity: "bronze", count: 1 } }, emoji: "🗝" },
  { id: "d_enemy_20",    description: "Убей 20 врагов",            goal: 20,    metric: "enemiesKilled", reward: { money: 300, keys: { rarity: "iron", count: 1 } }, emoji: "⚔" },
  { id: "d_enemy_50",    description: "Убей 50 врагов",            goal: 50,    metric: "enemiesKilled", reward: { money: 700, keys: { rarity: "bronze", count: 1 } }, emoji: "💀" },
  { id: "d_money_500",   description: "Заработай 500💰 за день",   goal: 500,   metric: "moneyEarned",   reward: { money: 300, keys: { rarity: "iron", count: 1 } }, emoji: "💰" },
  { id: "d_items_10",    description: "Найди 10 предметов лута",  goal: 10,    metric: "itemsFound",    reward: { money: 250, keys: { rarity: "iron", count: 1 } }, emoji: "🎒" },
];

// ============================================================================
// КРАФТ / АЛТАРЬ ЖЕРТВЫ
// ============================================================================
export const CRAFT_REQUIRED = 5; // 5 одинаковых → 1 следующей редкости
export const SACRIFICE_LUCK_PER_ITEM = 0.005; // 0.5% за каждый пожертвованный предмет



// ============================================================================
// ГОТИЧЕСКАЯ UI-ПАЛИТРА (Dark Fantasy — Diablo/Bloodborne)
// ============================================================================
export const GOTHIC_UI = {
  // фоны
  bgDeep:    "#0a0a0f",   // почти чёрный с синевой
  bgStone:   "#15151c",   // тёмный камень
  bgCard:    "#1c1c25",   // карточка
  bgCardHi:  "#252531",   // подсветка карточки
  // текст
  textPri:   "#cbd5e1",   // серебристый основной
  textSec:   "#94a3b8",   // приглушённый
  textMute:  "#64748b",   // совсем тусклый
  // акценты
  blood:     "#dc2626",   // кровь (главный акцент)
  bloodDark: "#7f1d1d",
  silver:    "#cbd5e1",   // серебро
  gold:      "#d97706",   // реликвное золото
  goldLight: "#fbbf24",
  rust:      "#854d0e",   // ржавчина
  bone:      "#e7e5e4",   // кость
  // бордюры
  border:    "#3f3f46",
  borderHi:  "#71717a",
  // свечение
  glow:      "rgba(220,38,38,0.5)",
} as const;

// ============================================================================
// ПРЕСТИЖ-СИСТЕМА
// ============================================================================
// Игрок может «принести жертву» — скинуть весь прогресс (деньги, ключи, лут,
// экипировку, уровень героя, этажи) ради перманентного множителя ко всем наградам.
// Души начисляются на основе общего прогресса и НЕ сбрасываются при престиже.

export interface PrestigeConfig {
  // Сколько душ даёт каждый показатель прогресса
  soulsPerFloor: number;       // за каждый пройденный этаж подземелья
  soulsPerBoss: number;        // за каждого убитого босса
  soulsPerHeroLevel: number;  // за каждый уровень героя
  soulsPerDivine: number;      // за каждый divine предмет найденный
  // Множитель ко всем наградам = 1 + totalSouls * multPerSoul
  multPerSoul: number;
  // Минимальный прогресс для первого престижа (чтобы не престижил сразу)
  minSoulsToPrestige: number;
}

export const PRESTIGE_CONFIG: PrestigeConfig = {
  soulsPerFloor: 2,       // 10 этажей = 20 душ
  soulsPerBoss: 1,        // 5 боссов = 5 душ
  soulsPerHeroLevel: 0.5, // ур.20 = 10 душ
  soulsPerDivine: 5,      // 2 divine = 10 душ
  multPerSoul: 0.05,      // 1 душа = +5% ко всем наградам
  minSoulsToPrestige: 3,  // минимум 3 души для престижа
};

// Расчёт душ, которые игрок получит при престиже
export function calculateSoulsGained(stats: {
  enemiesKilled: number;
  bossKills: number;
  heroLevel: number;
  bestRarityFound: RarityId | null;
}): number {
  const floor = Math.floor(stats.enemiesKilled / DUNGEON_KILLS_PER_FLOOR) + 1;
  const floorsPassed = Math.max(0, floor - 1);
  const fromFloors = floorsPassed * PRESTIGE_CONFIG.soulsPerFloor;
  const fromBosses = stats.bossKills * PRESTIGE_CONFIG.soulsPerBoss;
  const fromLevel = Math.floor(stats.heroLevel * PRESTIGE_CONFIG.soulsPerHeroLevel);
  const fromDivine = stats.bestRarityFound === "divine" ? PRESTIGE_CONFIG.soulsPerDivine : 0;
  return Math.floor(fromFloors + fromBosses + fromLevel + fromDivine);
}

// Расчёт множителя престижа
export function calculatePrestigeMult(totalSouls: number): number {
  return 1 + totalSouls * PRESTIGE_CONFIG.multPerSoul;
}

// ============================================================================
// АПГРЕЙДЫ КЛИКЕРА
// ============================================================================
// 5 апгрейдов с растущими ценами — sink для денег + ощущение прогресса.
// Каждый апгрейд можно прокачать до maxLevel.
// Цена уровня N = basePrice * priceGrowth^N

export interface ClickerUpgrade {
  id: string;
  name: string;
  description: string;
  emoji: string;
  maxLevel: number;
  basePrice: number;
  priceGrowth: number; // множитель цены за каждый уровень
  color: string;
  // описание эффекта на каждом уровне (для отображения)
  effectPerLevel: string;
}

export const CLICKER_UPGRADES: ClickerUpgrade[] = [
  {
    id: "steel_string",
    name: "Стальная тетива",
    description: "+5% к шансу выпадения ключа за клик",
    emoji: "🏹",
    maxLevel: 10,
    basePrice: 200,
    priceGrowth: 1.8,
    color: "#94a3b8",
    effectPerLevel: "+5% шанс ключа",
  },
  {
    id: "blood_coins",
    name: "Кровавые монеты",
    description: "+1💰 за каждый клик по воришке",
    emoji: "🩸",
    maxLevel: 10,
    basePrice: 150,
    priceGrowth: 1.7,
    color: "#dc2626",
    effectPerLevel: "+1💰/клик",
  },
  {
    id: "auto_clicker",
    name: "Авто-кликер",
    description: "Автоматические клики каждые 2 сек",
    emoji: "🤖",
    maxLevel: 5,
    basePrice: 500,
    priceGrowth: 2.5,
    color: "#22c55e",
    effectPerLevel: "+1 клик/2сек",
  },
  {
    id: "double_key",
    name: "Двойной ключ",
    description: "Шанс выпадения 2 ключей вместо 1",
    emoji: "🗝",
    maxLevel: 5,
    basePrice: 1000,
    priceGrowth: 3,
    color: "#fbbf24",
    effectPerLevel: "+5% шанс ×2",
  },
  {
    id: "dark_force",
    name: "Тёмная сила",
    description: "+10% к шансу редкого лута из сундуков",
    emoji: "🔮",
    maxLevel: 5,
    basePrice: 2000,
    priceGrowth: 3.5,
    color: "#a855f7",
    effectPerLevel: "+10% редкость",
  },
];

export const UPGRADE_BY_ID: Record<string, ClickerUpgrade> = CLICKER_UPGRADES.reduce(
  (acc, u) => { acc[u.id] = u; return acc; },
  {} as Record<string, ClickerUpgrade>,
);

// Цена конкретного уровня апгрейда (level = следующий покупаемый)
export function upgradePrice(upgrade: ClickerUpgrade, currentLevel: number): number {
  return Math.round(upgrade.basePrice * Math.pow(upgrade.priceGrowth, currentLevel));
}

// Применение эффектов:
// steel_string: level * 0.05 к шансу ключа
// blood_coins: level монет за клик
// auto_clicker: level кликов каждые 2 сек
// double_key: level * 0.05 шанс выпадения 2 ключей
// dark_force: level * 0.1 к quality boost в rollLootRarity

// ============================================================================
// СОБЫТИЯ / ИВЕНТЫ
// ============================================================================
// Два типа периодических событий:
// 1. Золотой сундук — спавнится каждые 3-5 мин, гарантированный epic+ лут
// 2. Вторжение демонов — каждые 10 мин на 30 сек, все враги — демоны ×3 HP ×5 reward

export interface EventConfig {
  goldenChestIntervalMin: number; // минимальный интервал (мс)
  goldenChestIntervalMax: number;
  demonInvasionInterval: number;  // каждые N мс
  demonInvasionDuration: number;  // длительность (мс)
  demonHpMult: number;
  demonRewardMult: number;
}

export const EVENT_CONFIG: EventConfig = {
  goldenChestIntervalMin: 180_000,  // 3 мин
  goldenChestIntervalMax: 300_000,  // 5 мин
  demonInvasionInterval: 600_000,   // 10 мин
  demonInvasionDuration: 30_000,    // 30 сек
  demonHpMult: 3,
  demonRewardMult: 5,
};



// ============================================================================
// ЛУТ-ФИШЕЧКА: COMBO CHAIN
// ============================================================================
// Открывай сундуки подряд — каждый следующий даёт +10% к качеству лута.
// Пауза > 10 сек → комбо сбрасывается. Максимум ×3 (10 комбо).
export const COMBO_TIMEOUT_MS = 10_000;
export const COMBO_BONUS_PER = 0.10;
export const COMBO_MAX = 10;
