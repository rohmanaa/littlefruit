import { ASSET, ASSET_DIR } from './assets.js';
// Data statis game (tidak berubah saat main). Sumber kebenaran angka & konfigurasi.
export const STAGES = ['Benih','Kecambah','Tunas','Pohon Muda','Berkembang','Berbunga','Berbuah','Matang'];

export const FRUITS = [0,0,0,0,0,0,5,8];

export const AUTO = 0.02;

export const TAP = 0.8;

export const TAP_MAX = 20;

export const TAP_REGEN = 6000;

export const DRAIN = 0.08;

export const WATER = 35;

export const SOIL_DRAIN = 0;

export const SOIL_ADD = 40;

export const SOIL_CD = 5000;

export const FERT_MS = 60000;

export const FERT_MULT = 1.8;

export const TOOLS = [
    { id: 'can',     name: 'Penyiram Air', img: ASSET.tools_watering_can_flower, price: 600, fx: { water: 15 },  perk: 'Siram +50 air (biasa +35)' },
    { id: 'pruners', name: 'Gunting Kebun', img: ASSET.tools_pruners,           price: 500, fx: { prune: 1 },  perk: 'Pangkas hasil +4 apel' },
    { id: 'trowel',  name: 'Sekop',  img: ASSET.tools_trowel,  price: 400,  fx: { grow: .05 },  perk: 'Tumbuh sendiri +5%, gali lebih cepat' },
    { id: 'hoe',     name: 'Cangkul',       img: ASSET.tools_hoe,     price: 900,  fx: { drain: .1 },  perk: 'Air awet +10%' },
    { id: 'sickle',  name: 'Sabit',         img: ASSET.tools_sickle,  price: 800,  fx: { earn: .15 },  perk: 'Koin panen +15%' },
    { id: 'pickaxe', name: 'Beliung',       img: ASSET.tools_pickaxe, price: 700,  fx: { xp: .2 },     perk: 'XP panen +20%' },
    { id: 'fork',    name: 'Garpu Taman',   img: ASSET.tools_fork,    price: 450,  fx: { tap: 1000 },  perk: 'Tap pulih 1 detik lebih cepat' },
    { id: 'rake',    name: 'Garu',          img: ASSET.tools_rake,    price: 350,  fx: { water: 5 },   perk: 'Siram +5 air' },
    { id: 'axe',     name: 'Kapak',         img: ASSET.tools_axe,     price: 1200, fx: { grow: .1 },   perk: 'Tumbuh sendiri +10%' },
    { id: 'brush',   name: 'Sikat Kebun',   img: ASSET.tools_brush,   price: 300,  fx: { earn: .05 },  perk: 'Koin panen +5%' },
    { id: 'well',    name: 'Sumur Batu',     img: ASSET.tools_well,               gem: 12,    fx: { drain: .25 }, perk: 'Air awet +25%' },
    { id: 'lantern', name: 'Lentera Kebun',  img: ASSET.tools_lantern,            gem: 15,    fx: { grow: .1 },  perk: 'Tumbuh sendiri +10%' },
    { id: 'pest',    name: 'Anti Serangga',  img: ASSET.tools_pesticide_red,      price: 650, fx: { tough: 1 },  perk: 'Pohon tahan kering 5 menit (biasa 3)' },
    { id: 'scare',   name: 'Orang-orangan',  img: ASSET.tools_scarecrow,          price: 1000, fx: { yield: 1 }, perk: 'Hasil panen +1 apel', pos: [800, 1325, 120] },
  ];

export const TOOL_SLOTS = 6, DECOR_T = ['well', 'lantern', 'scare'];

export const WATER_M = { ok: 1, dry: 0.5, wilt: 0.15 };

export const SOIL_M  = { ok: 1, dry: 0.8, wilt: 0.5 };

export const HOME_AS = ASSET_DIR.apple_stages;

export const HOME_MAP = [1, 1, 2, 2, 3, 4, 5, 6];

export const HOME_W = { 1: 221, 2: 214, 3: 345, 4: 363, 5: 414, 6: 508 };

export const CARE_ON = false;

