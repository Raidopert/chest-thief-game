// Zustand store с полной игровой логикой: кликер, сундуки, лут, магазин.

"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  ACHIEVEMENTS,
  ATTACK_INTERVAL_BASE_MS,
  ATTACK_INTERVAL_MIN_MS,
  BOSS_INTERVAL,
  BOSS_HP_MULT,
  BOSS_KEY_DROP_CHANCE,
  BOSS_REWARD_MULT,
  calculatePrestigeMult,
  calculateSoulsGained,
  CHEST_FADE_MS_MAX,
  CHEST_FADE_MS_MIN,
  CHEST_HIDDEN_TIERS,
  CHEST_LIFE_MS_MAX,
  CHEST_LIFE_MS_MIN,
  CHEST_VISUALS,
  CRAFT_REQUIRED,
  DAILY_POOL,
  DUNGEON_HP_MULT_PER_FLOOR,
  DUNGEON_KILLS_PER_FLOOR,
  DUNGEON_NAMES,
  DUNGEON_REWARD_MULT_PER_FLOOR,
  ELITE_CHANCE,
  ELITE_HP_MULT,
  ELITE_REWARD_MULT,
  ENEMY_TYPES,
  EQUIP_SETS,
  EQUIP_SLOTS,
  HERO_BASE,
  HERO_SKILLS,
  KEY_BY_ID,
  KEY_DROP_RATE_PER_CLICK,
  KEY_TYPES,
  MAX_CHESTS_ON_SCREEN,
  RARITIES,
  RARITY_BY_ID,
  PRESTIGE_CONFIG,
  SACRIFICE_LUCK_PER_ITEM,
  SET_BY_ID,
  SHOP_BOOSTERS,
  UPGRADE_BY_ID,
  CLICKER_UPGRADES,
  EVENT_CONFIG,
  COMBO_TIMEOUT_MS,
  COMBO_BONUS_PER,
  COMBO_MAX,
  SPELLS,
  SPELL_BY_ID,
  MANA_BASE,
  MANA_PER_LEVEL,
  MANA_REGEN_PER_SEC,
  HP_REGEN_PER_SEC,
  WEAKNESS_MULT,
  RESIST_MULT,
  MANUAL_HIT_COOLDOWN_MS,
  MANUAL_HIT_COMBO_WINDOW_MS,
  MANUAL_HIT_COMBO_BONUS,
  MANUAL_HIT_MAX_COMBO_MULT,
  FLOOR_BOSS_INTERVAL,
  FLOOR_BOSS_HP_MULT,
  FLOOR_BOSS_REWARD_MULT,
  FLOOR_BOSS_KEY_CHANCE,
  FLOOR_BOSSES,
  BOSS_PHASES,
  PRESTIGE_PERKS,
  WHEEL_SEGMENTS,
  WHEEL_FREE_SPIN_PER_DAY,
  WHEEL_PAID_SPIN_COST,
  CLICK_STREAM_WINDOW_MS,
  CLICK_STREAM_THRESHOLD,
  CLICK_STREAM_BLOODLUST_MS,
  CLICK_STREAM_KEY_MULT,
  CHARGED_CLICK_MS,
  CHARGED_CLICK_MULT,
  upgradePrice,
  xpForLevel,
  type Achievement,
  type BattleEnemy,
  type BattleState,
  type ChestVisualKind,
  type DailyQuest,
  type EquipSlotId,
  type InventoryStack,
  type ItemStats,
  type KeyRarity,
  type LuckBoost,
  type MagicSchoolId,
  type RarityId,
  type SpawnedChest,
  type Spell,
} from "./config";
import { ITEMS_BY_RARITY } from "./items";

interface GameStats {
  totalClicks: number;
  chestsOpened: number;
  itemsFound: number;
  moneyEarned: number;
  bestRarityFound: RarityId | null;
  enemiesKilled: number;
  heroLevel: number;
  bossKills: number;
  eliteKills: number;
}

// Надетый предмет (один экземпляр, не стэк)
export interface EquippedItem {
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

// Полные статы героя (включая магические параметры и HP)
export interface ComputedHeroStats {
  attack: number;
  defense: number;
  speed: number;
  luck: number;
  magPower: number;
  magDefense: number;
  maxHp: number;
}

type EquippedMap = Partial<Record<EquipSlotId, EquippedItem>>;

// Состояние одного дейлика (выбран сегодня + прогресс)
interface DailyState {
  date: string;             // YYYY-MM-DD
  quests: { id: string; progress: number; claimed: boolean }[];
}

// Состояние одного достижения
interface AchievementState {
  claimed: boolean;
}

interface GameState {
  hydrated: boolean;

  // ресурсы
  keys: Record<KeyRarity, number>;
  money: number;
  selectedKey: KeyRarity;

  // буст удачи
  luckBoost: LuckBoost | null;

  // сундуки на экране
  chests: SpawnedChest[];

  // инвентарь
  inventory: InventoryStack[];

  // надетая экипировка героя
  equipped: EquippedMap;

  // авто-бой правой руки
  battle: BattleState;

  // последний выпавший предмет (для показа анимации)
  lastDrop: { uid: string; itemId: string; name: string; rarity: RarityId; emoji: string; value: number; fromChest: string } | null;
  clearLastDrop: () => void;

  // последнее всплывающее уведомление (достижение/дейлик/крафт)
  lastNotice: { id: string; text: string; color: string; emoji: string } | null;
  clearLastNotice: () => void;

  // престиж
  prestige: { souls: number; count: number };
  prestigeReset: () => boolean;
  getPrestigeMult: () => number;
  getSoulsGained: () => number;

  // апгрейды кликера
  upgrades: Record<string, number>;
  buyUpgrade: (id: string) => boolean;

  // события/ивенты
  events: { nextGoldenChest: number; nextDemonInvasion: number; demonInvasionUntil: number };
  checkEvents: (now: number) => void;
  combo: { count: number; lastOpenAt: number };
  ultCooldownUntil: number;
  useUlt: () => boolean;

  // НОВЫЕ СИСТЕМЫ:
  // Престиж-перки (купленные за души)
  prestigePerks: string[];                  // ID купленных перков
  buyPrestigePerk: (perkId: string) => boolean;
  hasPrestigePerk: (perkId: string) => boolean;
  // Колесо Фортуны
  wheel: { lastFreeSpinAt: number; totalSpins: number };
  spinWheel: (free: boolean) => { segment: typeof WHEEL_SEGMENTS[number]; reward: string } | null;
  // Click Stream / Bloodlust
  clickStream: { count: number; windowStart: number; bloodlustUntil: number };
  // Charged Click (заряжаемый клик) — последний charged клик
  chargedClickUntil: number;                // ts до которого charged активен
  activateChargedClick: () => void;


  // достижения
  achievements: Record<string, AchievementState>;

  // дейлики
  dailies: DailyState;

  // статистика
  stats: GameStats;

  // действия
  clickClicker: () => { droppedKey: KeyRarity | null; clickPower: number };
  spawnChestTick: () => void;
  pruneChests: (now: number) => void;
  canOpenChest: (chestId: string) => boolean;
  startOpening: (chestId: string) => boolean;
  updateOpeningProgress: (chestId: string, progress: number) => void;
  cancelOpening: (chestId: string) => void;
  completeOpening: (chestId: string) => InventoryStack | null;
  sellStack: (uid: string) => void;
  sellAllByRarity: (rarity: RarityId) => void;
  sellAllCommon: () => void;
  buyKey: (rarity: KeyRarity) => boolean;
  buyBooster: (boosterId: string) => boolean;
  setSelectedKey: (rarity: KeyRarity) => void;
  clearLuckIfExpired: (now: number) => void;
  setHydrated: () => void;
  resetGame: () => void;

  // экипировка
  isSlotCompatible: (itemSlot: EquipSlotId | null, targetSlot: EquipSlotId) => boolean;
  equipItem: (stackUid: string, targetSlot: EquipSlotId) => boolean;
  unequipSlot: (slot: EquipSlotId) => void;
  computeHeroStats: () => ComputedHeroStats;
  computeAttackIntervalMs: () => number;
  computeActiveSets: () => { setId: string; count: number; bonus2: boolean; bonus4: boolean; bonus6: boolean }[];
  // Авто-надевание лучших предметов по параметрам (из инвентаря в подходящие слоты)
  equipBestItems: () => { equipped: number; removed: number };
  // Продать весь "мусор" — common, uncommon, rare, epic (НЕ legendary/mythic/divine)
  // ВАЖНО: продаёт только из инвентаря (сумки), не трогает надетую экипировку героя
  sellJunk: () => { sold: number; earned: number };

  // крафт и жертва
  craftItems: (itemId: string) => boolean;
  sacrificeItem: (uid: string, count: number) => boolean;

  // достижения и дейлики
  claimAchievement: (id: string) => boolean;
  claimDaily: (id: string) => boolean;
  resetDailiesIfNewDay: () => void;

