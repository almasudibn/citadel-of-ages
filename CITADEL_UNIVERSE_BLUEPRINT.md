# Citadel Universe — Reusable Asset Catalog & Spin-Off Game Blueprint

Gunakan file ini sebagai **konteks awal di percakapan baru** untuk membangun game baru (spin-off) dengan memanfaatkan seluruh aset studio 16-bit SNES/GBA yang sudah siap pakai dari proyek **Citadel of Ages**.

---

## 1. Lokasi Proyek & Direktori Aset
- **Root Proyek:** `/Users/tomradovandoehlers/.gemini/antigravity/scratch/citadel-of-ages`
- **GitHub Repo:** `https://github.com/almasudibn/citadel-of-ages.git`
- **Stack Teknis:** Phaser 3 + TypeScript + esbuild + Capacitor 9 (Android APK auto-build via GitHub Actions)
- **Ukuran Total Aset (`assets/`):** ~15 MB (sudah dioptimalkan khusus agar ringan & 60 FPS di Android kelas menengah seperti Redmi Note 11 Pro)

### Struktur Folder Aset
| Folder | Isi | Spesifikasi Teknis |
|---|---|---|
| `assets/sprites/sheets/` | **93 Spritesheet Karakter Beranimasi** | `256×192` PNG (`4×3` grid, `64×64`/frame): **Baris 0** (frame 0–3) = *Calm Breathing Idle* (terbang = kepakan sayap), **Baris 1** (frame 4–7) = *Attack*, **Baris 2** (frame 8–11) = *Subtle Post-Kill / Victory*. Semua unit pemain menghadap **kanan** (`facing right`). |
| `assets/sprites/` | **Ikon Unit, Bangunan, Prop & 21 VFX** | Ikon unit & bangunan statis: `144×144` PNG transparan. VFX: `512×128` PNG (`4×1` horizontal strip, `128×128`/frame). |
| `assets/maps/` | **10 Ilustrasi Peta Realistis** | `256×256` painterly isometric `.jpg` (~38 KB/file). |
| `assets/tiles/` | **7 Ubin Medan** | `grass.png`, `sand.png`, `volcanic.png`, `highland.png`, `road.png`, `water.png`, `bridge.png`. |
| `assets/audio/` | **5 BGM Kolosal Faksi** | Musik latar khas masing-masing faksi (Rome, Greece, Persia, Egypt, Nusantara) + Web Audio SFX & Ambience synthesizer di `src/audio.ts`. |

---

## 2. Katalog Lengkap Aset Siap Pakai

### A. 5 Peradaban (Factions)
- `rome` (Romawi — Centurion Maximus)
- `greece` (Yunani — Strategos Leonidas)
- `persia` (Persia — Shah Cyrus)
- `egypt` (Mesir — Pharaoh Ramses)
- `nusantara` (Majapahit — Mahapatih Gajah Mada)

### B. Unit Pemain Beranimasi (`*_sheet.png` + `*.png`)
1. **5 Commander:** `cmd_rome`, `cmd_greece`, `cmd_persia`, `cmd_egypt`, `cmd_nusantara`
2. **7 Kelas Inti × 5 Faksi (35 varian):**
   - `hoplite_<fac>` (+ stance statis `hoplite_<fac>_guard.png` & `hoplite_<fac>_hurt.png`)
   - `archer_<fac>`, `cavalry_<fac>`, `priestess_<fac>`, `war_elephant_<fac>`, `mobile_catapult_<fac>`, `sky_guardian_<fac>`
3. **4 Kelas Spesialis × 5 Faksi (20 varian — `rome` memakai nama dasar tanpa sufiks):**
   - `banner_bearer` / `banner_bearer_<greece|persia|egypt|nusantara>`
   - `royal_bodyguard` / `royal_bodyguard_<greece|persia|egypt|nusantara>`
   - `assassin` / `assassin_<greece|persia|egypt|nusantara>`
   - `sapper` / `sapper_<greece|persia|egypt|nusantara>`
4. **10 Unit Spesialis & Summon Universal:**
   - `sorceress`, `skeleton`, `crossbowman`, `berserker`, `alchemist`, `storm_mage`, `war_chariot`, `camel_archer`, `beastmaster`, `master_engineer`

### C. 23 Musuh & Boss Beranimasi (`*_sheet.png` + `*.png`)
- **9 Musuh Klasik:** `raider`, `enemy_archer`, `armoured_swordsman`, `raider_cavalry`, `enemy_shaman`, `battering_ram`, `sky_raider`, `raider_warlord` (Boss), `siege_warlord` (Boss)
- **14 Musuh Taktis Baru:** `enemy_necromancer`, `enemy_assassin`, `enemy_pyromancer`, `enemy_juggernaut`, `enemy_drummer`, `enemy_demolitionist`, `enemy_wyvern` (Flying Boss), `enemy_colossus` (Colossal Boss), `enemy_siege_tower`, `enemy_frost_witch`, `enemy_plague_archer`, `enemy_scythe_chariot`, `enemy_dark_herald`, `enemy_tunnel_sapper`