export const POTS = [
    { id: 'clay',    name: 'Pot Tanah Liat', price: 0,    perk: 'Pot awal',                    fx: {},                         care: { water: 1,  soil: 1,   fert: 1 } },
    { id: 'wood',    name: 'Pot Kayu',       price: 400,  perk: 'Tap maks +5',                 fx: { tap: 5 },                 care: { water: .9, soil: 1,   fert: 1 } },
    { id: 'basket',  name: 'Pot Anyaman',    price: 600,  perk: 'Tap maks +3',                 fx: { tap: 3 },                 care: { water: .9, soil: 1,   fert: 1 } },
    { id: 'stone',   name: 'Pot Batu',       price: 900,  perk: 'Tap pulih 15% lebih cepat',   fx: { regen: .15 },             care: { water: .8, soil: 1,   fert: 1 } },
    { id: 'cream',   name: 'Pot Bibit',      price: 1500, perk: 'XP panen +10%',               fx: { xp: .1 },                 care: { water: 1,  soil: .75, fert: 1 } },
    { id: 'pink',    name: 'Pot Bunga',      price: 2000, perk: 'XP panen +15%',               fx: { xp: .15 },                care: { water: 1,  soil: .75, fert: 1 } },
    { id: 'blue',    name: 'Pot Awan',       price: 2800, perk: 'Koin panen +10%',             fx: { earn: .1 },               care: { water: .7, soil: 1,   fert: 1 } },
    { id: 'pumpkin', name: 'Pot Labu',       price: 3800, perk: 'Koin panen +12%',             fx: { earn: .12 },              care: { water: .8, soil: 1,   fert: 1 } },
    { id: 'gold',    name: 'Pot Emas',       price: 6000, perk: 'Koin +15% & XP +10%',         fx: { earn: .15, xp: .1 },      care: { water: .7, soil: .7,  fert: 1 } },
    { id: 'magic',   name: 'Pot Ajaib',      gem: 25,     perk: 'Tumbuh +10% & pot berkilau',  fx: { grow: .1 },               care: { water: 1,  soil: 1,   fert: 1.5 } }
  ];

export const FERTS = [
    { id: 'fSoil',    type: 'soil',    name: 'Pupuk Kompos',       img: ASSET.fert_soil,    price: 120, give: 1, mult: 1.8, ms: 60000,  perk: 'Menambah kesuburan · tumbuh 1,8x, 1 menit' },
    { id: 'fLeaf',    type: 'leaf',    name: 'Pupuk Daun',         img: ASSET.fert_leaf,    price: 180, give: 1, mult: 1.5, ms: 120000, perk: 'Mempercepat pertumbuhan daun · 1,5x, 2 menit' },
    { id: 'fChicken', type: 'chicken', name: 'Pupuk Kotoran Ayam', img: ASSET.fert_chicken, price: 250, give: 1, mult: 2,   ms: 90000,  perk: 'Menambah nutrisi · 2x, 1,5 menit' },
    { id: 'fFish',    type: 'fish',    name: 'Pupuk Ikan',         img: ASSET.fert_fish,    price: 350, give: 1, mult: 2,   ms: 120000, perk: 'Memperkuat akar · 2x, 2 menit' },
    { id: 'fCow',     type: 'cow',     name: 'Pupuk Kotoran Sapi', img: ASSET.fert_cow,     price: 450, give: 1, mult: 2.5, ms: 60000,  perk: 'Memperbaiki kualitas tanah · 2,5x, 1 menit' },
    { id: 'fHoney',   type: 'honey',   name: 'Pupuk Madu',         img: ASSET.fert_honey,   gem: 4,    give: 1, mult: 1.5, ms: 120000, yield: 2, perk: 'Meningkatkan kualitas tanaman · +2 hasil panen' },
    { id: 'fFlower',  type: 'flower',  name: 'Pupuk Bunga',        img: ASSET.fert_flower,  price: 600, give: 1, mult: 3,   ms: 60000,  perk: 'Mempercepat pembungaan · 3x, 1 menit' },
    { id: 'fWater',   type: 'water',   name: 'Pupuk Hidrasi',      img: ASSET.fert_water,   price: 700, give: 1, mult: 1.5, ms: 600000, perk: 'Menjaga kelembapan · 1,5x, 10 menit' },
    { id: 'fFruit',   type: 'fruit',   name: 'Pupuk Buah',         img: ASSET.fert_fruit,   price: 900, give: 1, mult: 1,   ms: 60000,  yield: 3, perk: 'Meningkatkan hasil panen · +3 hasil panen' },
    { id: 'fBoost',   type: 'boost',   name: 'Growth Booster',     img: ASSET.fert_boost,   gem: 6,    give: 1, mult: 4,   ms: 120000, perk: 'Mempercepat waktu tumbuh · 4x, 2 menit' }
  ];

export const PK = ASSET_DIR.pack;

export const SEED_LV = { apel: 1, wortel: 2, tomat: 3, stroberi: 4, jagung: 6, semangka: 8 };

export const SEEDS = [
    { id: 'sApel', key: 'apel', name: 'Bibit Apel', img: PK + 'bag_apple.webp', price: 50, perk: 'Panen 8 apel', active: true },
    { id: 'sStroberi',  key: 'stroberi',  name: 'Bibit Stroberi',  img: PK + 'bag_strawberry.webp', price: 80,  perk: 'Panen 10 stroberi', active: true },
    { id: 'sSemangka',  key: 'semangka',  name: 'Bibit Semangka',  img: PK + 'bag_watermelon.webp', price: 150, perk: 'Panen 4 semangka',  active: true },
    { id: 'sWortel',    key: 'wortel',    name: 'Bibit Wortel',    img: PK + 'bag_carrot.webp',     price: 40,  perk: 'Panen 10 wortel',   active: true },
    { id: 'sTomat',     key: 'tomat',     name: 'Bibit Tomat',     img: PK + 'bag_tomato.webp',     price: 60,  perk: 'Panen 8 tomat',     active: true },
    { id: 'sJagung',    key: 'jagung',    name: 'Bibit Jagung',    img: PK + 'bag_corn.webp',       price: 90,  perk: 'Panen 6 jagung',    active: true },
  ];