  // авто-бой
  spawnEnemy: () => void;
  battleTick: (now: number) => void;
  // Ручной клик по врагу — наносит урон напрямую, в дополнение к авто-атаке мечом
  manualHitEnemy: () => { damage: number; killed: boolean; combo: number; crit: boolean };
  // Магия — каст заклинания по текущему врагу
  castSpell: (spellId: MagicSchoolId) => boolean;
  // Регенерация маны/HP — вызывается из главного game loop
  regenTick: (now: number) => void;
}

// Утилиты рандома
function randRange(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}
function randInt(min: number, max: number): number {
  return Math.floor(randRange(min, max + 1));
}
function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

let chestCounter = 0;
function newChestId(): string {
  chestCounter++;
  return `chest-${Date.now()}-${chestCounter}`;
}

function rollKeyFromClick(prestigeMult = 1): KeyRarity | null {
  // сначала проверим, упадёт ли вообще ключ (с учётом множителя престижа)
  if (Math.random() > KEY_DROP_RATE_PER_CLICK * prestigeMult) return null;
  // если упал — выбираем редкость по dropChance
  const total = KEY_TYPES.reduce((s, k) => s + k.dropChance, 0);
  let r = Math.random() * total;
  for (const k of KEY_TYPES) {
    r -= k.dropChance;
    if (r <= 0) return k.id;
  }
  return "rusty";
}

// Ролл редкости лута с учётом ключа, скрытого тира сундука, буста удачи и тёмной силы
function rollLootRarity(
  keyRarity: KeyRarity,
  hiddenTier: number,
  luckBoost: LuckBoost | null,
  darkForceLevel = 0,
): RarityId {
  const key = KEY_BY_ID[keyRarity];
  const keyQ = key.qualityBoost;
  const chestQ = ((hiddenTier - 1) / (CHEST_HIDDEN_TIERS - 1)) * 0.45; // 0..0.45
  const boostQ = (luckBoost?.multiplier ?? 0) * 0.4;
  // Тёмная сила: +10% за уровень к quality boost
  const darkQ = darkForceLevel * 0.1;
  const q = Math.min(0.95, keyQ + chestQ + boostQ + darkQ);

  const weights = RARITIES.map((r) => ({ id: r.id, w: r.weight }));
  // подавляем common, усиливаем высокие редкости пропорционально q
  weights.forEach((entry, idx) => {
    if (idx === 0) {
      entry.w *= Math.max(0.04, 1 - q * 0.9);
    } else {
      // каждая следующая редкость получает больший буст
      const shift = 1 + q * Math.pow(idx, 1.35) * 0.9;
      entry.w *= shift;
    }
  });

  const total = weights.reduce((s, e) => s + e.w, 0);
  let r = Math.random() * total;
  for (const entry of weights) {
    r -= entry.w;
    if (r <= 0) return entry.id;
  }
  return weights[0].id;
}

function pickLootItem(rarity: RarityId) {
  const pool = ITEMS_BY_RARITY[rarity];
  return pickRandom(pool);
}

function findStackFor(inventory: InventoryStack[], itemId: string): InventoryStack | null {
  return inventory.find((s) => s.itemId === itemId) ?? null;
}

const initialKeys: Record<KeyRarity, number> = {
  rusty: 3,
  iron: 0,
  bronze: 0,
  silver: 0,
  golden: 0,
};

const BEST_RARITY_ORDER: RarityId[] = [
  "common",
  "uncommon",
  "rare",
  "epic",
  "legendary",
  "mythic",
  "divine",
];

function rarityRank(r: RarityId): number {
  return BEST_RARITY_ORDER.indexOf(r);
}

// Совместимость слота предмета с целевым слотом экипировки
function isSlotCompatibleFn(itemSlot: EquipSlotId | null, targetSlot: EquipSlotId): boolean {
  if (!itemSlot) return false;
  // Артефакты — можно в любой artifact-слот
  if (targetSlot.startsWith("artifact") && itemSlot.startsWith("artifact")) return true;
  // Оружие/щит — можно в любую руку
  if (itemSlot === "leftHand" && (targetSlot === "leftHand" || targetSlot === "rightHand")) return true;
  // Серьги — можно в любой earring-слот
  if (itemSlot === "earringL" && (targetSlot === "earringL" || targetSlot === "earringR")) return true;
  // Кольца — можно в любой ring-слот
  if (itemSlot === "ringL" && (targetSlot === "ringL" || targetSlot === "ringR")) return true;
  // Браслеты — можно в любой bracelet-слот
  if (itemSlot === "braceletL" && (targetSlot === "braceletL" || targetSlot === "braceletR")) return true;
  // Прочее — точное совпадение
  return itemSlot === targetSlot;
}

// Создаёт врага по случайному типу. На каждом BOSS_INTERVAL-убийстве спавним
// босса (5x HP, 5x награда). На каждом FLOOR_BOSS_INTERVAL — финального босса
// этажа (15x HP, 10x награда, с фазами боя). Иначе с шансом ELITE_CHANCE — элита.
// HP врага дополнительно множится на этаж подземелья (×1.12 за каждый этаж).
function makeEnemy(enemiesKilled: number, demonInvasionUntil: number = 0): BattleEnemy {
  const isInvasion = demonInvasionUntil > 0 && Date.now() < demonInvasionUntil;
  const t = isInvasion ? ENEMY_TYPES.find(e => e.id === "demon")! : pickRandom(ENEMY_TYPES);
  // Финальный босс этажа — приоритет выше обычного босса
  const isFloorBoss = enemiesKilled > 0 && enemiesKilled % FLOOR_BOSS_INTERVAL === 0;
  const isBoss = !isFloorBoss && enemiesKilled > 0 && enemiesKilled % BOSS_INTERVAL === 0;
  const isElite = !isBoss && !isFloorBoss && Math.random() < ELITE_CHANCE;
  const floor = getCurrentFloor(enemiesKilled);
  const floorMult = floorHpMult(floor);
  let hp = t.hp;
  if (isFloorBoss) hp = Math.round(t.hp * FLOOR_BOSS_HP_MULT * floorMult);
  else if (isBoss) hp = Math.round(t.hp * BOSS_HP_MULT * floorMult);
  else if (isElite) hp = Math.round(t.hp * ELITE_HP_MULT * floorMult);
  else hp = Math.round(t.hp * floorMult);
  if (isInvasion) hp = Math.round(hp * EVENT_CONFIG.demonHpMult);
  return {
    id: `enemy-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
    typeId: t.id,
    hp,
    maxHp: hp,
    spawnAt: Date.now(),
    isElite,
    isBoss: isBoss || isFloorBoss,
    isFloorBoss,
    // Status effects пустые по умолчанию
    burnUntil: 0,
    burnDamage: 0,
    freezeUntil: 0,
    shockUntil: 0,
    bleedUntil: 0,
    bleedDamage: 0,
    tempMagDefBonus: 0,
  };
}

// Суммарные статы героя с учётом сет-бонусов и новых магических параметров
function computeHeroStatsFn(equipped: EquippedMap, heroLevel: number): ComputedHeroStats {
  let atk = HERO_BASE.attack + heroLevel;
  let def = HERO_BASE.defense;
  let spd = HERO_BASE.speed;
  let luk = HERO_BASE.luck;
  let magP = HERO_BASE.magPower + Math.floor(heroLevel * 0.5);
  let magD = HERO_BASE.magDefense;
  let maxHp = HERO_BASE.maxHp + heroLevel * 8;
  for (const key of Object.keys(equipped) as EquipSlotId[]) {
    const item = equipped[key];
    if (!item) continue;
    atk += item.stats.attack;
    def += item.stats.defense;
    spd += item.stats.speed;
    luk += item.stats.luck;
    magP += item.stats.magPower ?? 0;
    magD += item.stats.magDefense ?? 0;
    maxHp += item.stats.maxHp ?? 0;
  }
  // сет-бонусы
  const setCounts: Record<string, number> = {};
  for (const key of Object.keys(equipped) as EquipSlotId[]) {
    const item = equipped[key];
    if (item?.set) setCounts[item.set] = (setCounts[item.set] ?? 0) + 1;
  }
  for (const setId of Object.keys(setCounts)) {
    const def_set = SET_BY_ID[setId];
    if (!def_set) continue;
    const cnt = setCounts[setId];
    let bonus: { stat: keyof ItemStats; mult: number } | undefined;
    if (cnt >= 6 && def_set.bonus6) bonus = def_set.bonus6;
    else if (cnt >= 4) bonus = def_set.bonus4;
    else if (cnt >= 2) bonus = def_set.bonus2;
    if (!bonus) continue;
    if (bonus.stat === "attack") atk = Math.round(atk * (1 + bonus.mult));
    else if (bonus.stat === "defense") def = Math.round(def * (1 + bonus.mult));
    else if (bonus.stat === "speed") spd = Math.round(spd * (1 + bonus.mult));
    else if (bonus.stat === "luck") luk = Math.round(luk * (1 + bonus.mult));
  }
  return { attack: atk, defense: def, speed: spd, luck: luk, magPower: magP, magDefense: magD, maxHp };
}

// Текущий этаж подземелья (1+)
function getCurrentFloor(enemiesKilled: number): number {
  return Math.floor(enemiesKilled / DUNGEON_KILLS_PER_FLOOR) + 1;
}
// Множитель HP для текущего этажа
function floorHpMult(floor: number): number {
  return Math.pow(DUNGEON_HP_MULT_PER_FLOOR, floor - 1);
}
// Множитель награды для текущего этажа
function floorRewardMult(floor: number): number {
  return Math.pow(DUNGEON_REWARD_MULT_PER_FLOOR, floor - 1);
}

// Дата в формате YYYY-MM-DD (локально)
function todayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, "0")}-${d.getDate().toString().padStart(2, "0")}`;
}

// Генерация 3 случайных дейликов на сегодня
function rollDailyQuests(): { id: string; progress: number; claimed: boolean }[] {
  const pool = [...DAILY_POOL];
  const picked: { id: string; progress: number; claimed: boolean }[] = [];
  for (let i = 0; i < 3 && pool.length > 0; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    picked.push({ id: pool[idx].id, progress: 0, claimed: false });
    pool.splice(idx, 1);
  }
  return picked;
}

// Метрики для достижений/дейликов — получают значение из stats
function getMetricValue(stats: GameStats, metric: Achievement["metric"]): number {
  switch (metric) {
    case "clicks": return stats.totalClicks;
    case "chestsOpened": return stats.chestsOpened;
    case "itemsFound": return stats.itemsFound;
    case "enemiesKilled": return stats.enemiesKilled;
    case "heroLevel": return stats.heroLevel;
    case "bossKills": return stats.bossKills;
    case "eliteKills": return stats.eliteKills;
    case "moneyEarned": return stats.moneyEarned;
  }
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      hydrated: false,

      keys: { ...initialKeys },
      money: 0,
      selectedKey: "rusty",
      luckBoost: null,
      chests: [],
      inventory: [],
      equipped: {},
      battle: {
        currentEnemy: null,
        heroLevel: 1,
        heroXp: 0,
        heroXpNext: xpForLevel(1),
        enemiesKilled: 0,
        lastAttackAt: 0,
        lastReward: null,
        heroHp: HERO_BASE.maxHp + 1 * 8,
        heroMaxHp: HERO_BASE.maxHp + 1 * 8,
        mana: MANA_BASE + 1 * MANA_PER_LEVEL,
        maxMana: MANA_BASE + 1 * MANA_PER_LEVEL,
        spellCooldowns: {},
        lastManualHitAt: 0,
        manualHitCombo: 0,
        lastCastSpell: null,
        lastCastAt: 0,
        manualHits: 0,
        lastRegenAt: 0,
      },
      lastDrop: null,
      lastNotice: null,
      prestige: { souls: 0, count: 0 },
      upgrades: {},
      events: {
        nextGoldenChest: Date.now() + 60_000,
        nextDemonInvasion: Date.now() + EVENT_CONFIG.demonInvasionInterval,
        demonInvasionUntil: 0,
      },
      combo: { count: 0, lastOpenAt: 0 },
      prestigePerks: [],
      wheel: { lastFreeSpinAt: 0, totalSpins: 0 },
      clickStream: { count: 0, windowStart: 0, bloodlustUntil: 0 },
      chargedClickUntil: 0,
      ultCooldownUntil: 0,
      achievements: {},
      dailies: { date: todayStr(), quests: rollDailyQuests() },
      stats: {
        totalClicks: 0,
        chestsOpened: 0,
        itemsFound: 0,
        moneyEarned: 0,
        bestRarityFound: null,
        enemiesKilled: 0,
        heroLevel: 1,
        bossKills: 0,
        eliteKills: 0,
      },

      clickClicker: () => {
        const state = get();
        const prestigeMult = calculatePrestigeMult(state.prestige.souls);
        // Апгрейд: Стальная тетива — +5% за уровень к шансу ключа
        const steelLevel = state.upgrades.steel_string ?? 0;
        // Апгрейд: Кровавые монеты — +1💰 за уровень
        const bloodLevel = state.upgrades.blood_coins ?? 0;
        // Апгрейд: Двойной ключ — 5% за уровень шанс 2 ключей
        const doubleKeyLevel = state.upgrades.double_key ?? 0;
        // Престиж-перки: +20% к шансу ключа если куплен drop_boost
        const dropBoostMult = state.prestigePerks.includes("drop_boost") ? 1.2 : 1.0;
        // Bloodlust — ×3 ключи если активен
        const now = Date.now();
        const inBloodlust = state.clickStream.bloodlustUntil > now;
        const bloodlustMult = inBloodlust ? CLICK_STREAM_KEY_MULT : 1.0;
        const droppedKey = rollKeyFromClick(prestigeMult * dropBoostMult * bloodlustMult * (1 + steelLevel * 0.05));
        // Деньги за клик (кровавые монеты)
        let clickMoney = bloodLevel;
        if (inBloodlust) clickMoney *= 2;
        // === Крит-клик === (с престиж-перком ×2 шанс)
        const heroStats = computeHeroStatsFn(state.equipped, state.battle.heroLevel);
        const critChanceBase = Math.min(0.5, 0.05 + heroStats.luck * 0.002);
        const critChance = state.prestigePerks.includes("crit_boost") ? Math.min(0.9, critChanceBase * 2) : critChanceBase;
        const isCrit = Math.random() < critChance;
        if (isCrit) {
          clickMoney *= 3;
        }
        // === Click Stream / Bloodlust ===
        // Если кликали в окне CLICK_STREAM_WINDOW_MS, увеличиваем счётчик
        let streamCount = state.clickStream.count;
        let streamWindow = state.clickStream.windowStart;
        if (now - streamWindow > CLICK_STREAM_WINDOW_MS) {
          // сброс окна
          streamCount = 1;
          streamWindow = now;
        } else {
          streamCount++;
        }
        // Если достигли порога — активируем Bloodlust
        let newBloodlustUntil = state.clickStream.bloodlustUntil;
        if (streamCount >= CLICK_STREAM_THRESHOLD && !inBloodlust) {
          newBloodlustUntil = now + CLICK_STREAM_BLOODLUST_MS;
        }
        // === Charged Click === — если chargedClickUntil активен, ×5 награда
        const charged = state.chargedClickUntil > now;
        if (charged) {
          clickMoney *= CHARGED_CLICK_MULT;
        }
        // Combo-клики
        const lastClickAt = state.stats.totalClicks > 0 ? (state as any)._lastClickAt ?? 0 : 0;
        const comboWindow = 400;
        const newCombo = (now - lastClickAt < comboWindow) ? ((state as any)._clickCombo ?? 0) + 1 : 1;
        if (newCombo >= 5) clickMoney = Math.round(clickMoney * 1.5);
        if (droppedKey) {
          const isDouble = Math.random() < doubleKeyLevel * 0.05;
          let keyCount = isDouble ? (isCrit ? 3 : 2) : (isCrit ? 2 : 1);
          if (charged) keyCount *= CHARGED_CLICK_MULT;
          if (inBloodlust) keyCount *= CLICK_STREAM_KEY_MULT;
          set({
            keys: { ...state.keys, [droppedKey]: state.keys[droppedKey] + keyCount },
            money: state.money + clickMoney,
            stats: { ...state.stats, totalClicks: state.stats.totalClicks + 1, moneyEarned: state.stats.moneyEarned + clickMoney },
            clickStream: { count: streamCount, windowStart: streamWindow, bloodlustUntil: newBloodlustUntil },
          });
          (state as any)._lastClickAt = now;
          (state as any)._clickCombo = newCombo;
        } else {
          set({
            money: state.money + clickMoney,
            stats: { ...state.stats, totalClicks: state.stats.totalClicks + 1, moneyEarned: state.stats.moneyEarned + clickMoney },
            clickStream: { count: streamCount, windowStart: streamWindow, bloodlustUntil: newBloodlustUntil },
          });
          (state as any)._lastClickAt = now;
          (state as any)._clickCombo = newCombo;
        }
        return { droppedKey, clickPower: isCrit ? 3 : (charged ? 5 : 1) };
      },

      // === НОВОЕ: Активация Charged Click (заряжаемый клик) ===
      // Вызывается из UI когда игрок удерживает кнопку > 1.5 сек
      activateChargedClick: () => {
        const state = get();
        const now = Date.now();
        set({ chargedClickUntil: now + 1000 }); // 1 сек активного состояния после зарядки
      },

      spawnChestTick: () => {
        const state = get();
        if (state.chests.length >= MAX_CHESTS_ON_SCREEN) return;
        const visual: ChestVisualKind = pickRandom(CHEST_VISUALS).id;
        const visualDef = CHEST_VISUALS.find((v) => v.id === visual)!;
        const size = Math.round(randRange(visualDef.sizeRange[0], visualDef.sizeRange[1]));

        // Анти-пересечение сундуков — используем прямоугольную проверку
        // с запасом по размеру сундука. Поле ~700×400px, сундук до 130px.
        // В процентах: 130px / 700px ≈ 19% ширины, 130px / 400px ≈ 33% высоты.
        // Минимальное расстояние = половина суммы размеров двух сундуков + 5% зазор.
        const MIN_DIST_X = 28; // % по горизонтали (сундук + зазор)
        const MIN_DIST_Y = 40; // % по вертикали (поле короче, сундуки крупнее относительно)
        let chosenX = 0;
        let chosenY = 0;
        let foundValid = false;
        const activeChests = state.chests.filter((c) => !c.opened);
        for (let attempt = 0; attempt < 50; attempt++) {
          const x = randRange(6, 84);
          const y = randRange(18, 76);
          let ok = true;
          for (const c of activeChests) {
            const dx = Math.abs(c.x - x);
            const dy = Math.abs(c.y - y);
            // Пересечение только если оба расстояния меньше минимальных
            if (dx < MIN_DIST_X && dy < MIN_DIST_Y) {
              ok = false;
              break;
            }
          }
          if (ok) {
            chosenX = x;
            chosenY = y;
            foundValid = true;
            break;
          }
          chosenX = x;
          chosenY = y;
        }
        // Если не нашли свободное место — не спавним, чтобы не наслаивать.
        if (!foundValid) return;

        const hiddenTier = randInt(1, CHEST_HIDDEN_TIERS);
        const fadeMs = Math.round(randRange(CHEST_FADE_MS_MIN, CHEST_FADE_MS_MAX));
        const lifeMs = Math.round(randRange(CHEST_LIFE_MS_MIN, CHEST_LIFE_MS_MAX));
        const chest: SpawnedChest = {
          id: newChestId(),
          visual,
          size,
          x: chosenX,
          y: chosenY,
          hiddenTier,
          spawnAt: Date.now(),
          fadeMs,
          lifeMs,
          opened: false,
          openProgress: 0,
        };
        set({ chests: [...state.chests, chest] });
      },

      pruneChests: (now) => {
        const state = get();
        const kept = state.chests.filter((c) => {
          if (c.opened) return false; // открытые сразу удаляются после анимации
          const age = now - c.spawnAt;
          // живёт fadeMs + lifeMs
          if (age > c.fadeMs + c.lifeMs) return false;
          return true;
        });
        if (kept.length !== state.chests.length) {
          set({ chests: kept });
        }
      },

      canOpenChest: (chestId) => {
        const state = get();
        const chest = state.chests.find((c) => c.id === chestId);
        if (!chest || chest.opened) return false;
        // должен быть полностью проявлен
        const age = Date.now() - chest.spawnAt;
        if (age < chest.fadeMs) return false;
        // и не истёк
        if (age > chest.fadeMs + chest.lifeMs) return false;
        // выбранный ключ должен быть в наличии
        if (state.keys[state.selectedKey] <= 0) return false;
        return true;
      },

      startOpening: (chestId) => {
        const state = get();
        if (!state.canOpenChest(chestId)) return false;
        const chest = state.chests.find((c) => c.id === chestId)!;
        set({
          chests: state.chests.map((c) =>
            c.id === chestId ? { ...c, openingBy: state.selectedKey, openProgress: 0 } : c,
          ),
        });
        return true;
      },

      updateOpeningProgress: (chestId, progress) => {
        const state = get();
        const chest = state.chests.find((c) => c.id === chestId);
        if (!chest || !chest.openingBy) return;
        set({
          chests: state.chests.map((c) =>
            c.id === chestId ? { ...c, openProgress: progress } : c,
          ),
        });
      },

      cancelOpening: (chestId) => {
        const state = get();
        const chest = state.chests.find((c) => c.id === chestId);
        if (!chest || !chest.openingBy) return;
        set({
          chests: state.chests.map((c) =>
            c.id === chestId ? { ...c, openingBy: undefined, openProgress: 0 } : c,
          ),
        });
      },

      completeOpening: (chestId) => {
        const state = get();
        const chest = state.chests.find((c) => c.id === chestId);
        if (!chest || !chest.openingBy || chest.opened) return null;
        const keyRarity = chest.openingBy;
        // списываем ключ
        if (state.keys[keyRarity] <= 0) {
          // на всякий случай — кто-то открыл двумя пальцами
          set({
            chests: state.chests.map((c) =>
              c.id === chestId ? { ...c, openingBy: undefined, openProgress: 0 } : c,
            ),
          });
          return null;
        }
        const newKeys = { ...state.keys, [keyRarity]: state.keys[keyRarity] - 1 };
        // Combo Chain бонус
        const comboCount = state.combo.count;
        const comboBonus = Math.min(COMBO_MAX, comboCount) * COMBO_BONUS_PER;

        // === НОВОЕ: Multi-roll для больших сундуков ===
        // Золотой сундук даёт 3-5 предметов, обычный сундук с hiddenTier ≥ 5 даёт 2-3
        // Уровень ключа тоже влияет: silver/golden ключи дают +1 предмет
        let dropCount = 1;
        if (chest.isGolden) dropCount = randInt(3, 5);
        else if (chest.hiddenTier >= 5) dropCount = randInt(2, 3);
        else if (chest.hiddenTier >= 3 && (keyRarity === "silver" || keyRarity === "golden")) dropCount = 2;
        if (keyRarity === "golden" && !chest.isGolden) dropCount = Math.max(dropCount, 2);

        // Генерируем dropCount предметов с независимым роллом редкости
        const droppedItems: { item: typeof ITEMS_BY_RARITY[RarityId][number]; rarity: RarityId }[] = [];
        let bestRarityRolled: RarityId = "common";
        for (let i = 0; i < dropCount; i++) {
          let rarity = rollLootRarity(keyRarity, chest.hiddenTier, state.luckBoost, state.upgrades.dark_force ?? 0);
          // Золотой сундук — гарантированный epic+ (применяем только к 1му предмету)
          if (chest.isGolden && i === 0) {
            const minRank = 3; // epic
            if (rarityRank(rarity) < minRank) {
              const epicPool = RARITIES.filter(r => rarityRank(r.id) >= minRank);
              rarity = pickRandom(epicPool).id;
            }
          }
          // Combo: повышаем редкость если ролл был низкий
          if (comboBonus > 0 && rarityRank(rarity) < 6) {
            if (Math.random() < comboBonus) {
              const nextRank = Math.min(6, rarityRank(rarity) + 1);
              rarity = BEST_RARITY_ORDER[nextRank];
            }
          }
          if (rarityRank(rarity) > rarityRank(bestRarityRolled)) bestRarityRolled = rarity;
          const item = pickLootItem(rarity);
          droppedItems.push({ item, rarity });
        }

        // Применяем все дропнутые предметы к инвентарю
        let newInventory = state.inventory;
        const firstItem = droppedItems[0].item;
        const firstUid = `stack-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
        for (const { item, rarity } of droppedItems) {
          const existing = findStackFor(newInventory, item.id);
          if (existing) {
            newInventory = newInventory.map((s) =>
              s.itemId === item.id ? { ...s, count: s.count + 1 } : s,
            );
          } else {
            const stackUid = `stack-${Date.now()}-${Math.floor(Math.random() * 100000)}-${item.id}`;
            const newStack: InventoryStack = {
              uid: stackUid,
              itemId: item.id,
              name: item.name,
              rarity: item.rarity,
              emoji: item.emoji,
              baseValue: item.baseValue,
              count: 1,
              slot: item.slot,
              stats: item.stats,
              set: item.set,
            };
            newInventory = [...newInventory, newStack];
          }
          void rarity;
        }

        const bestRarity =
          state.stats.bestRarityFound == null ||
          rarityRank(bestRarityRolled) > rarityRank(state.stats.bestRarityFound)
            ? bestRarityRolled
            : state.stats.bestRarityFound;

        set({
          keys: newKeys,
          inventory: newInventory,
          chests: state.chests.map((c) =>
            c.id === chestId ? { ...c, opened: true, openProgress: 1 } : c,
          ),
          lastDrop: {
            uid: firstUid,
            itemId: firstItem.id,
            name: dropCount > 1 ? `${firstItem.name} +${dropCount - 1} др.` : firstItem.name,
            rarity: bestRarityRolled,
            emoji: firstItem.emoji,
            value: firstItem.baseValue,
            fromChest: chestId,
          },
          // Combo: каждый открытый сундук увеличивает комбо на 1 (макс COMBO_MAX).
          combo: {
            count: Math.min(COMBO_MAX, state.combo.count + 1),
            lastOpenAt: Date.now(),
          },
          stats: {
            ...state.stats,
            chestsOpened: state.stats.chestsOpened + 1,
            itemsFound: state.stats.itemsFound + dropCount,
            bestRarityFound: bestRarity,
          },
          lastNotice: dropCount > 1 ? {
            id: `multi-drop-${Date.now()}`,
            text: `Из сундука выпало ${dropCount} предметов!`,
            color: "#fbbf24",
            emoji: "📦",
          } : state.lastNotice,
        });
        return droppedItems[0] ? { ...droppedItems[0].item, count: 1 } as any : null;
      },

      sellStack: (uid) => {
        const state = get();
        const stack = state.inventory.find((s) => s.uid === uid || s.itemId === uid);
        if (!stack) return;
        const earn = stack.baseValue * stack.count;
        set({
          inventory: state.inventory.filter((s) => s.uid !== stack.uid),
          money: state.money + earn,
          stats: { ...state.stats, moneyEarned: state.stats.moneyEarned + earn },
        });
      },

      sellAllByRarity: (rarity) => {
        const state = get();
        const toSell = state.inventory.filter((s) => s.rarity === rarity);
        if (toSell.length === 0) return;
        const earn = toSell.reduce((s, st) => s + st.baseValue * st.count, 0);
        set({
          inventory: state.inventory.filter((s) => s.rarity !== rarity),
          money: state.money + earn,
          stats: { ...state.stats, moneyEarned: state.stats.moneyEarned + earn },
        });
      },

      sellAllCommon: () => {
        get().sellAllByRarity("common");
      },

      buyKey: (rarity) => {
        const state = get();
        const key = KEY_BY_ID[rarity];
        if (!key.shopPrice) return false;
        if (state.money < key.shopPrice) return false;
        set({
          money: state.money - key.shopPrice,
          keys: { ...state.keys, [rarity]: state.keys[rarity] + 1 },
        });
        return true;
      },

      buyBooster: (boosterId) => {
        const state = get();
        const booster = SHOP_BOOSTERS.find((b) => b.id === boosterId);
        if (!booster) return false;
        if (state.money < booster.price) return false;
        const now = Date.now();
        // если уже есть активный буст — продлеваем/усиливаем
        const existing = state.luckBoost;
        let newBoost: LuckBoost;
        if (existing && existing.untilTs > now) {
          // складываем множители (с капом 0.95) и продлеваем
          const combined = Math.min(0.95, existing.multiplier + booster.multiplier);
          newBoost = {
            multiplier: combined,
            untilTs: Math.max(existing.untilTs, now + booster.durationMs),
          };
        } else {
          newBoost = {
            multiplier: booster.multiplier,
            untilTs: now + booster.durationMs,
          };
        }
        set({ money: state.money - booster.price, luckBoost: newBoost });
        return true;
      },

      setSelectedKey: (rarity) => set({ selectedKey: rarity }),

      clearLastDrop: () => set({ lastDrop: null }),

      clearLuckIfExpired: (now) => {
        const state = get();
        if (state.luckBoost && state.luckBoost.untilTs <= now) {
          set({ luckBoost: null });
        }
      },

      setHydrated: () => set({ hydrated: true }),

      // ========== ЭКИПИРОВКА ==========

      isSlotCompatible: (itemSlot, targetSlot) =>
        isSlotCompatibleFn(itemSlot, targetSlot),

      equipItem: (stackUid, targetSlot) => {
        const state = get();
        const stack = state.inventory.find((s) => s.uid === stackUid);
        if (!stack) return false;
        if (!isSlotCompatibleFn(stack.slot, targetSlot)) return false;

        // копируем equipped для изменения
        const newEquipped: EquippedMap = { ...state.equipped };
        // если в целевом слоте что-то есть — снимаем (вернём в инвентарь)
        const displaced = newEquipped[targetSlot];
        delete newEquipped[targetSlot];

        // создаём equipped-копию предмета
        const equippedItem: EquippedItem = {
          uid: stack.uid + "-eq",
          itemId: stack.itemId,
          name: stack.name,
          rarity: stack.rarity,
          emoji: stack.emoji,
          baseValue: stack.baseValue,
          stats: stack.stats,
          slot: stack.slot,
          set: stack.set,
        };
        newEquipped[targetSlot] = equippedItem;

        // обновляем инвентарь: убираем 1 из стэка; если 0 — убираем стэк
        let newInventory: InventoryStack[];
        if (stack.count > 1) {
          newInventory = state.inventory.map((s) =>
            s.uid === stack.uid ? { ...s, count: s.count - 1 } : s,
          );
        } else {
          newInventory = state.inventory.filter((s) => s.uid !== stack.uid);
        }

        // если было что-то в слоту — добавляем обратно
        if (displaced) {
          const existing = findStackFor(newInventory, displaced.itemId);
          if (existing) {
            newInventory = newInventory.map((s) =>
              s.itemId === displaced.itemId ? { ...s, count: s.count + 1 } : s,
            );
          } else {
            newInventory = [
              ...newInventory,
              {
                uid: displaced.uid + "-back",
                itemId: displaced.itemId,
                name: displaced.name,
                rarity: displaced.rarity,
                emoji: displaced.emoji,
                baseValue: displaced.baseValue,
                count: 1,
                slot: displaced.slot,
                stats: displaced.stats,
                set: displaced.set,
              },
            ];
          }
        }

        set({ equipped: newEquipped, inventory: newInventory });
        return true;
      },

      unequipSlot: (slot) => {
        const state = get();
        const item = state.equipped[slot];
        if (!item) return;
        const newEquipped = { ...state.equipped };
        delete newEquipped[slot];

        // возвращаем в инвентарь
        const existing = findStackFor(state.inventory, item.itemId);
        let newInventory: InventoryStack[];
        if (existing) {
          newInventory = state.inventory.map((s) =>
            s.itemId === item.itemId ? { ...s, count: s.count + 1 } : s,
          );
        } else {
          newInventory = [
            ...state.inventory,
            {
              uid: item.uid + "-back",
              itemId: item.itemId,
              name: item.name,
              rarity: item.rarity,
              emoji: item.emoji,
              baseValue: item.baseValue,
              count: 1,
              slot: item.slot,
              stats: item.stats,
              set: item.set,
            },
          ];
        }
        set({ equipped: newEquipped, inventory: newInventory });
      },

      computeHeroStats: () => {
        const state = get();
        return computeHeroStatsFn(state.equipped, state.battle.heroLevel);
      },

      computeAttackIntervalMs: () => {
        const state = get();
        const stats = computeHeroStatsFn(state.equipped, state.battle.heroLevel);
        const interval =
          ATTACK_INTERVAL_BASE_MS - stats.speed * 25 - (state.battle.heroLevel - 1) * 12;
        return Math.max(ATTACK_INTERVAL_MIN_MS, interval);
      },

      computeActiveSets: () => {
        const state = get();
        const counts: Record<string, number> = {};
        for (const key of Object.keys(state.equipped) as EquipSlotId[]) {
          const item = state.equipped[key];
          if (item?.set) counts[item.set] = (counts[item.set] ?? 0) + 1;
        }
        return Object.keys(counts).map((setId) => {
          const def = SET_BY_ID[setId];
          const count = counts[setId];
          return {
            setId,
            count,
            bonus2: count >= 2,
            bonus4: count >= 4,
            bonus6: count >= 6 && !!def?.bonus6,
          };
        });
      },

      // === НОВОЕ: Авто-надевание лучших предметов ===
      // Для каждого слота экипировки находим лучший предмет из инвентаря по сумме статов
      // и надеваем, если он лучше текущего. Снимаемые предметы возвращаются в инвентарь.
      equipBestItems: () => {
        const state = get();
        // Считаем "силу" предмета — сумму всех статов с весами
        const itemPower = (stats: ItemStats): number => {
          return stats.attack * 1.0
            + stats.defense * 0.8
            + stats.speed * 0.6
            + stats.luck * 0.5
            + (stats.magPower ?? 0) * 1.0
            + (stats.magDefense ?? 0) * 0.8
            + (stats.maxHp ?? 0) * 0.05;
        };
        let equippedCount = 0;
        let removedCount = 0;
        let newEquipped: EquippedMap = { ...state.equipped };
        let newInventory: InventoryStack[] = [...state.inventory];
        // Проходим по всем слотам экипировки
        for (const slot of EQUIP_SLOTS) {
          // Находим все подходящие предметы в инвентаре
          const compatible = newInventory.filter((s) =>
            isSlotCompatibleFn(s.slot, slot.id) && s.count > 0
          );
          if (compatible.length === 0) continue;
          // Находим лучший по itemPower
          let best = compatible[0];
          let bestPower = itemPower(best.stats);
          for (const c of compatible) {
            const p = itemPower(c.stats);
            if (p > bestPower) { best = c; bestPower = p; }
          }
          // Текущий предмет в слоте
          const current = newEquipped[slot.id];
          const currentPower = current ? itemPower(current.stats) : 0;
          // Надеваем только если лучше
          if (bestPower > currentPower) {
            // Снимаем текущий обратно в инвентарь
            if (current) {
              const existing = findStackFor(newInventory, current.itemId);
              if (existing) {
                newInventory = newInventory.map((s) =>
                  s.itemId === current.itemId ? { ...s, count: s.count + 1 } : s,
                );
              } else {
                newInventory = [...newInventory, {
                  uid: current.uid + "-back",
                  itemId: current.itemId,
                  name: current.name,
                  rarity: current.rarity,
                  emoji: current.emoji,
                  baseValue: current.baseValue,
                  count: 1,
                  slot: current.slot,
                  stats: current.stats,
                  set: current.set,
                }];
              }
              removedCount++;
            }
            // Надеваем новый
            const equippedItem: EquippedItem = {
              uid: best.uid + "-eq-" + Date.now(),
              itemId: best.itemId,
              name: best.name,
              rarity: best.rarity,
              emoji: best.emoji,
              baseValue: best.baseValue,
              stats: best.stats,
              slot: best.slot,
              set: best.set,
            };
            newEquipped[slot.id] = equippedItem;
            // Убираем 1 из стэка в инвентаре
            if (best.count > 1) {
              newInventory = newInventory.map((s) =>
                s.uid === best.uid ? { ...s, count: s.count - 1 } : s,
              );
            } else {
              newInventory = newInventory.filter((s) => s.uid !== best.uid);
            }
            equippedCount++;
          }
        }
        if (equippedCount > 0 || removedCount > 0) {
          set({
            equipped: newEquipped,
            inventory: newInventory,
            lastNotice: {
              id: `equip-best-${Date.now()}`,
              text: equippedCount > 0
                ? `Надето ${equippedCount} лучш. предмет(ов)${removedCount > 0 ? `, снято ${removedCount}` : ""}`
                : "Нет лучших предметов для надевания",
              color: "#22c55e",
              emoji: "✨",
            },
          });
        } else {
          set({
            lastNotice: {
              id: `equip-best-${Date.now()}`,
              text: "Нет лучших предметов для надевания",
              color: "#71717a",
              emoji: "📦",
            },
          });
        }
        return { equipped: equippedCount, removed: removedCount };
      },

      // === НОВОЕ: Продать мусор ===
      // Продаёт common/uncommon/rare/epic из инвентаря (СУМКИ), не legendary/mythic/divine
      // ВАЖНО: не трогает equipped (надетую экипировку героя)
      sellJunk: () => {
        const state = get();
        // Какие редкости продавать (всё кроме legendary/mythic/divine)
        const sellableRarities: RarityId[] = ["common", "uncommon", "rare", "epic"];
        const toSell = state.inventory.filter((s) => sellableRarities.includes(s.rarity));
        if (toSell.length === 0) {
          set({
            lastNotice: {
              id: `sell-junk-${Date.now()}`,
              text: "Нет предметов для продажи (musor)",
              color: "#71717a",
              emoji: "💰",
            },
          });
          return { sold: 0, earned: 0 };
        }
        const earn = toSell.reduce((s, st) => s + st.baseValue * st.count, 0);
        const soldCount = toSell.reduce((s, st) => s + st.count, 0);
        // Оставляем в инвентаре только legendary+ предметы
        const newInventory = state.inventory.filter((s) => !sellableRarities.includes(s.rarity));
        set({
          inventory: newInventory,
          money: state.money + earn,
          stats: { ...state.stats, moneyEarned: state.stats.moneyEarned + earn },
          lastNotice: {
            id: `sell-junk-${Date.now()}`,
            text: `Продано ${soldCount} предметов за ${earn.toLocaleString("ru-RU")}💰`,
            color: "#10b981",
            emoji: "💰",
          },
        });
        return { sold: soldCount, earned: earn };
      },

      // ========== КРАФТ И ЖЕРТВА ==========

      craftItems: (itemId) => {
        const state = get();
        const stack = state.inventory.find((s) => s.itemId === itemId);
        if (!stack || stack.count < CRAFT_REQUIRED) return false;
        // предмет должен иметь редкость < divine
        const rarityOrder: RarityId[] = ["common", "uncommon", "rare", "epic", "legendary", "mythic", "divine"];
        const idx = rarityOrder.indexOf(stack.rarity);
        if (idx < 0 || idx >= rarityOrder.length - 1) return false;
        const nextRarity = rarityOrder[idx + 1];
        // выбираем случайный предмет nextRarity с тем же slot
        const sameSlotPool = ITEMS_BY_RARITY[nextRarity].filter(
          (i) => i.slot === stack.slot && (!stack.set || i.set === stack.set),
        );
        const pool = sameSlotPool.length > 0 ? sameSlotPool : ITEMS_BY_RARITY[nextRarity];
        const newItem = pickRandom(pool);
        // списываем CRAFT_REQUIRED предметов
        const remaining = stack.count - CRAFT_REQUIRED;
        let newInventory: InventoryStack[];
        if (remaining > 0) {
          newInventory = state.inventory.map((s) =>
            s.itemId === itemId ? { ...s, count: remaining } : s,
          );
        } else {
          newInventory = state.inventory.filter((s) => s.itemId !== itemId);
        }
        // добавляем новый предмет (стэк с тем же itemId)
        const existingNew = findStackFor(newInventory, newItem.id);
        if (existingNew) {
          newInventory = newInventory.map((s) =>
            s.itemId === newItem.id ? { ...s, count: s.count + 1 } : s,
          );
        } else {
          newInventory = [
            ...newInventory,
            {
              uid: `stack-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
              itemId: newItem.id,
              name: newItem.name,
              rarity: newItem.rarity,
              emoji: newItem.emoji,
              baseValue: newItem.baseValue,
              count: 1,
              slot: newItem.slot,
              stats: newItem.stats,
              set: newItem.set,
            },
          ];
        }
        set({
          inventory: newInventory,
          lastNotice: {
            id: `craft-${Date.now()}`,
            text: `Скрафчено: ${newItem.name}`,
            color: "#fbbf24",
            emoji: "⚗",
          },
        });
        return true;
      },

      sacrificeItem: (uid, count) => {
        const state = get();
        const stack = state.inventory.find((s) => s.uid === uid || s.itemId === uid);
        if (!stack) return false;
        const actualCount = Math.min(count, stack.count);
        if (actualCount <= 0) return false;
        // добавляем permanent luck = count * SACRIFICE_LUCK_PER_ITEM
        const luckGain = actualCount * SACRIFICE_LUCK_PER_ITEM;
        const now = Date.now();
        const existing = state.luckBoost;
        let newBoost: LuckBoost;
        if (existing && existing.untilTs > now) {
          newBoost = {
            multiplier: Math.min(0.95, existing.multiplier + luckGain),
            untilTs: now + 30 * 60 * 1000, // продлеваем на 30 мин
          };
        } else {
          newBoost = {
            multiplier: Math.min(0.95, luckGain),
            untilTs: now + 30 * 60 * 1000,
          };
        }
        // убираем actualCount из стэка
        const remaining = stack.count - actualCount;
        let newInventory: InventoryStack[];
        if (remaining > 0) {
          newInventory = state.inventory.map((s) =>
            s.uid === stack.uid ? { ...s, count: remaining } : s,
          );
        } else {
          newInventory = state.inventory.filter((s) => s.uid !== stack.uid);
        }
        set({
          inventory: newInventory,
          luckBoost: newBoost,
          lastNotice: {
            id: `sac-${Date.now()}`,
            text: `Жертва: +${Math.round(luckGain * 100)}% удачи на 30 мин`,
            color: "#a855f7",
            emoji: "🙏",
          },
        });
        return true;
      },

      // ========== ДОСТИЖЕНИЯ И ДЕЙЛИКИ ==========

      claimAchievement: (id) => {
        const state = get();
        const ach = ACHIEVEMENTS.find((a) => a.id === id);
        if (!ach) return false;
        const achState = state.achievements[id];
        if (achState?.claimed) return false;
        // проверяем что цель достигнута
        const value = getMetricValue(state.stats, ach.metric);
        if (value < ach.goal) return false;
        // выдаём награду
        const newKeys = ach.reward.keys
          ? { ...state.keys, [ach.reward.keys.rarity]: state.keys[ach.reward.keys.rarity] + ach.reward.keys.count }
          : state.keys;
        set({
          keys: newKeys,
          money: state.money + ach.reward.money,
          achievements: { ...state.achievements, [id]: { claimed: true } },
          lastNotice: {
            id: `ach-${id}-${Date.now()}`,
            text: `Достижение: ${ach.name} (+${ach.reward.money}💰${ach.reward.keys ? ` +${ach.reward.keys.count} ${ach.reward.keys.rarity} ключ` : ""})`,
            color: "#fbbf24",
            emoji: ach.emoji,
          },
        });
        return true;
      },

      claimDaily: (id) => {
        const state = get();
        const dq = state.dailies.quests.find((q) => q.id === id);
        if (!dq || dq.claimed) return false;
        const def = DAILY_POOL.find((d) => d.id === id);
        if (!def) return false;
        // прогресс = текущее значение метрики - baseline (dq.progress = значение на старте дня)
        const value = getMetricValue(state.stats, def.metric);
        if (value - dq.progress < def.goal) return false;
        // выдаём награду
        const newKeys = def.reward.keys
          ? { ...state.keys, [def.reward.keys.rarity]: state.keys[def.reward.keys.rarity] + def.reward.keys.count }
          : state.keys;
        set({
          keys: newKeys,
          money: state.money + def.reward.money,
          dailies: {
            ...state.dailies,
            quests: state.dailies.quests.map((q) =>
              q.id === id ? { ...q, claimed: true } : q,
            ),
          },
          lastNotice: {
            id: `daily-${id}-${Date.now()}`,
            text: `Дейлик: ${def.description} выполнен!`,
            color: "#22c55e",
            emoji: def.emoji,
          },
        });
        return true;
      },

      resetDailiesIfNewDay: () => {
        const state = get();
        const today = todayStr();
        if (state.dailies.date !== today) {
          // обновляем дейлики: свежие 3 квеста, progress = baseline текущей метрики
          const newQuests = rollDailyQuests().map((q) => {
            const def = DAILY_POOL.find((d) => d.id === q.id);
            if (!def) return q;
            return { ...q, progress: getMetricValue(state.stats, def.metric) };
          });
          set({ dailies: { date: today, quests: newQuests } });
        }
      },

      // ========== СОБЫТИЯ / ИВЕНТЫ ==========
      checkEvents: (now) => {
        const state = get();
        let updates: Partial<GameState> = {};
        let notice = state.lastNotice;

        // Золотой сундук
        if (now >= state.events.nextGoldenChest && state.chests.filter(c => !c.opened).length < MAX_CHESTS_ON_SCREEN) {
          // спавним золотой сундук: visual=golden, hiddenTier=7 (max), size=130
          const chest: SpawnedChest = {
            id: newChestId(),
            visual: "golden",
            size: 130,
            x: randRange(20, 70),
            y: randRange(20, 70),
            hiddenTier: CHEST_HIDDEN_TIERS,
            spawnAt: now,
            fadeMs: 1000, // быстрое появление
            lifeMs: 30000, // живёт 30 сек
            opened: false,
            openProgress: 0,
            isGolden: true,
          };
          // следующий золотой сундук — через 3-5 мин
          const nextDelay = randRange(EVENT_CONFIG.goldenChestIntervalMin, EVENT_CONFIG.goldenChestIntervalMax);
          updates.chests = [...state.chests, chest];
          updates.events = { ...state.events, nextGoldenChest: now + nextDelay };
          notice = {
            id: `golden-${now}`,
            text: "🥚 Золотой сундук появился! 30 сек до исчезновения",
            color: "#fbbf24",
            emoji: "🥚",
          };
        }

        // Вторжение демонов — старт
        if (now >= state.events.nextDemonInvasion && state.events.demonInvasionUntil === 0) {
          const until = now + EVENT_CONFIG.demonInvasionDuration;
          updates.events = { ...(updates.events ?? state.events), demonInvasionUntil: until };
          notice = {
            id: `invasion-start-${now}`,
            text: "🔥 ВТОРЖЕНИЕ ДЕМОНОВ! ×5 награды на 30 сек",
            color: "#dc2626",
            emoji: "🔥",
          };
        }

        // Вторжение демонов — конец
        if (state.events.demonInvasionUntil > 0 && now >= state.events.demonInvasionUntil) {
          updates.events = {
            ...(updates.events ?? state.events),
            demonInvasionUntil: 0,
            nextDemonInvasion: now + EVENT_CONFIG.demonInvasionInterval,
          };
          notice = {
            id: `invasion-end-${now}`,
            text: "Вторжение окончено. Демоны отступили.",
            color: "#71717a",
            emoji: "🌫",
          };
        }

        // Сброс комбо если пауза > 10 сек
        if (state.combo.count > 0 && now - state.combo.lastOpenAt > COMBO_TIMEOUT_MS) {
          updates.combo = { count: 0, lastOpenAt: 0 };
        }
        if (updates.events || updates.chests || updates.combo) {
          updates.lastNotice = notice;
          set(updates as any);
        }
      },

      // ========== АПГРЕЙДЫ КЛИКЕРА ==========
      buyUpgrade: (id) => {
        const state = get();
        const def = UPGRADE_BY_ID[id];
        if (!def) return false;
        const currentLevel = state.upgrades[id] ?? 0;
        if (currentLevel >= def.maxLevel) return false;
        const price = upgradePrice(def, currentLevel);
        if (state.money < price) return false;
        set({
          money: state.money - price,
          upgrades: { ...state.upgrades, [id]: currentLevel + 1 },
          lastNotice: currentLevel === 0
            ? { id: `upgrade-${id}-${Date.now()}`, text: `${def.emoji} ${def.name} ур.1!`, color: def.color, emoji: def.emoji }
            : state.lastNotice,
        });
        return true;
      },

      // ========== ПРЕСТИЖ ==========
      getSoulsGained: () => {
        const state = get();
        return calculateSoulsGained({
          enemiesKilled: state.stats.enemiesKilled,
          bossKills: state.stats.bossKills,
          heroLevel: state.battle.heroLevel,
          bestRarityFound: state.stats.bestRarityFound,
        });
      },

      getPrestigeMult: () => {
        const state = get();
        return calculatePrestigeMult(state.prestige.souls);
      },

      prestigeReset: () => {
        const state = get();
        const soulsGained = calculateSoulsGained({
          enemiesKilled: state.stats.enemiesKilled,
          bossKills: state.stats.bossKills,
          heroLevel: state.battle.heroLevel,
          bestRarityFound: state.stats.bestRarityFound,
        });
        if (soulsGained < PRESTIGE_CONFIG.minSoulsToPrestige) return false;
        const newTotalSouls = state.prestige.souls + soulsGained;
        const newMult = calculatePrestigeMult(newTotalSouls);
        // Сбрасываем прогресс, но сохраняем души, достижения, дейлики, prestigePerks
        // Перк "Золотой Старт" — даёт golden ключ после престижа
        const startKeys = state.prestigePerks.includes("start_golden")
          ? { ...initialKeys, golden: initialKeys.golden + 1 }
          : { ...initialKeys };
        set({
          keys: startKeys,
          money: 0,
          selectedKey: "rusty",
          luckBoost: null,
          chests: [],
          inventory: [],
          equipped: {},
          battle: {
            currentEnemy: null,
            heroLevel: 1,
            heroXp: 0,
            heroXpNext: xpForLevel(1),
            enemiesKilled: 0,
            lastAttackAt: 0,
            lastReward: null,
            heroHp: HERO_BASE.maxHp + 8,
            heroMaxHp: HERO_BASE.maxHp + 8,
            mana: MANA_BASE + MANA_PER_LEVEL,
            maxMana: MANA_BASE + MANA_PER_LEVEL,
            spellCooldowns: {},
            lastManualHitAt: 0,
            manualHitCombo: 0,
            lastCastSpell: null,
            lastCastAt: 0,
            manualHits: 0,
            lastRegenAt: 0,
          },
          lastDrop: null,
          lastNotice: {
            id: `prestige-${Date.now()}`,
            text: `Престиж! +${soulsGained} душ · множитель ×${newMult.toFixed(2)}`,
            color: "#a855f7",
            emoji: "💀",
          },
          prestige: { souls: newTotalSouls, count: state.prestige.count + 1 },
          stats: {
            totalClicks: 0,
            chestsOpened: 0,
            itemsFound: 0,
            moneyEarned: 0,
            bestRarityFound: null,
            enemiesKilled: 0,
            heroLevel: 1,
            bossKills: 0,
            eliteKills: 0,
          },
          // достижения, дейлики и prestigePerks НЕ сбрасываются
          upgrades: {},
          events: { nextGoldenChest: Date.now() + 60_000, nextDemonInvasion: Date.now() + 600_000, demonInvasionUntil: 0 },
          combo: { count: 0, lastOpenAt: 0 },
          clickStream: { count: 0, windowStart: 0, bloodlustUntil: 0 },
          chargedClickUntil: 0,
        });
        return true;
      },

      // === НОВОЕ: Престиж-перки ===
      hasPrestigePerk: (perkId) => {
        return get().prestigePerks.includes(perkId);
      },
      buyPrestigePerk: (perkId) => {
        const state = get();
        const perk = PRESTIGE_PERKS.find((p) => p.id === perkId);
        if (!perk) return false;
        if (state.prestigePerks.includes(perkId)) return false;
        if (state.prestige.souls < perk.cost) return false;
        set({
          prestige: { ...state.prestige, souls: state.prestige.souls - perk.cost },
          prestigePerks: [...state.prestigePerks, perkId],
          lastNotice: {
            id: `perk-${perkId}-${Date.now()}`,
            text: `${perk.emoji} ${perk.name} куплен! ${perk.effect}`,
            color: "#fbbf24",
            emoji: perk.emoji,
          },
        });
        return true;
      },

      // === НОВОЕ: Колесо Фортуны ===
      spinWheel: (free) => {
        const state = get();
        const now = Date.now();
        // Бесплатный спин — 1 в день
        if (free) {
          const today = todayStr();
          const lastFreeDate = new Date(state.wheel.lastFreeSpinAt).toISOString().slice(0, 10);
          if (lastFreeDate === today) return null; // уже использован сегодня
          // Разрешаем бесплатный спин
        } else {
          // Платный спин — стоит WHEEL_PAID_SPIN_COST монет
          if (state.money < WHEEL_PAID_SPIN_COST) return null;
        }
        // Выбираем сегмент по весам
        const totalWeight = WHEEL_SEGMENTS.reduce((s, seg) => s + seg.weight, 0);
        let r = Math.random() * totalWeight;
        let segment = WHEEL_SEGMENTS[0];
        for (const seg of WHEEL_SEGMENTS) {
          r -= seg.weight;
          if (r <= 0) { segment = seg; break; }
        }
        // Выдаём награду
        let rewardText = "";
        const reward = segment.reward;
        const newKeys = { ...state.keys };
        let newMoney = state.money;
        let newInventory = state.inventory;
        if (reward.type === "money") {
          newMoney = state.money + (reward.amount ?? 0);
          rewardText = `+${reward.amount}💰`;
        } else if (reward.type === "key" && reward.keyRarity) {
          newKeys[reward.keyRarity] = newKeys[reward.keyRarity] + 1;
          rewardText = `+1 ${reward.keyRarity} ключ`;
        } else if (reward.type === "item" && reward.itemRarity) {
          const pool = ITEMS_BY_RARITY[reward.itemRarity];
          const item = pool[Math.floor(Math.random() * pool.length)];
          const uid = `wheel-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
          const existing = findStackFor(newInventory, item.id);
          if (existing) {
            newInventory = newInventory.map((s) =>
              s.itemId === item.id ? { ...s, count: s.count + 1 } : s,
            );
          } else {
            newInventory = [...newInventory, {
              uid, itemId: item.id, name: item.name, rarity: item.rarity,
              emoji: item.emoji, baseValue: item.baseValue, count: 1,
              slot: item.slot, stats: item.stats, set: item.set,
            }];
          }
          rewardText = `+1 ${item.name}`;
        } else if (reward.type === "xp") {
          // Будем считать через battle heroXp
          const xpGain = reward.amount ?? 50;
          let level = state.battle.heroLevel;
          let xp = state.battle.heroXp + xpGain;
          let xpNext = state.battle.heroXpNext;
          while (xp >= xpNext) { xp -= xpNext; level++; xpNext = xpForLevel(level); }
          set({
            battle: { ...state.battle, heroXp: xp, heroXpNext: xpNext, heroLevel: level },
          });
          rewardText = `+${xpGain} XP`;
        } else {
          rewardText = "Пусто — повезёт в следующий раз";
        }
        // Списываем деньги если платный
        if (!free) newMoney -= WHEEL_PAID_SPIN_COST;
        set({
          money: newMoney,
          keys: newKeys,
          inventory: newInventory,
          wheel: { lastFreeSpinAt: free ? now : state.wheel.lastFreeSpinAt, totalSpins: state.wheel.totalSpins + 1 },
          lastNotice: {
            id: `wheel-${now}`,
            text: `🎡 Колесо: ${segment.label} — ${rewardText}`,
            color: segment.color,
            emoji: segment.emoji,
          },
        });
        return { segment, reward: rewardText };
      },

      // ========== УЛЬТ ==========
      useUlt: () => {
        const state = get();
        if (Date.now() < state.ultCooldownUntil) return false;
        const now = Date.now();
        // Ульт: мгновенно убивает текущего врага + ×3 награда
        if (!state.battle.currentEnemy) return false;
        const enemy = state.battle.currentEnemy;
        const enemyType = ENEMY_TYPES.find((e) => e.id === enemy.typeId)!;
        const enemyMult = enemy.isBoss ? BOSS_REWARD_MULT : enemy.isElite ? ELITE_REWARD_MULT : 1;
        const floor = getCurrentFloor(state.battle.enemiesKilled);
        const fMult = floorRewardMult(floor);
        const pMult = calculatePrestigeMult(state.prestige.souls);
        const xpGain = Math.round(enemyType.xpReward * enemyMult * fMult * pMult * 3);
        const moneyGain = Math.round(randInt(enemyType.moneyReward[0], enemyType.moneyReward[1]) * enemyMult * fMult * pMult * 3);
        const keyDrop = Math.random() < 0.5;
        const keyRarity: KeyRarity = enemy.isBoss ? 'golden' : enemy.isElite ? 'silver' : 'bronze';
        let level = state.battle.heroLevel;
        let xp = state.battle.heroXp + xpGain;
        let xpNext = state.battle.heroXpNext;
        while (xp >= xpNext) { xp -= xpNext; level++; xpNext = xpForLevel(level); }
        const newKeys = keyDrop ? { ...state.keys, [keyRarity]: state.keys[keyRarity] + 1 } : state.keys;
        const newEnemiesKilled = state.battle.enemiesKilled + 1;
        set({
          keys: newKeys,
          money: state.money + moneyGain,
          battle: {
            ...state.battle,
            currentEnemy: makeEnemy(newEnemiesKilled, state.events.demonInvasionUntil),
            heroLevel: level, heroXp: xp, heroXpNext: xpNext,
            enemiesKilled: newEnemiesKilled, lastAttackAt: now,
            lastReward: { xp: xpGain, money: moneyGain, key: keyDrop, enemyName: 'УЛЬТ! ' + enemyType.name },
          },
          ultCooldownUntil: now + 60_000,
          stats: { ...state.stats, enemiesKilled: newEnemiesKilled, heroLevel: level, moneyEarned: state.stats.moneyEarned + moneyGain,
            bossKills: state.stats.bossKills + (enemy.isBoss ? 1 : 0), eliteKills: state.stats.eliteKills + (enemy.isElite ? 1 : 0) },
          lastNotice: { id: 'ult-' + now, text: '⚡ УЛЬТ! ×3 награда', color: '#fbbf24', emoji: '⚡' },
        });
        return true;
      },

      clearLastNotice: () => set({ lastNotice: null }),

      // ========== АВТО-БОЙ ==========

      spawnEnemy: () => {
        const state = get();
        if (state.battle.currentEnemy) return;
        set({
          battle: {
            ...state.battle,
            currentEnemy: makeEnemy(state.battle.enemiesKilled, state.events.demonInvasionUntil),
          },
        });
      },

      battleTick: (now) => {
        const state = get();
        if (!state.battle.currentEnemy) {
          // спавним нового
          set({
            battle: {
              ...state.battle,
              currentEnemy: makeEnemy(state.battle.enemiesKilled, state.events.demonInvasionUntil),
              lastAttackAt: now,
            },
          });
          return;
        }
        const interval = state.computeAttackIntervalMs();
        if (now - state.battle.lastAttackAt < interval) return;

        const heroStats = state.computeHeroStats();
        const enemy = state.battle.currentEnemy!;
        const enemyTypeRef = ENEMY_TYPES.find((e) => e.id === enemy.typeId)!;

        // ===== Навыки героя =====
        // случайным образом активируется один из открытых навыков
        let damage = heroStats.attack;
        let moneyMult = 1;
        let keyChanceMult = 1;
        let instantKill = false;
        let activeSkill: { emoji: string; name: string; color: string } | null = null;
        for (const skill of HERO_SKILLS) {
          if (state.battle.heroLevel < skill.unlockLevel) continue;
          if (Math.random() < skill.triggerChance) {
            if (skill.id === "power_strike") {
              damage = Math.round(damage * skill.effectMult);
              activeSkill = { emoji: skill.emoji, name: skill.name, color: skill.color };
              break;
            } else if (skill.id === "vampirism") {
              moneyMult = skill.effectMult;
              activeSkill = { emoji: skill.emoji, name: skill.name, color: skill.color };
              break;
            } else if (skill.id === "critical") {
              damage = Math.round(damage * skill.effectMult);
              activeSkill = { emoji: skill.emoji, name: skill.name, color: skill.color };
              break;
            } else if (skill.id === "chain_lightning") {
              // мгновенное убийство только если HP врага < 30%
              if (enemy.hp / enemy.maxHp < 0.3) {
                instantKill = true;
                activeSkill = { emoji: skill.emoji, name: skill.name, color: skill.color };
                break;
              }
            } else if (skill.id === "mass_attack") {
              damage = Math.round(damage * skill.effectMult);
              keyChanceMult = 2;
              activeSkill = { emoji: skill.emoji, name: skill.name, color: skill.color };
              break;
            }
          }
        }

        const newHp = instantKill ? 0 : enemy.hp - damage;

        if (newHp > 0) {
          // враг выжил — уменьшаем hp + враг наносит ответный магический урон герою
          // Магический контратака: враг всегда наносит свой magDamage
          // Урон уменьшается magDefense героя: netDmg = magDamage * (1 - magDefense)
          const heroStats = computeHeroStatsFn(state.equipped, state.battle.heroLevel);
          // Фазы босса — на основе % HP выбираем множитель атаки
          let phaseMult = 1;
          if (enemy.isFloorBoss) {
            const hpPct = (enemy.hp / enemy.maxHp) * 100;
            const phase = BOSS_PHASES.filter((p) => hpPct <= p.hpThreshold).pop() ?? BOSS_PHASES[0];
            phaseMult = phase.attackMult;
          }
          const magDmgRaw = enemyTypeRef.magDamage * (enemy.isFloorBoss ? 3 * phaseMult : enemy.isBoss ? 2 : enemy.isElite ? 1.5 : 1);
          const magDmg = Math.max(0, Math.round(magDmgRaw * (1 - Math.min(0.9, heroStats.magDefense / 100))));
          let newHeroHp = Math.max(0, state.battle.heroHp - magDmg);
          // Если HP героя = 0 — "rage mode": регенерируем 30% HP
          // (не делаем game over — это кликер, не хардкорная RPG)
          if (newHeroHp === 0) {
            newHeroHp = Math.round(state.battle.heroMaxHp * 0.3);
          }
          // DoT эффекты: горение / кровотечение
          let dotDamage = 0;
          if (enemy.burnUntil && enemy.burnUntil > now && enemy.burnDamage) {
            dotDamage += enemy.burnDamage;
          }
          if (enemy.bleedUntil && enemy.bleedUntil > now && enemy.bleedDamage) {
            dotDamage += enemy.bleedDamage;
          }
          const hpAfterDot = Math.max(0, newHp - dotDamage);
          if (hpAfterDot <= 0) {
            // враг умер от DoT — падаем в ветку "враг убит"
          } else {
            set({
              battle: {
                ...state.battle,
                currentEnemy: { ...enemy, hp: hpAfterDot },
                lastAttackAt: now,
                heroHp: newHeroHp,
              },
            });
            return;
          }
        }

        // враг убит — расчёт наград с учётом элиты/босса/этажа
        // Финальный босс этажа — ×10 награда + гарантированный ключ
        const enemyMult = enemy.isFloorBoss ? FLOOR_BOSS_REWARD_MULT : enemy.isBoss ? BOSS_REWARD_MULT : enemy.isElite ? ELITE_REWARD_MULT : 1;
        const floor = getCurrentFloor(state.battle.enemiesKilled);
        const fMult = floorRewardMult(floor);
        const pMult = calculatePrestigeMult(state.prestige.souls);
        // Вторжение демонов — ×5 к наградам
        const invasionMult = state.events.demonInvasionUntil > 0 && Date.now() < state.events.demonInvasionUntil ? EVENT_CONFIG.demonRewardMult : 1;
        // Престиж-перки: XP бусты (суммарный)
        const xpPerkMult = state.prestigePerks.includes("xp_boost_2") ? 1.25 : state.prestigePerks.includes("xp_boost_1") ? 1.10 : 1.0;
        const xpGain = Math.round(enemyTypeRef.xpReward * enemyMult * fMult * pMult * invasionMult * xpPerkMult);
        const moneyGain = Math.round(randInt(enemyTypeRef.moneyReward[0], enemyTypeRef.moneyReward[1]) * enemyMult * fMult * moneyMult * pMult * invasionMult);
        // шанс ключа: финальный босс 100%, босс 50%, элита 2x, иначе базовый
        const baseKeyChance = enemyTypeRef.keyDropChance;
        const keyChance = enemy.isFloorBoss ? FLOOR_BOSS_KEY_CHANCE : (enemy.isBoss ? BOSS_KEY_DROP_CHANCE : enemy.isElite ? baseKeyChance * 2 : baseKeyChance) * keyChanceMult;
        const keyDrop = Math.random() < keyChance;
        // Редкость ключа для финального босса — silver/golden
        const keyRarity: KeyRarity = enemy.isFloorBoss ? (Math.random() < 0.5 ? "golden" : "silver") : enemy.isBoss ? "silver" : enemy.isElite ? "bronze" : "rusty";

        // leveling
        let level = state.battle.heroLevel;
        let xp = state.battle.heroXp + xpGain;
        let xpNext = state.battle.heroXpNext;
        let leveled = false;
        while (xp >= xpNext) {
          xp -= xpNext;
          level++;
          xpNext = xpForLevel(level);
          leveled = true;
        }

        const newKeys = keyDrop
          ? { ...state.keys, [keyRarity]: state.keys[keyRarity] + 1 }
          : state.keys;

        const newEnemiesKilled = state.battle.enemiesKilled + 1;
        const newBossKills = state.stats.bossKills + (enemy.isBoss ? 1 : 0);
        const newEliteKills = state.stats.eliteKills + (enemy.isElite ? 1 : 0);

        set({
          keys: newKeys,
          money: state.money + moneyGain,
          battle: {
            ...state.battle,
            currentEnemy: makeEnemy(newEnemiesKilled, state.events.demonInvasionUntil),
            heroLevel: level,
            heroXp: xp,
            heroXpNext: xpNext,
            enemiesKilled: newEnemiesKilled,
            lastAttackAt: now,
            lastReward: {
              xp: xpGain,
              money: moneyGain,
              key: keyDrop,
              enemyName: (enemy.isBoss ? "БОСС " : enemy.isElite ? "ЭЛИТА " : "") + enemyTypeRef.name,
            },
          },
          stats: {
            ...state.stats,
            enemiesKilled: newEnemiesKilled,
            heroLevel: level,
            moneyEarned: state.stats.moneyEarned + moneyGain,
            bossKills: newBossKills,
            eliteKills: newEliteKills,
          },
          lastNotice: activeSkill
            ? {
                id: `skill-${now}`,
                text: `${activeSkill.emoji} ${activeSkill.name}!`,
                color: activeSkill.color,
                emoji: activeSkill.emoji,
              }
            : state.lastNotice,
        });
        void leveled;
      },

      // === НОВОЕ: Ручной клик по монстру ===
      // Игрок кликает на врага — наносит физический урон от attack героя.
      // Не зависит от cooldown авто-атаки — самостоятельный источник урона.
      // Combo-клики (несколько подряд) усиливают урон до ×3.
      // Критический клик (зависит от luck) — ×2 урон.
      manualHitEnemy: () => {
        const state = get();
        const enemy = state.battle.currentEnemy;
        if (!enemy) return { damage: 0, killed: false, combo: 0, crit: false };
        const now = Date.now();
        // Cooldown — не чаще чем раз в MANUAL_HIT_COOLDOWN_MS
        if (now - state.battle.lastManualHitAt < MANUAL_HIT_COOLDOWN_MS) {
          return { damage: 0, killed: false, combo: state.battle.manualHitCombo, crit: false };
        }
        const heroStats = computeHeroStatsFn(state.equipped, state.battle.heroLevel);
        // Combo — если кликали недавно, увеличиваем комбо
        const inComboWindow = (now - state.battle.lastManualHitAt) < MANUAL_HIT_COMBO_WINDOW_MS + MANUAL_HIT_COOLDOWN_MS;
        const newCombo = inComboWindow ? state.battle.manualHitCombo + 1 : 1;
        const comboMult = Math.min(MANUAL_HIT_MAX_COMBO_MULT, 1 + (newCombo - 1) * MANUAL_HIT_COMBO_BONUS);
        // Крит-клик — зависит от luck
        const critChance = Math.min(0.5, 0.1 + heroStats.luck * 0.003);
        const isCrit = Math.random() < critChance;
        const critMult = isCrit ? 2 : 1;
        const damage = Math.max(1, Math.round(heroStats.attack * 0.5 * comboMult * critMult));
        const newHp = enemy.hp - damage;
        const killed = newHp <= 0;
        if (killed) {
          // Используем логику battleTick для награды — вызовем его с now = Date.now()
          // Сначала выставим HP врага в 0, потом battleTick() обработает смерть
          set({
            battle: {
              ...state.battle,
              currentEnemy: { ...enemy, hp: 0 },
              lastManualHitAt: now,
              manualHitCombo: 0,
              manualHits: state.battle.manualHits + 1,
            },
          });
          // Принудительно вызываем battleTick с now, чтобы он зачислил награду
          // Но если cooldown ещё не прошёл — battleTick не сработает. Поэтому
          // вызываем через setState со сбросом lastAttackAt:
          useGameStore.setState({
            battle: { ...useGameStore.getState().battle, lastAttackAt: 0 },
          });
          get().battleTick(now);
        } else {
          set({
            battle: {
              ...state.battle,
              currentEnemy: { ...enemy, hp: newHp },
              lastManualHitAt: now,
              manualHitCombo: newCombo,
              manualHits: state.battle.manualHits + 1,
            },
          });
        }
        return { damage, killed, combo: newCombo, crit: isCrit };
      },

      // === НОВОЕ: Каст заклинания ===
      // Применяет эффект заклинания к текущему врагу.
      // Тратит ману (или HP для blood-магии), имеет cooldown.
      castSpell: (spellId) => {
        const state = get();
        const spell = SPELL_BY_ID[spellId];
        if (!spell) return false;
        // Проверка уровня героя
        if (state.battle.heroLevel < spell.unlockLevel) return false;
        // Проверка наличия врага
        const enemy = state.battle.currentEnemy;
        if (!enemy) return false;
        const now = Date.now();
        // Проверка cooldown
        const cooldownUntil = state.battle.spellCooldowns[spellId] ?? 0;
        if (now < cooldownUntil) return false;
        // Проверка ресурса и списание
        let newMana = state.battle.mana;
        let newHeroHpPre = state.battle.heroHp;
        if (spell.id === "blood") {
          if (state.battle.heroHp <= 20) return false;
          newHeroHpPre = state.battle.heroHp - 15;
        } else {
          if (state.battle.mana < spell.manaCost) return false;
          newMana = state.battle.mana - spell.manaCost;
        }
        // Расчёт урона
        const heroStats = computeHeroStatsFn(state.equipped, state.battle.heroLevel);
        const enemyTypeRef = ENEMY_TYPES.find((e) => e.id === enemy.typeId)!;
        let damage = Math.round(heroStats.magPower * spell.damageMult);
        if (enemyTypeRef.weakness === spell.id) damage = Math.round(damage * WEAKNESS_MULT);
        const effMagDef = Math.min(0.9, enemyTypeRef.magDefense + (enemy.tempMagDefBonus ?? 0));
        damage = Math.max(1, Math.round(damage * (1 - effMagDef)));
        // Применяем эффекты
        const newEnemy: BattleEnemy = { ...enemy };
        let healAmount = 0;
        if (spell.effectType === "burn") {
          newEnemy.burnUntil = now + (spell.effectDurationMs ?? 0);
          newEnemy.burnDamage = Math.round(heroStats.magPower * (spell.effectValue ?? 1) * 0.5);
        } else if (spell.effectType === "freeze") {
          newEnemy.freezeUntil = now + (spell.effectDurationMs ?? 0);
        } else if (spell.effectType === "shock") {
          newEnemy.shockUntil = now + (spell.effectDurationMs ?? 0);
        } else if (spell.effectType === "bleed") {
          newEnemy.bleedUntil = now + (spell.effectDurationMs ?? 0);
          newEnemy.bleedDamage = Math.round(heroStats.magPower * (spell.effectValue ?? 1) * 0.4);
        } else if (spell.effectType === "instant" && spell.effectValue) {
          healAmount = Math.round(damage * spell.effectValue);
        }
        const newHp = Math.max(0, enemy.hp - damage);
        const killed = newHp <= 0;
        const newHeroHp = healAmount > 0
          ? Math.min(state.battle.heroMaxHp, newHeroHpPre + healAmount)
          : newHeroHpPre;
        const newCooldowns = { ...state.battle.spellCooldowns, [spellId]: now + spell.cooldownMs };
        if (killed) {
          set({
            battle: {
              ...state.battle,
              mana: newMana,
              heroHp: newHeroHp,
              currentEnemy: { ...newEnemy, hp: 0 },
              spellCooldowns: newCooldowns,
              lastCastSpell: spellId,
              lastCastAt: now,
              lastAttackAt: 0,
            },
          });
          get().battleTick(now);
        } else {
          set({
            battle: {
              ...state.battle,
              mana: newMana,
              heroHp: newHeroHp,
              currentEnemy: { ...newEnemy, hp: newHp },
              spellCooldowns: newCooldowns,
              lastCastSpell: spellId,
              lastCastAt: now,
            },
          });
        }
        set({
          lastNotice: {
            id: `spell-${spellId}-${now}`,
            text: `${spell.emoji} ${spell.name}! −${damage} HP врага`,
            color: spell.color,
            emoji: spell.emoji,
          },
        });
        return true;
      },

      // === НОВОЕ: Регенерация маны и HP ===
      // Вызывается из главного game loop раз в секунду
      regenTick: (now) => {
        const state = get();
        const stats = computeHeroStatsFn(state.equipped, state.battle.heroLevel);
        const newMaxHp = stats.maxHp;
        const newMaxMana = MANA_BASE + state.battle.heroLevel * MANA_PER_LEVEL;
        const lastRegen = state.battle.lastRegenAt > 0 ? state.battle.lastRegenAt : now - 1000;
        const dtSec = Math.max(0, (now - lastRegen) / 1000);
        if (dtSec < 1) return;
        const hpRegen = Math.round(HP_REGEN_PER_SEC * dtSec);
        const manaRegen = Math.round(MANA_REGEN_PER_SEC * dtSec);
        const newHp = Math.min(newMaxHp, state.battle.heroHp + hpRegen);
        const newMana = Math.min(newMaxMana, state.battle.mana + manaRegen);
        if (newHp !== state.battle.heroHp || newMana !== state.battle.mana || newMaxHp !== state.battle.heroMaxHp || newMaxMana !== state.battle.maxMana) {
          set({
            battle: {
              ...state.battle,
              heroHp: newHp,
              heroMaxHp: newMaxHp,
              mana: newMana,
              maxMana: newMaxMana,
              lastRegenAt: now,
            },
          });
        } else {
          // Всё равно обновим lastRegenAt
          set({ battle: { ...state.battle, lastRegenAt: now } });
        }
      },

      resetGame: () =>
        set({
          keys: { ...initialKeys },
          money: 0,
          selectedKey: "rusty",
          luckBoost: null,
          chests: [],
          inventory: [],
          equipped: {},
          battle: {
            currentEnemy: null,
            heroLevel: 1,
            heroXp: 0,
            heroXpNext: xpForLevel(1),
            enemiesKilled: 0,
            lastAttackAt: 0,
            lastReward: null,
            heroHp: HERO_BASE.maxHp + 8,
            heroMaxHp: HERO_BASE.maxHp + 8,
            mana: MANA_BASE + MANA_PER_LEVEL,
            maxMana: MANA_BASE + MANA_PER_LEVEL,
            spellCooldowns: {},
            lastManualHitAt: 0,
            manualHitCombo: 0,
            lastCastSpell: null,
            lastCastAt: 0,
            manualHits: 0,
            lastRegenAt: 0,
          },
          lastDrop: null,
          lastNotice: null,
          prestige: { souls: 0, count: 0 },
          prestigePerks: [],
          wheel: { lastFreeSpinAt: 0, totalSpins: 0 },
          clickStream: { count: 0, windowStart: 0, bloodlustUntil: 0 },
          chargedClickUntil: 0,
          upgrades: {},
          events: { nextGoldenChest: Date.now() + 60_000, nextDemonInvasion: Date.now() + 600_000, demonInvasionUntil: 0 },
          combo: { count: 0, lastOpenAt: 0 },
          achievements: {},
          dailies: { date: todayStr(), quests: rollDailyQuests() },
          stats: {
            totalClicks: 0,
            chestsOpened: 0,
            itemsFound: 0,
            moneyEarned: 0,
            bestRarityFound: null,
            enemiesKilled: 0,
            heroLevel: 1,
            bossKills: 0,
            eliteKills: 0,
          },
        }),
    }),
    {
      name: "chest-thief-game-v6",
      version: 6,
      // Миграция: заполняем недостающие поля при загрузке старых сейвов
      migrate: (persistedState: any, version: number) => {
        const s = persistedState ?? {};
        // v3 → v4: добавлены bossKills, eliteKills, achievements, dailies, lastNotice, prestige
        if (!s.prestige) s.prestige = { souls: 0, count: 0 };
        if (!s.upgrades) s.upgrades = {};
        if (!s.combo) s.combo = { count: 0, lastOpenAt: 0 };
        if (s.ultCooldownUntil === undefined) s.ultCooldownUntil = 0;
        if (!s.events) s.events = { nextGoldenChest: Date.now() + 60_000, nextDemonInvasion: Date.now() + 600_000, demonInvasionUntil: 0 };
        if (s.stats) {
          s.stats.bossKills = s.stats.bossKills ?? 0;
          s.stats.eliteKills = s.stats.eliteKills ?? 0;
        }
        // v4 → v5: добавлены magPower, magDefense, maxHp в статы, heroHp/mana в battle
        if (s.battle) {
          if (s.battle.heroHp === undefined) s.battle.heroHp = 108;
          if (s.battle.heroMaxHp === undefined) s.battle.heroMaxHp = 108;
          if (s.battle.mana === undefined) s.battle.mana = 55;
          if (s.battle.maxMana === undefined) s.battle.maxMana = 55;
          if (!s.battle.spellCooldowns) s.battle.spellCooldowns = {};
          if (s.battle.lastManualHitAt === undefined) s.battle.lastManualHitAt = 0;
          if (s.battle.manualHitCombo === undefined) s.battle.manualHitCombo = 0;
          if (s.battle.lastCastSpell === undefined) s.battle.lastCastSpell = null;
          if (s.battle.lastCastAt === undefined) s.battle.lastCastAt = 0;
          if (s.battle.manualHits === undefined) s.battle.manualHits = 0;
          if (s.battle.lastRegenAt === undefined) s.battle.lastRegenAt = 0;
        }
        // v5 → v6: добавлены prestigePerks, wheel, clickStream, chargedClickUntil
        if (!s.prestigePerks) s.prestigePerks = [];
        if (!s.wheel) s.wheel = { lastFreeSpinAt: 0, totalSpins: 0 };
        if (!s.clickStream) s.clickStream = { count: 0, windowStart: 0, bloodlustUntil: 0 };
        if (s.chargedClickUntil === undefined) s.chargedClickUntil = 0;
        if (!s.achievements) s.achievements = {};
        if (!s.dailies) {
          s.dailies = { date: todayStr(), quests: rollDailyQuests() };
        } else if (s.dailies.date !== todayStr()) {
          // старый день — обновим квесты с baseline = текущее значение метрики
          const stats = s.stats ?? { totalClicks: 0, chestsOpened: 0, itemsFound: 0, moneyEarned: 0, enemiesKilled: 0, heroLevel: 1, bossKills: 0, eliteKills: 0 };
          s.dailies = {
            date: todayStr(),
            quests: rollDailyQuests().map((q) => {
              const def = DAILY_POOL.find((d) => d.id === q.id);
              if (!def) return q;
              const v = (stats as any)[def.metric === "clicks" ? "totalClicks" : def.metric === "heroLevel" ? "heroLevel" : def.metric] ?? 0;
              return { ...q, progress: v };
            }),
          };
        }
        // equipped items: добавляем set если отсутствует (старые сейвы)
        if (s.equipped) {
          for (const k of Object.keys(s.equipped)) {
            const item = s.equipped[k];
            if (item && item.set === undefined) item.set = null;
          }
        }
        // inventory stacks: добавляем set если отсутствует
        if (s.inventory) {
          for (const stack of s.inventory) {
            if (stack && stack.set === undefined) stack.set = null;
          }
        }
        return s;
      },
      partialize: (s) => ({
        keys: s.keys,
        money: s.money,
        selectedKey: s.selectedKey,
        luckBoost: s.luckBoost,
        inventory: s.inventory,
        equipped: s.equipped,
        battle: s.battle,
        stats: s.stats,
        achievements: s.achievements,
        dailies: s.dailies,
        prestige: s.prestige,
        prestigePerks: s.prestigePerks,
        wheel: s.wheel,
        upgrades: s.upgrades,
        events: s.events,
        combo: s.combo,
        clickStream: s.clickStream,
        ultCooldownUntil: s.ultCooldownUntil,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
        state?.resetDailiesIfNewDay();
      },
    },
  ),
);

export { RARITY_BY_ID };
