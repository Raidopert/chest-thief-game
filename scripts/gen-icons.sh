#!/bin/bash
# Генерация готических иконок предметов через z-ai image generation
# Все иконки в едином стиле dark gothic fantasy для использования в инвентаре

set -e
cd /home/z/my-project
mkdir -p public/icons/png

# Единый стиль для всех иконок
STYLE="gothic dark fantasy inventory icon, Diablo 2 style, ornate medieval, dark metallic with crimson accents, engraved runes, isolated on pure black background, centered composition, sharp pixel-art details, no shadows, no text"

# Функция генерации иконки
gen() {
  local name=$1
  local desc=$2
  if [ -f "public/icons/png/${name}.png" ]; then
    echo "  [skip] ${name} уже есть"
    return
  fi
  echo "  [gen] ${name}..."
  z-ai image -p "${desc}, ${STYLE}" -o "public/icons/png/${name}.png" -s 1024x1024 2>&1 | tail -1
}

echo "=== Генерация готических иконок ==="

# Оружие
gen sword "single two-handed longsword, vertical blade with crossguard and ruby pommel, ornate engraved fuller"
gen dagger "curved dagger with jagged edge, dark leather-wrapped handle, skull-shaped pommel"
gen staff "tall wooden staff with glowing purple crystal orb on top, carved runes along shaft"
gen hammer "war hammer with spiked rectangular head, iron handle with leather grip"
gen spear "long spear with barbed leaf-shaped blade, wooden shaft with iron cap"
gen axe "double-bladed battle axe with crescent moon blades, wooden haft wrapped in leather"
gen mace "spiked mace with round flanged head, iron handle with skull emblem"
gen bow "recurved gothic longbow with bone inlays, dark wood with crimson string"

# Щиты
gen shield "kite shield with heraldic cross emblem, iron rim with brass studs, battle-worn"

# Броня - голова
gen helmet "closed knight visor helmet with horns, gothic barbute style, dark steel"
gen crown "iron crown with five spikes and embedded rubies, royal gothic, ornate filigree"

# Броня - тело
gen armor "full plate cuirass with engraved chest emblem, pauldrons with spikes, dark steel"
gen cloak "tattered vampire cloak with high collar, dark crimson inner lining, bat-shaped clasp"

# Броня - пояс
gen belt "wide leather belt with golden skull buckle, hanging pouches, ornate gilded scrollwork"

# Броня - ноги
gen boots "armored knight boots with greaves and sabatons, spiked knee guards, dark steel"

# Аксессуары
gen amulet "gothic pendant necklace with crimson bloodstone, ornate silver chain, bat-wing frame"
gen ring "signet ring with carved skull emblem, dark metal band with runic engravings"
gen earring "gothic drop earring with blood-red teardrop gem, ornate silver filigree, bat motif"
gen bracelet "wide spiked bracelet with central embedded ruby, dark iron with gothic scrollwork"

# Артефакты
gen crystal "faceted purple crystal shard, glowing from within, magical aura, floating"
gen potion "round potion bottle with crimson liquid, ornate glass with cork stopper, gothic"
gen scroll "aged parchment scroll with dark red wax seal, gothic runes visible"
gen orb "floating mystical orb with swirling crimson energy, dark gothic pedestal"

# Дополнительные типы — спец предметы
gen relic "gothic reliquary with bone fragments visible, ornate gold and dark steel"
gen talisman "gothic talisman with protective runes, dark metal with embedded amethyst"

echo ""
echo "=== Готово! Сгенерировано иконок: ==="
ls public/icons/png/ | wc -l
ls public/icons/png/