export const aktifChip = `<span class="tagon"><img src="${ASSET.v2_kd_sprout}" alt=""><b>Aktif</b></span>`;

export const POTIONS = [
    { id: 'pGrow',   key: 'grow',   name: 'Ramuan Tumbuh', img: 'potions/pt_grow',   price: 300, perk: 'Tumbuh +15% di petak terpilih' },
    { id: 'pWater',  key: 'water',  name: 'Ramuan Air',    img: 'potions/pt_water',  price: 150, perk: 'Air petak terisi penuh' },
    { id: 'pFlower', key: 'flower', name: 'Ramuan Subur',  img: 'potions/pt_flower', price: 400, perk: 'Pupuk aktif 3 menit tanpa pupuk' },
    { id: 'pApple',  key: 'apple',  name: 'Ramuan Panen',  img: 'potions/pt_apple',  gem: 8,     perk: 'Hasil panen petak +3 apel' },
    { id: 'pGrape',  key: 'grape',  name: 'Ramuan Ilmu',   img: 'potions/pt_grape',  gem: 5,     perk: '+150 XP langsung' }
  ];

export const SH = ASSET_DIR.shop;

export const PACKS = [
    { head: 'Penawaran' },
    { id: 'bP1', ban: SH + 'ban_pemula.webp', hero: true, name: 'Paket Pemula', rp: 29000, once: true, give: { gold: 3000, gem: 50, ferts: { soil: 5 } }, perk: '3.000 Gold, 50 Gem, 5 Pupuk Tanah (1x beli)' },
    { id: 'bP2', ban: SH + 'ban_spesial.webp', name: 'Penawaran Spesial', gem: 80, give: { gold: 8000, ferts: { soil: 5 }, potions: { grow: 3, water: 3 } }, perk: '8.000 Gold, 5 Pupuk, 6 Ramuan' },
    { id: 'bP3', ban: SH + 'ban_diskon.webp', name: 'Diskon Terbatas', gem: 99, once: true, give: { gold: 20000 }, perk: '20.000 Gold, hemat (1x beli)' },
    { head: 'Beli Gold' },
    { id: 'gP1', amt: '1.000', tag: '', bonus: '', name: 'Kantong Koin', img: SH + 'gold_1.webp', gem: 10,  give: { gold: 1000 },  perk: '1.000 Gold' },
    { id: 'gP2', amt: '6.000', tag: 'Populer', bonus: '+20% lebih banyak', name: 'Tumpukan Koin', img: SH + 'gold_2.webp', gem: 50,  give: { gold: 6000 },  perk: '6.000 Gold, lebih hemat' },
    { id: 'gP3', amt: '15.000', tag: 'Terbaik', bonus: '+50% lebih banyak', name: 'Gunung Koin', img: SH + 'gold_3.webp', gem: 100, give: { gold: 15000 }, perk: '15.000 Gold, paling hemat' },
    { head: 'Beli Gem' },
    { id: 'mP1', amt: '60', tag: '', bonus: '', name: 'Segenggam Gem', img: SH + 'gem_1.webp', rp: 15000,  give: { gem: 60 },  perk: '60 Gem' },
    { id: 'mP2', amt: '330', tag: 'Populer', bonus: 'Bonus 10%', name: 'Kantong Gem',   img: SH + 'gem_2.webp', rp: 79000,  give: { gem: 330 }, perk: '330 Gem, bonus 10%' },
    { id: 'mP3', amt: '700', tag: 'Terbaik', bonus: 'Bonus 17%', name: 'Peti Gem',      img: SH + 'gem_3.webp', rp: 159000, give: { gem: 700 }, perk: '700 Gem, bonus 17%' }
  ];

export const FEAT = { id: 'bP4', feat: true, name: 'Paket Petani', gem: 150, give: { ferts: { soil: 5, fish: 5 }, potions: { water: 3 } }, perk: '5 Pupuk Tanah, 5 Pupuk Kristal, 3 Ramuan Air' };

export const SPECIAL_F = ['fBoost'];

export const DECOR_IDS = ['well', 'lantern', 'scare'];

export const BUY_TABS = [['bibit', 'Bibit', 'sprout'], ['pot', 'Pot', 'pot'], ['pupuk', 'Pupuk', 'fert'], ['alat', 'Alat', 'shovel'], ['dekor', 'Dekorasi', 'fence'], ['bahan', 'Bahan', 'bahan'], ['koin', 'Koin & Gem', 'coin'], ['lain', 'Lainnya', 'star']];

export const INGR = [
  { id: 'iTepung',  key: 'tepung',  name: 'Tepung',  img: 'src/assets/images/ingredients/tepung.webp',  price: 40, perk: 'Bahan dasar kue dan roti' },
  { id: 'iGula',    key: 'gula',    name: 'Gula',    img: 'src/assets/images/ingredients/gula.webp',    price: 30, perk: 'Pemanis untuk masakan' },
  { id: 'iTelur',   key: 'telur',   name: 'Telur',   img: 'src/assets/images/ingredients/telur.webp',   price: 25, perk: 'Pengikat adonan' },
  { id: 'iSusu',    key: 'susu',    name: 'Susu',    img: 'src/assets/images/ingredients/susu.webp',    price: 50, perk: 'Bahan krim dan kue' },
  { id: 'iMentega', key: 'mentega', name: 'Mentega', img: 'src/assets/images/ingredients/mentega.webp', price: 60, perk: 'Bikin masakan gurih' }
];