### D. Bangunan & Prop Medan Perang (`assets/sprites/*.png`)
- **5 Citadel Faksi:** `citadel_rome`, `citadel_greece`, `citadel_persia`, `citadel_egypt`, `citadel_nusantara` (+ `enemy_fortress`)
- **5 Great Wonders:** `wonder_rome`, `wonder_greece`, `wonder_persia`, `wonder_egypt`, `wonder_nusantara`
- **Menara Lv 1–3:** `watchtower`, `watchtower_lv3`, `ballista_tower`, `ballista_lv3`, `catapult_tower`, `catapult_lv3`
- **6 Bangunan Peta Remastered:** `village_mine`, `lumber_mill`, `barracks`, `enemy_camp`, `ancient_ruins`, `stone_gate`
- **5 Prop Papan Remastered:** `tombstone`, `wooden_barricade`, `barrel`, `relic_chest`, `spike_trap`

### E. 21 Animasi VFX 4-Frame (`assets/sprites/fx_*.png`, `512×128`)
`fx_arrow`, `fx_javelin`, `fx_boulder`, `fx_fireball`, `fx_magic_orb`, `fx_slash`, `fx_hit_blood`, `fx_explosion`, `fx_burn`, `fx_shield_block`, `fx_heal`, `fx_armour_break`, `fx_poison`, `fx_ice_freeze`, `fx_lightning`, `fx_necro_raise`, `fx_war_aura`, `fx_earthquake`, `fx_level_up`, `fx_spike_snap`, `fx_dust_step`

### F. 10 Ilustrasi Peta (`assets/maps/*.jpg`)
`river_crossing`, `mountain_pass`, `twin_roads`, `desert_oasis`, `imperial_siege`, `bronze_frontier`, `alpine_citadel`, `silvan_ambush`, `sultan_dunes`, `grand_empire`

---

## 3. 6 Ide Genre Game Spin-Off (Tanpa Perlu Buat Aset Baru)

1. **Citadel Auto-Chess (*Auto-Battler / Tactical Chess — ala TFT*):**
   - Beli unit di shop, gabungkan 3 unit identik (`★1 → ★2 → ★3`), aktifkan Sinergi 5 Faksi + Sinergi Kelas, susun formasi, dan saksikan pertempuran otomatis penuh VFX.
2. **Citadel Wars (*Side-Scrolling Tug-of-War — ala Age of War / Battle Cats*):**
   - Markas kiri vs kanan, kirim gelombang unit lintas 3 Era (`Bronze → Classical → Iron`), pasang menara di atas Citadel, dan picu *Commander Ultimate*.
3. **Citadel Clash (*Real-Time 2-Lane Card Battler — ala Clash Royale*):**
   - Pertarungan 3 menit di peta 2 jembatan (*River Crossing*), seret kartu unit & kartu spell (`Lightning`, `Fireball`, `Heal`, `Poison`) untuk menghancurkan menara & Citadel lawan.
4. **Citadel Empires (*Mini 4X Conquest — ala Polytopia*):**
   - Ekspansi kerajaan di peta acak berkabut (*Fog of War*), rebut sumber daya, riset teknologi, bangun *Great Wonder*, dan taklukkan 4 peradaban AI atau 6 pemain lokal Hotseat.
5. **Citadel Breach (*Roguelike Squad Tactics — ala Into the Breach / Slay the Spire*):**
   - Sesi cepat 5–10 menit di papan `8×8` dengan jalur bercabang (*Battle → Ruins → Shop → Boss*), kartu aksi taktis, dan promosi bercabang.
6. **Citadel Survivors (*Action Squad Horde Survivor — ala Vampire Survivors / Brotato*):**
   - Kendalikan **Commander** 1 jari sambil membawa formasi pengawal yang menembak otomatis ke ratusan gelombang musuh hingga Boss *Dread Wyvern* & *Siege Colossus*.

---

## 4. Template Prompt untuk Percakapan Baru
Cukup tempel file ini di percakapan baru lalu tambahkan pesan seperti:

> *"Baca `CITADEL_UNIVERSE_BLUEPRINT.md`. Buatkan proyek game baru berjudul **[Nama Game]** dengan genre **[Pilih 1–6 di atas]** menggunakan seluruh aset yang sudah ada di `/Users/tomradovandoehlers/.gemini/antigravity/scratch/citadel-of-ages/assets/` (salin aset yang dibutuhkan ke folder proyek baru di `/Users/tomradovandoehlers/.gemini/antigravity/scratch/<nama-proyek>`). Target performa 60 FPS di Android (Redmi Note 11 Pro) dengan Phaser 3 + TypeScript + Capacitor."*