export const SELL_TABS = [['tas', 'Tas', 'sprout'], ['kulkas', 'Kulkas', 'scale']];

export const SHIC = ASSET_DIR.shop_ic, SH_PAGE = 6;

export const IV = ASSET_DIR.inv;

export const GIFTS = [
    { id: 'gDaily',  cat: 'paket',   name: 'Hadiah Harian',  img: ASSET.v2_tg_gift, give: { gold: 300, ferts: { soil: 1 } },                  perk: 'Hadiah login harian' },
    { id: 'gQuest',  cat: 'paket',   name: 'Hadiah Misi',    img: ASSET.v2_tg_gift, give: { gold: 500, potions: { water: 1 } },               perk: 'Hadiah menyelesaikan misi' },
    { id: 'gPetani', cat: 'paket',   name: 'Paket Petani',   img: ASSET.v2_ft_pack, give: { ferts: { soil: 5, fish: 5 }, potions: { water: 3 } }, perk: 'Paket pupuk & ramuan' },
    { id: 'gChest',  cat: 'paket',   name: 'Peti Hadiah',    img: ASSET.daily_chest_red, give: { gold: 500, gem: 10, ferts: { soil: 2 }, potions: { water: 1 } }, perk: 'Peti dari Daily Reward' },
    { id: 'gSpec',   cat: 'spesial', name: 'Peti Spesial', img: SH + 'ic_spesial.webp', give: { gem: 20, ferts: { boost: 1 } },              perk: 'Hadiah event spesial' }
  ];

export const FRESH_MS = 30 * 60000, ROT_MS = 60 * 60000, WILT_PRICE = .6;

export const FR_X = 6, FR_CAP = 30;

export const INV_PER = 12, RAK_PER = 6;

export const RAK = { w: 1438, h: 2576, cx: [430, 1015], floor: [975, 1460, 1925], sw: 500, sh: 420 };

export const EMPTY_TX = { kulkas: 'Kulkas masih kosong.<br>Pindahkan buah dari Tas agar awet.', tas: 'Tas kosong.<br>Panen apel untuk mengisinya.', alat: 'Belum punya alat.<br>Beli di Shop &gt; Alat.', pot: 'Belum punya pot.<br>Beli di Shop.' };

export const FROW = [31.4, 42.0, 53.0, 63.4, 73.2];

export const RAK_X = [[11.5, 36.5], [52.5, 36.5]], RAK_Y = [[21, 16.8], [41.5, 15.2], [59.8, 14.7]];

export const FR = ASSET_DIR.fruits, BTN = ASSET_DIR.btn;

export const RAR = { common: { n: 'Common', ic: 'ic_clover' }, uncommon: { n: 'Uncommon', ic: 'ic_crystal' }, rare: { n: 'Rare', ic: 'ic_gem' }, epic: { n: 'Epic', ic: 'ic_crown' } };

export const DEX = [
    { id: 'apple',       name: 'Apel',        tree: 'Apel',        rar: 'common',   grow: 83,  sell: 35,  desc: 'Buah favorit yang manis dan menyegarkan.' },
    { id: 'carrot',      name: 'Wortel',      tree: 'Wortel',      rar: 'common',   grow: 60,  sell: 25,  desc: 'Renyah, oranye, dan kaya vitamin A.' },
    { id: 'tomato',      name: 'Tomat',       tree: 'Tomat',       rar: 'common',   grow: 75,  sell: 35,  desc: 'Merah ranum, segar dimakan atau dimasak.' },
    { id: 'corn',        name: 'Jagung',      tree: 'Jagung',      rar: 'uncommon', grow: 95,  sell: 50,  desc: 'Biji kuning manis dalam kelobot hijau.' },
    { id: 'banana',      name: 'Pisang',      tree: 'Pisang',      rar: 'common',   grow: 90,  sell: 30,  desc: 'Manis, lembut, dan penuh energi.' },
    { id: 'orange',      name: 'Jeruk',       tree: 'Jeruk',       rar: 'common',   grow: 100, sell: 40,  desc: 'Segar dengan vitamin C yang melimpah.' },
    { id: 'lemon',       name: 'Lemon',       tree: 'Lemon',       rar: 'common',   grow: 105, sell: 45,  desc: 'Asam menyegarkan, cocok untuk minuman.' },
    { id: 'lime',        name: 'Jeruk Nipis', tree: 'Jeruk Nipis', rar: 'common',   grow: 110, sell: 45,  desc: 'Kecil, hijau, dan sangat segar.' },
    { id: 'strawberry',  name: 'Stroberi',    tree: 'Stroberi',    rar: 'uncommon', grow: 150, sell: 70,  desc: 'Merah mungil dengan rasa manis asam.' },
    { id: 'grape',       name: 'Anggur',      tree: 'Anggur',      rar: 'uncommon', grow: 160, sell: 75,  desc: 'Bergerombol manis, enak dimakan langsung.' },
    { id: 'peach',       name: 'Persik',      tree: 'Persik',      rar: 'uncommon', grow: 165, sell: 80,  desc: 'Lembut, harum, dan berair.' },
    { id: 'cherry',      name: 'Ceri',        tree: 'Ceri',        rar: 'uncommon', grow: 170, sell: 85,  desc: 'Mungil merah mengilap, selalu berpasangan.' },
    { id: 'blueberry',   name: 'Blueberry',   tree: 'Blueberry',   rar: 'uncommon', grow: 180, sell: 90,  desc: 'Bulat biru kecil yang kaya antioksidan.' },
    { id: 'mango',       name: 'Mangga',      tree: 'Mangga',      rar: 'rare',     grow: 240, sell: 140, desc: 'Raja buah tropis yang manis dan harum.' },
    { id: 'watermelon',  name: 'Semangka',    tree: 'Semangka',    rar: 'rare',     grow: 250, sell: 150, desc: 'Besar, merah, dan penuh air.' },
    { id: 'pineapple',   name: 'Nanas',       tree: 'Nanas',       rar: 'rare',     grow: 260, sell: 160, desc: 'Bermahkota daun, manis asam tropis.' },
    { id: 'kiwi',        name: 'Kiwi',        tree: 'Kiwi',        rar: 'rare',     grow: 270, sell: 170, desc: 'Kulit cokelat berbulu, isi hijau segar.' },
    { id: 'pomegranate', name: 'Delima',      tree: 'Delima',      rar: 'rare',     grow: 280, sell: 180, desc: 'Berisi butiran merah yang berkilau.' },
    { id: 'durian',      name: 'Durian',      tree: 'Durian',      rar: 'epic',     grow: 360, sell: 300, desc: 'Berduri, beraroma kuat, dijuluki raja buah.' },
    { id: 'mangosteen',  name: 'Manggis',     tree: 'Manggis',     rar: 'epic',     grow: 380, sell: 340, desc: 'Ratu buah dengan isi putih yang lembut.' },
    { id: 'dragonfruit', name: 'Buah Naga',   tree: 'Buah Naga',   rar: 'epic',     grow: 400, sell: 400, desc: 'Merah muda mencolok dengan biji hitam kecil.' }
  ];

export const ROUTE = { Home: 'home', Peta: 'peta', Rawat: 'rawat', Inventori: 'inventori', Shop: 'shop' };

export const TAB_OF = Object.fromEntries(Object.entries(ROUTE).map(([k, v]) => [v, k]));

export const QI = ASSET_DIR.images, QV = QI;

export const QIC = { basket: QV + 'ui/icons/kd_basket.webp', can: QI + 'tools/tool_can.webp', seed: QV + 'ui/icons/kd_sprout.webp', soil: ASSET.fert_soil, apple: QI + 'fruits/apple.webp',
                shop: QV + 'nav/nv_ic_shop.webp', pot: QI + 'pots/pot_wood.webp', deco: QI + 'tools/lantern.webp', fence: QI + 'tools/fence.webp', gift: QV + 'ui/tg/tg_gift.webp',
                book: QI + 'ui/ui_book.webp', cal: QI + 'icons/calendar.webp', cal7: QI + 'ui/btn/sq_cal_b.webp', tree: QI + 'crops/stage_5.webp', plot: QI + 'garden/rw_i_shovel.webp', target: QV + 'ui/tg/tg_apple.webp' };

export const QR = { gold: QV + 'hud/hd_coin.webp', gem: QV + 'hud/hd_gem.webp', soil: QI + 'fertilizers/soil.webp', seed: PK + 'bag_apple.webp', potion: QV + 'potions/pt_grow.webp', xp: QI + 'ui/bars/res_star.webp' };

export const QRN = { gold: 'Gold', gem: 'Gem', soil: 'Pupuk Kompos', seed: 'Bibit Apel', potion: 'Ramuan Tumbuh', xp: 'XP' };

export const QBONUS = { harian: { gem: 20, gold: 300 }, mingguan: { gem: 50, gold: 1000, soil: 2 }, event: { gem: 80, potion: 2, gold: 800 } };

export const QHEAD = { harian: { ic: 'cal', n: 'Harian' }, mingguan: { ic: 'cal7', n: 'Mingguan' }, event: { ic: 'basket', n: 'Event' } };

export const ROM = ['I', 'II', 'III', 'IV', 'V'];

export const ASTG = [ { gold: 100, xp: 20, chest: 1 }, { gold: 250, xp: 40, soil: 1, chest: 1 }, { gold: 500, gem: 10, chest: 1 }, { gold: 1000, gem: 20, chest: 2 }, { gold: 3000, gem: 50, chest: 3 } ];

export const ACAT = { plant: 'Berkebun', harvest: 'Panen Buah', koleksi: 'Koleksi', ekonomi: 'Ekonomi', jelajah: 'Eksplorasi' };

export const ACAT_GIFT = { gem: 100, gold: 2000 };

export const ACI = Object.assign({}, QIC, { prune: QI + 'tools/pruners.webp', map: QV + 'nav/nv_ic_map.webp', gold: QV + 'hud/hd_coin.webp', crown: QV + 'ui/sd/sd_ic_crown.webp' });

export const ACHEST = QI + 'daily/chest_red.webp';

export const DI = ASSET_DIR.images, DKEY = 'lf_daily';

export const DIT = {
    gold:  { n: 'Gold',        img: DI + 'hud/hd_coin.webp',        d: 'Mata uang untuk membeli bibit, pupuk, dan alat di Toko.' },
    gem:   { n: 'Gem',         img: DI + 'hud/hd_gem.webp',         d: 'Mata uang langka untuk item spesial di Toko.' },
    seed:  { n: 'Bibit Apel',  img: PK + 'bag_apple.webp',    d: 'Bibit untuk ditanam di petak kebun (menu Rawat).' },
    can:   { n: 'Penyiram',    img: DI + 'tools/tool_can.webp',          d: 'Alat untuk menyiram tanaman di kebunmu. Siram jadi +50 air.' },
    chest: { n: 'Peti Hadiah', img: DI + 'daily/chest_red.webp',   d: 'Masuk ke Inventori. Buka untuk mendapat Gold, Gem, pupuk, dan ramuan.' }
  };

export const DAYS = [ { gold: 200 }, { gem: 10 }, { seed: 2 }, { can: 1 }, { gold: 300 }, { seed: 3 }, { chest: 1 }, { gem: 20 }, { seed: 3 }, { chest: 1 } ];

export const DMILE = [ { gold: 500, gem: 20 }, { gem: 40, chest: 1 }, { gold: 2000, chest: 2 }, { gem: 100, chest: 3 } ];

export const KIT = ASSET_DIR.kit;

export const WORLDS = [
    { n: '??? Biome', cx: 170, cy: 300, lv: 56, x: 170, y: 330, d: 'Wilayah misterius yang diselimuti awan gelap dan penuh rahasia.' },
    { n: 'Volcanic', cx: 515, cy: 300, lv: 51, x: 515, y: 330, d: 'Pulau gunung berapi dengan buah berapi yang sangat langka.' },
    { n: 'Pale Garden', cx: 740, cy: 520, lv: 46, x: 715, y: 570, d: 'Taman misterius berbunga ungu dengan kristal yang bercahaya.' },
    { n: 'Dappled Forest', cx: 410, cy: 590, lv: 36, x: 410, y: 590, d: 'Hutan musim gugur berdaun emas dengan panen berlimpah.' },
    { n: 'Sakura', cx: 160, cy: 700, lv: 31, x: 150, y: 740, d: 'Area spesial dengan buah langka dan tanaman unik.' },
    { n: 'Mangrove', cx: 690, cy: 770, lv: 41, x: 690, y: 770, d: 'Rawa bakau dengan akar raksasa dan buah dari air.' },
    { n: 'Snow', cx: 430, cy: 890, lv: 26, x: 430, y: 890, d: 'Dataran bersalju dengan kristal es dan buah beku.' },
    { n: 'Desert', cx: 205, cy: 1080, lv: 21, x: 210, y: 1100, d: 'Gurun luas dengan kaktus dan buah yang tahan panas.' },
    { n: 'Mushroom', cx: 640, cy: 1090, lv: 16, x: 640, y: 1090, d: 'Taman jamur raksasa penuh warna dengan buah ajaib.' },
    { n: 'Forest', cx: 405, cy: 1365, lv: 6, x: 410, y: 1370, d: 'Hutan pinus yang rindang dengan kayu dan buah hutan.' },
    { n: 'Jungle', cx: 695, cy: 1385, lv: 11, x: 690, y: 1370, d: 'Hutan tropis lebat dengan air terjun dan buah eksotis.' },
    { n: 'Grassland', cx: 175, cy: 1460, lv: 1, x: 150, y: 1395, open: true, d: 'Area perkebunan apel yang subur dengan hasil buah melimpah.' }
  ];

export const mk2 = (n, lv, lx, ly, cx, cy, d) => ({ n, lv, x: lx, y: ly - 42, cx, cy, d });

export const DUNIA = [
    { bg: ASSET.v2_bg_peta, mw: 887, mh: 1774, sy: .888, old: true, worlds: WORLDS },
    { bg: ASSET.v2_bg_peta2, mw: 941, mh: 1672, sy: 1, worlds: [
      mk2('Beach', 60, 337, 1250, 300, 1310, 'Pantai berpasir dengan pohon kelapa dan bintang laut yang berkilau.'),
      mk2('Coral Reef', 65, 670, 1105, 680, 1160, 'Terumbu karang warna-warni dengan gelembung air dan buah laut langka.'),
      mk2('Savanna', 70, 284, 982, 250, 1030, 'Padang savana kuning dengan pohon baobab raksasa dan buah tahan kering.'),
      mk2('Canyon', 75, 664, 851, 690, 890, 'Ngarai batu merah dengan kaktus berduri dan buah tahan panas.'),
      mk2('Highland', 80, 301, 709, 270, 740, 'Dataran tinggi berbatu dengan air terjun dan buah pegunungan yang segar.'),
      mk2('Crystal Cave', 85, 661, 578, 680, 630, 'Gua kristal ungu yang berkilau dengan buah bercahaya.'),
      mk2('Frozen Land', 90, 306, 438, 290, 480, 'Tanah bersalju dengan pinus beku dan kristal es.'),
      mk2('Cloud Isle', 95, 616, 322, 610, 340, 'Pulau melayang di atas awan dengan pelangi dan istana indah.') ] },
    { bg: ASSET.v2_bg_peta3, mw: 941, mh: 1672, sy: 1, worlds: [
      mk2('Lavender Field', 85, 294, 1235, 260, 1290, 'Ladang lavender harum dengan kincir angin dan pohon ungu.'),
      mk2('Tropical Bay', 90, 696, 1103, 690, 1140, 'Teluk tropis dengan air terjun, bunga warna-warni, dan buah eksotis.'),
      mk2('Autumn Valley', 95, 262, 943, 240, 980, 'Lembah musim gugur dengan pohon merah-emas dan buah manis.'),
      mk2('Glow Forest', 100, 681, 830, 690, 860, 'Hutan jamur raksasa yang bercahaya dengan buah ajaib.'),
      mk2('Ice Ridge', 105, 283, 688, 260, 710, 'Pegunungan es bersalju dengan kristal biru dan buah beku.'),
      mk2('Ancient Ruins', 110, 658, 575, 680, 620, 'Reruntuhan kuno dengan portal ungu yang menyimpan rahasia.'),
      mk2('Volcano Core', 115, 278, 428, 290, 450, 'Inti gunung berapi dengan lava menyala dan buah berapi langka.'),
      mk2('Mystic Grove', 120, 651, 332, 650, 360, 'Hutan mistis dengan pohon ungu raksasa dan kristal bercahaya.') ] },
    { bg: ASSET.v2_bg_peta4, mw: 941, mh: 1672, sy: 1, worlds: [
      mk2('Ancient Grove', 115, 300, 1250, 260, 1270, 'Hutan kuno dengan puing batu berlumut dan air terjun tersembunyi.'),
      mk2('Frozen Cave', 120, 689, 1110, 700, 1130, 'Gua es biru dengan kristal raksasa dan cahaya misterius.'),
      mk2('Luminous Woods', 125, 291, 975, 240, 1010, 'Hutan bercahaya dengan jamur raksasa dan lentera ajaib.'),
      mk2('Ember Forest', 130, 688, 853, 700, 880, 'Hutan bara berdaun merah muda dengan lentera menyala dan lava.'),
      mk2('Bone Valley', 135, 298, 715, 290, 740, 'Lembah tulang raksasa dengan fosil naga purba.'),
      mk2('Crystal Peak', 140, 689, 600, 700, 620, 'Puncak kristal emas yang berkilau dengan air terjun jernih.'),
      mk2('Shadow Castle', 145, 298, 492, 290, 500, 'Kastil bayangan ungu di bawah bulan purnama penuh kelelawar.'),
      mk2('Sky Realm', 150, 607, 362, 610, 380, 'Kerajaan langit dengan gerbang portal dan kristal melayang.') ] }
  ];

export const CHECK = '<i><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.6 4.6L19 7.5"/></svg></i>';

export const CX = [228, 460, 695, 215, 462, 710, 207, 465, 725, 195, 465, 742];

export const AS = ASSET_DIR.apple_stages;

export const SP = { sprout: ['@rawat_1', 92], bush: ['@rawat_2', 88], flower: ['@rawat_3', 126],
               fruit: ['@rawat_4', 127], ready: ['@rawat_5', 182], dead: ['garden/rw_t_dead', 130] };

export const CP = ASSET_DIR.crops, CK = 0.27;

export const CROPS = {
    apple:      { name: 'Apel',     seed: 'apel',     yield: 8,  spd: 1 },
    strawberry: { name: 'Stroberi', seed: 'stroberi', yield: 10, spd: .8, w: [339, 453, 537, 624, 721] },
    watermelon: { name: 'Semangka', seed: 'semangka', yield: 4,  spd: .6, w: [253, 376, 466, 574, 648] },
    carrot:     { name: 'Wortel',   seed: 'wortel',   yield: 10, spd: 1.3, w: [244, 321, 432, 449, 522] },
    tomato:     { name: 'Tomat',    seed: 'tomat',    yield: 8,  spd: 1.1, w: [260, 298, 398, 460, 548] },
    corn:       { name: 'Jagung',   seed: 'jagung',   yield: 6,  spd: .9, w: [238, 305, 341, 397, 535] }
  };

export const SI = { sprout: 0, bush: 1, flower: 2, fruit: 3, ready: 4 };

export const V2 = ASSET_DIR.v2;

export const PLK = [{ k: 'buy', price: 400 }, { k: 'buy', price: 900 }, null, { k: 'buy', price: 1800 }, { k: 'buy', price: 3500 }, { k: 'buy', price: 6000 },
    { k: 'area', area: 'Mushroom' }, { k: 'area', area: 'Desert' }, { k: 'area', area: 'Snow' }, { k: 'area', area: 'Sakura' }, { k: 'area', area: 'Dappled Forest' }, { k: 'area', area: 'Mangrove' }];

export const PREP = [null,
    { t: 'Gali tanah', h: 'Tap tombol Tangan', b: 'shovel', btn: 'bSekop' },
    { t: 'Masukkan bibit', h: 'Tap tombol Bibit', b: 'seed', btn: 'bBibit' },
    { t: 'Timbun tanah', h: 'Tap tombol Tangan', b: 'shovel', btn: 'bSekop' },
    { t: 'Ratakan tanah', h: 'Tap tombol Tangan', b: 'shovel', btn: 'bSekop' },
    { t: 'Beri pupuk', h: 'Tap tombol Pupuk', b: 'bag', btn: 'bPupuk' },
    { t: 'Beri air', h: 'Tap tombol Siram', b: 'water', btn: 'bSiram' }];

export const BUB = { cherry: ['garden/rw_b_cherry'], water: ['garden/rw_b_water'], shovel: ['garden/rw_b_empty', 'garden/rw_i_shovel'], seed: ['garden/rw_b_empty', 'garden/rw_i_seed'], bag: ['garden/rw_b_empty', 'garden/rw_i_bag'] };

export const ROWY = [688, 866, 1048, 1232];

export const SEEDS2 = [
    { id: 'apple',      crop: 'apple',      key: 'apel',     name: 'Bibit Apel',     img: PK + 'bag_apple.webp',      price: 50 },
    { id: 'strawberry', crop: 'strawberry', key: 'stroberi', name: 'Bibit Stroberi', img: PK + 'bag_strawberry.webp', price: 80 },
    { id: 'watermelon', crop: 'watermelon', key: 'semangka', name: 'Bibit Semangka', img: PK + 'bag_watermelon.webp', price: 150 },
    { id: 'carrot',     crop: 'carrot',     key: 'wortel',   name: 'Bibit Wortel',   img: PK + 'bag_carrot.webp',     price: 40 },
    { id: 'tomato',     crop: 'tomato',     key: 'tomat',    name: 'Bibit Tomat',    img: PK + 'bag_tomato.webp',     price: 60 },
    { id: 'corn',       crop: 'corn',       key: 'jagung',   name: 'Bibit Jagung',   img: PK + 'bag_corn.webp',       price: 90 },
  ];

export const SKEY = 'lf_save';

export const GATE = {
    quest:  { lv: 3,  n: 'Misi & Pencapaian', d: 'Selesaikan misi untuk hadiah.' },
    inv:    { flag: 'unlInv',  n: 'Inventori', d: 'Lihat semua barang dan bibitmu.', how: 'Panen pohon pertamamu untuk membuka kuncinya.' },
    shop:   { flag: 'unlShop', n: 'Shop', d: 'Beli bibit, pupuk, dan alat dengan koinmu.', how: 'Tanam bibit yang tersisa sampai habis untuk membukanya.' },
    pupuk:  { lv: 1,  n: 'Pupuk', d: 'Percepat pertumbuhan tanamanmu.' },
    koleksi:{ lv: 5,  n: 'Koleksi Buah', d: 'Catat buah yang pernah kamu panen.' },
    pangkas:{ lv: 6,  n: 'Pangkas', d: 'Tambah hasil panen dengan memangkas.' },
    cuaca:  { lv: 7,  n: 'Cuaca', d: 'Hujan, badai, dan cerah memengaruhi kebun.' },
    peta:   { lv: 8,  n: 'Peta Biome', d: 'Jelajahi pulau dan biome baru.' },
    house:  { flag: 'unlHouse', n: 'Rumah & Dapur', d: 'Masuk rumah dan memasak hasil kebunmu.', how: 'Capai Level 10, temukan kunci yang tersembunyi, lalu buka gemboknya.' },
  };

export const SKIP = ['busy'];

export const hadSave = !!localStorage.getItem(SKEY);

export const KEYSVG = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g stroke="#7a4a08" stroke-width="5" stroke-linejoin="round" fill="#ffc928"><circle cx="30" cy="38" r="22"/><path d="M46 52 L88 88 L96 80 L90 74 L96 68 L84 56 L76 62 L56 40 Z"/></g><circle cx="30" cy="38" r="9" fill="#fff6dc" stroke="#7a4a08" stroke-width="4"/></svg>');

export const FIRST_GIFT = { gold: 300, gem: 20, seed: 3 };


export const CUT = { biasa: { name: 'Ranting Biasa', img: 'src/assets/images/garden/greenhouse/g_1.webp' }, bagus: { name: 'Ranting Berkualitas', img: 'src/assets/images/garden/greenhouse/g_2.webp' }, emas: { name: 'Bibit Emas', img: 'src/assets/images/garden/greenhouse/e_3.webp' } };
