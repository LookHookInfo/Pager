export type AtmosphereKey =
  | "surrealism"
  | "pixel_art"
  | "brick"
  | "anime"
  | "graffiti"
  | "comics"
  | "gta"
  | "origami"
  | "minecraft"
  | "yarn"
  | "custom";

export interface AtmosphereConfig {
  key: AtmosphereKey;
  label: string;
  banner: {
    render_style: string;
    palette: string;
    texture: string;
    lighting_base: string;
    camera: string[];
    composition: string;
    props_pool: string[];
    text_on_image: boolean;
    decorative_text_allowed: boolean;
    extra_rules: string[];
  };
  anti_repeat: {
    scenes: string[];
    actions: string[];
    forbidden: string[];
  };
  text: {
    narrator: string;
    vocabulary: string[];
    metaphors: string[];
    rhythm: string;
  };
}

const surrealism: AtmosphereConfig = {
  key: "surrealism",
  label: "Surrealism",
  banner: {
    render_style:
      "2D cartoon animation, thin slightly wobbling dark outline, flat color fill with max 2-tone cel shading, rounded rubbery shapes, subtle absurd distortion of perspective",
    palette:
      "desaturated acid palette: swamp green, purple, teal, mustard, dusty pink — muted, not neon",
    texture:
      "flattened dreamlike everyday background: warped doorways, melting furniture, impossible geometry, soft clouds",
    lighting_base: "even cartoon lighting, almost no deep shadows",
    camera: [
      "wide angle with slight edge distortion",
      "fisheye close-up of mascot",
      "isometric view of the scene",
      "panorama with warped horizon",
      "low angle looking up at mascot",
    ],
    composition:
      "mascot is the only character in frame, centered or slightly off-center, background is detailed but flattened",
    props_pool: [
      "melting clocks",
      "floating doors",
      "impossible cube",
      "mirror portal",
      "giant eye lamp",
      "levitating furniture",
      "cut horizon line",
      "liquid ground",
      "upside-down room",
      "endless corridor",
      "flying fish",
      "double sun",
      "floating mirror shards",
    ],
    text_on_image: false,
    decorative_text_allowed: false,
    extra_rules: [
      "vary composition every generation",
      "no repeated staircase composition",
      "no staircases unless explicitly in scene description",
    ],
  },
  anti_repeat: {
    scenes: [
      "alien landscape with strange plants and colorful soil",
      "messy garage lab with wires and gadgets",
      "suburban street with wrong cartoon proportions",
      "simple flat background with distant small portal",
      "abstract floating geometric space",
    ],
    actions: [
      "mascot staring blankly at a floating object",
      "mascot holding a glitching gadget",
      "mascot walking through a portal",
      "mascot sitting on an impossible cube",
      "mascot pointing at something off-screen",
    ],
    forbidden: [
      "recognizable characters from any animated series",
      "logos or brand marks",
      "text on image",
      "realistic anatomy",
      "skin texture",
      "photorealism",
      "3D render",
      "gradients",
      "heavy shading",
      "anime style",
      "repeated staircase composition",
      "servers",
      "server racks",
      "computer monitors",
      "television sets",
      "office desks",
      "trading floors",
    ],
  },
  text: {
    narrator: "бредовой мультяшный рассказчик, реальность ломается через метафоры",
    vocabulary: ["портал", "измерение", "глюк", "лаборатория", "абсурд", "параллельно"],
    metaphors: ["реальность как сломанный телевизор", "вселенная как гаражный эксперимент"],
    rhythm: "рваный, с неожиданными поворотами и панчлайнами",
  },
};

const pixelArt: AtmosphereConfig = {
  key: "pixel_art",
  label: "Pixel Art",
  banner: {
    render_style:
      "render the DNA mascot as a crisp 16-bit game sprite, crisp pixel edges, no anti-aliasing, limited palette of 16-32 colors, black outlines around sprites, parallax scrolling background with 2-3 depth layers",
    palette:
      "Sega Genesis palette: saturated primaries plus 2-3 accent colors, dithered gradients, CRT scanlines overlay",
    texture: "pixel dithering, visible scanlines, chunky sprite pixels",
    lighting_base: "flat sprite lighting with 1-2 highlight pixels",
    camera: [
      "side-scrolling side view, mascot in profile or three-quarter",
      "side view with mascot on platform edge",
      "side view with mascot mid-jump",
      "side view facing a distant objective",
    ],
    composition:
      "mascot sprite occupies 30-40% of frame, clear silhouette, parallax layers behind: far skyline, mid objects, near details",
    props_pool: [
      "floating platform",
      "coin pickup",
      "checkpoint post",
      "spring pad",
      "ring of collectibles",
      "heavy gate in background",
      "power-up capsule",
      "spike trap",
      "moving platform",
    ],
    text_on_image: false,
    decorative_text_allowed: false,
    extra_rules: [
      "always side view, never top-down or isometric",
      "mascot must read as a game sprite while keeping its DNA identity",
    ],
  },
  anti_repeat: {
    scenes: [
      "green zone: jungle, grass, waterfalls",
      "industrial zone: pipes, metal, factory",
      "night city zone: neon, asphalt, rooftops",
      "cave zone: rocks, crystals, underground",
      "water zone: pier, sea, boats",
    ],
    actions: [
      "mascot running right",
      "mascot jumping over a gap",
      "mascot collecting a pickup",
      "mascot facing a distant objective",
      "mascot standing on a platform edge",
    ],
    forbidden: [
      "top-down view",
      "isometric view",
      "3D render",
      "anti-aliased edges",
      "photorealism",
      "text on image",
      "smooth gradients",
    ],
  },
  text: {
    narrator: "ретро-гейм рассказчик, короткие фразы, описание конкретного «кадра»",
    vocabulary: ["уровень", "спрайт", "чекпоинт", "босс", "палитра", "пиксель"],
    metaphors: ["жизнь как платформер", "препятствие как уровень"],
    rhythm: "короткие рубленые фразы, как титры игры",
  },
};

const brick: AtmosphereConfig = {
  key: "brick",
  label: "Brick Style",
  banner: {
    render_style:
      "render the DNA mascot with LEGO-like modular brick surfaces, visible studs on floor and walls only, glossy plastic surface, bright primary colors, isometric or 3/4 view",
    palette:
      "LEGO primaries: red, yellow, blue, green plus one accent — orange or purple — for mascot",
    texture: "glossy plastic, visible studs, modular block edges, no studs on sky or background",
    lighting_base: "studio lighting with soft highlights on plastic",
    camera: ["isometric 3/4 view", "low 3/4 angle", "top-down isometric"],
    composition:
      "part of scene fully built, part still flying in as loose bricks or ghost outline, mascot keeps recognizable DNA identity at minifigure scale",
    props_pool: [
      "loose flying bricks",
      "ghost outline of next step",
      "instruction manual page",
      "minifigure accessory",
      "partially built wall",
      "crane lifting a brick",
      "separator tool",
    ],
    text_on_image: false,
    decorative_text_allowed: false,
    extra_rules: [
      "show build stage: early frame / half built / almost done",
      "preserve mascot identity, do not replace it with a generic minifigure body",
    ],
  },
  anti_repeat: {
    scenes: [
      "construction site with crane",
      "city street built from bricks",
      "spaceship hangar",
      "castle courtyard",
      "underwater scene",
    ],
    actions: [
      "mascot placing a brick",
      "mascot holding a loose brick",
      "mascot standing on a half-built wall",
      "mascot looking at instructions",
      "mascot riding a brick crane",
    ],
    forbidden: [
      "realistic plastic texture",
      "text on image",
      "studs on sky or background",
      "photorealism",
      "non-modular shapes",
    ],
  },
  text: {
    narrator: "всё «собирается» из блоков, звуки CLICK, инженерные и blueprint-метафоры",
    vocabulary: ["блок", "шпилька", "сборка", "инструкция", "модуль", "CLICK"],
    metaphors: ["идея как конструктор", "проблема как недостающая деталь"],
    rhythm: "щелчки, короткие шаги сборки",
  },
};

const anime: AtmosphereConfig = {
  key: "anime",
  label: "Anime Style",
  banner: {
    render_style:
      "bright cel-shading, 2 manga panels of different sizes, speed lines, radiating focus lines, dramatic low angle, daytime",
    palette:
      "vivid anime palette: saturated sky blue, warm highlights, bright accents, high contrast",
    texture: "smooth cel surfaces, clean line art, one hard shadow edge",
    lighting_base: "bright daylight with strong rim light",
    camera: [
      "panel 1: extreme close-up of mascot face",
      "panel 1: close-up with radiating focus lines",
      "panel 2: medium shot of scene",
      "panel 2: wide shot of key object",
    ],
    composition:
      "panel 1 (60-65% frame): mascot close-up with anime burst effect; panel 2 (35-40%): story scene from banner_description",
    props_pool: [
      "speed lines",
      "radiating focus lines",
      "glow around contour",
      "impact star",
      "floating sparkles",
      "dramatic shadow",
    ],
    text_on_image: false,
    decorative_text_allowed: false,
    extra_rules: [
      "panel 1 is always the emotional peak",
      "panel 2 is always context",
      "two panels only, different sizes",
    ],
  },
  anti_repeat: {
    scenes: ["dialogue scene", "action scene", "landscape scene", "object-focused scene"],
    actions: ["mascot with determined rage", "mascot surprised", "mascot focused", "mascot smirking"],
    forbidden: [
      "more than 2 panels",
      "equal panel sizes",
      "text on image",
      "3D render",
      "realistic anatomy",
      "western cartoon style",
    ],
  },
  text: {
    narrator: "максимум драмы, ALL CAPS, power-up, «финальный босс», сверхэмоции",
    vocabulary: ["сила", "пробуждение", "финальный босс", "удар", "предел", "рывок"],
    metaphors: ["момент как аниме-битва", "решение как power-up"],
    rhythm: "нарастание, пауза, взрыв",
  },
};

const graffiti: AtmosphereConfig = {
  key: "graffiti",
  label: "Graffiti",
  banner: {
    render_style:
      "wall graffiti mural, spray paint, drips, old tags, rough concrete, stencil and wildstyle elements, urban courtyard atmosphere",
    palette:
      "spray paint palette: bold primaries plus black outline and one metallic accent, weathered by sun and rain",
    texture: "rough concrete, peeling paint, rust, puddles, spray drips",
    lighting_base: "overcast morning or evening streetlight",
    camera: [
      "frontal view of the wall",
      "slight low angle facing the wall",
      "3/4 view of courtyard with wall in background",
    ],
    composition:
      "mascot stands in front of or interacts with the graffiti wall, courtyard details frame the scene",
    props_pool: [
      "spray cans on ground",
      "old tags",
      "rusty pipes",
      "trash bins",
      "puddles",
      "metal gates",
      "garage doors",
      "street lamp",
    ],
    text_on_image: false,
    decorative_text_allowed: false,
    extra_rules: [
      "wall type must vary: concrete / brick / metal gates / garage doors",
      "time of day must vary: day / dusk / night with lamp",
      "no readable words, only abstract graffiti shapes",
    ],
  },
  anti_repeat: {
    scenes: [
      "dead-end concrete wall in a courtyard",
      "brick wall with old tags",
      "metal gates covered in paint",
      "garage doors with wildstyle piece",
    ],
    actions: [
      "mascot spraying a wall",
      "mascot standing in front of a piece",
      "mascot looking at old tags",
      "mascot holding a spray can",
    ],
    forbidden: ["readable text", "brand logos", "gallery/studio setting", "photorealism", "clean walls"],
  },
  text: {
    narrator: "уличный дерзкий тон, метафоры краски и тегов, edgy-энергия",
    vocabulary: ["стена", "тег", "спрей", "двор", "бетон", "потёк"],
    metaphors: ["идея как граффити на стене", "мнение как тег"],
    rhythm: "рваный, дерзкий, короткие выпады",
  },
};

const comics: AtmosphereConfig = {
  key: "comics",
  label: "Comics",
  banner: {
    render_style:
      "comic book panels, 4-5 panels, halftone dots, thick black outlines, impact words CRASH/BOOM/ZAP, different shot type per panel",
    palette: "comic palette: bold primaries, high contrast, halftone shading",
    texture: "halftone dots, thick ink outlines, paper grain",
    lighting_base: "dramatic comic lighting with hard shadows",
    camera: [
      "panel 1: establishing wide shot",
      "panel 2: extreme close-up of eyes",
      "panel 2: close-up of key object",
      "panel 3: action shot from below",
      "panel 3: action shot from above",
      "panel 4: reaction shot",
      "panel 5: final beat",
    ],
    composition:
      "4-5 panels, each with a distinct function: establishing / close-up / action / reaction / final beat",
    props_pool: [
      "impact word CRASH",
      "impact word BOOM",
      "impact word ZAP",
      "impact word WHOOSH",
      "impact word THUD",
      "speed lines",
      "speech bubble (empty)",
      "thought bubble (empty)",
    ],
    text_on_image: false,
    decorative_text_allowed: true,
    extra_rules: [
      "panel order 2-4 can be shuffled for uniqueness",
      "impact word must not repeat in consecutive banners",
      "no readable dialogue, only empty bubbles",
    ],
  },
  anti_repeat: {
    scenes: ["street chase", "rooftop confrontation", "lab discovery", "market chaos", "underground tunnel"],
    actions: ["mascot running", "mascot grabbing an object", "mascot looking shocked", "mascot punching", "mascot hiding"],
    forbidden: [
      "more than 5 panels",
      "fewer than 4 panels",
      "readable dialogue",
      "photorealism",
      "3D render",
      "same shot type in all panels",
    ],
  },
  text: {
    narrator: "панельный сторителлинг, звуковые эффекты, крупные планы, cliffhangers",
    vocabulary: ["панель", "кадр", "удар", "CRASH", "BOOM", "ZAP"],
    metaphors: ["история как комикс", "момент как панель"],
    rhythm: "клиффхэнгер в конце каждой панели",
  },
};

const gta: AtmosphereConfig = {
  key: "gta",
  label: "GTA Style",
  banner: {
    render_style:
      "Vice City loading screen, neon, palm trees, muscle cars, teal-orange grading, art-deco hotels, beach, ocean",
    palette: "teal-orange grading: sunset orange, hot pink, turquoise, neon accents",
    texture: "smooth neon-lit surfaces, palm silhouettes, ocean reflections",
    lighting_base: "sunset golden hour with neon accents",
    camera: [
      "dynamic low angle",
      "rear-view mirror shot",
      "wide beach panorama",
      "inside a bank or vault",
    ],
    composition: "mascot in the middle of a heist or chase, title text on image allowed",
    props_pool: [
      "stacks of cash",
      "gold bars",
      "open safe",
      "diamond in hand",
      "police car in mirror",
      "helicopter with spotlight",
      "roadblock in distance",
      "muscle car",
      "speedboat",
      "palm trees",
      "neon sign with no readable text",
      "sunglasses",
    ],
    text_on_image: true,
    decorative_text_allowed: false,
    extra_rules: [
      "heist stage must vary: plan / theft / escape / chase / aftermath",
      "only this atmosphere adds article title on image",
    ],
  },
  anti_repeat: {
    scenes: [
      "in front of a bank",
      "inside a bank vault",
      "escape in a muscle car",
      "speedboat chase",
      "aftermath on the beach with money",
    ],
    actions: [
      "mascot driving",
      "mascot running with a bag",
      "mascot holding cash",
      "mascot looking in rear-view mirror",
      "mascot on the beach with money",
    ],
    forbidden: [
      "readable brand logos",
      "real celebrity likeness",
      "photorealism",
      "text on image other than article title",
    ],
  },
  text: {
    narrator: "циничный «владелец ночного клуба», миссии, wanted stars, сирены, пальмы и неон",
    vocabulary: ["миссия", "wanted", "сирена", "погоня", "сейф", "пальмы"],
    metaphors: ["сделка как миссия", "риск как погоня"],
    rhythm: "циничный, короткий, с панчлайном",
  },
};

const origami: AtmosphereConfig = {
  key: "origami",
  label: "Origami",
  banner: {
    render_style:
      "folded paper, sharp creases, pastel tones, calm studio light, visible paper fibers, thin ink marker patterns on folded surfaces",
    palette: "pastel base plus one accent: gold / indigo / coral / mint",
    texture: "visible paper fibers, sharp creases, thin ink marker strokes",
    lighting_base: "soft studio lighting from above",
    camera: ["top-down studio shot", "3/4 studio shot", "side profile of folded mascot"],
    composition: "mascot as folded paper form, 1-2 ink marker elements on mascot, 1 on background",
    props_pool: [
      "geometric marker pattern",
      "star ink line",
      "wave ink line",
      "eye-shaped ink line",
      "folded paper crane",
      "crease diagram",
      "paper texture swatch",
    ],
    text_on_image: false,
    decorative_text_allowed: false,
    extra_rules: [
      "accent color must vary: gold / indigo / coral / mint",
      "pattern type must vary: geometry / stars / waves / eye",
      "do not overload: max 2 marker elements on mascot",
    ],
  },
  anti_repeat: {
    scenes: ["empty studio table", "paper landscape with folded hills", "folded city skyline", "single spotlight on paper"],
    actions: ["mascot mid-fold", "mascot fully folded", "mascot unfolding", "mascot holding a paper crane"],
    forbidden: ["photorealism", "text on image", "too many colors", "wrinkled or torn paper", "3D render"],
  },
  text: {
    narrator: "медитативный мастер, метафоры FOLD и CREASE, точность и терпение",
    vocabulary: ["сгиб", "CREASE", "FOLD", "точность", "терпение", "лист"],
    metaphors: ["идея как сгиб", "решение как складка"],
    rhythm: "медленный, точный, спокойный",
  },
};

const minecraft: AtmosphereConfig = {
  key: "minecraft",
  label: "Minecraft",
  banner: {
    render_style:
      "render the DNA mascot in voxel form, hard grid, earthy colors, cubic clouds, 16x16 pixel textures per cube face, no smoothing, baked lighting",
    palette: "earthy palette: grass green, dirt brown, stone gray, lava orange, sky blue",
    texture: "16x16 pixel textures, no anti-aliasing, blocky edges",
    lighting_base: "baked lighting with hard shadows, source: torch / lava / sun",
    camera: ["isometric 3/4 view", "over-shoulder voxel view", "side view of a build"],
    composition: "mascot adapted to voxel proportions while keeping its recognizable DNA identity",
    props_pool: [
      "torch on wall",
      "placed blocks",
      "cobblestone stairs",
      "chest",
      "crafting table",
      "furnace",
      "lava pool",
      "portal frame",
      "cubic clouds",
    ],
    text_on_image: false,
    decorative_text_allowed: false,
    extra_rules: [
      "world layer must vary: surface / underground / Nether / End",
      "time of day must vary: day / night with torches / sunset",
      "mascot must be cubic, adapted to voxel proportions",
    ],
  },
  anti_repeat: {
    scenes: [
      "surface: grass, trees, hills",
      "underground: stone, ore, lava",
      "Nether: netherrack, lava, portals",
      "End: end stone, void, portals",
    ],
    actions: [
      "mascot mining",
      "mascot building",
      "mascot exploring a cave",
      "mascot at a portal",
      "mascot at a crafting table",
    ],
    forbidden: [
      "smooth surfaces",
      "photorealism",
      "text on image",
      "non-cubic shapes",
      "realistic anatomy",
    ],
  },
  text: {
    narrator: "выживальщик-инженер: mine, craft, stack, inventory, «не копай вниз»",
    vocabulary: ["mine", "craft", "stack", "inventory", "блок", "кирка"],
    metaphors: ["задача как крафт", "риск как копать вниз"],
    rhythm: "размеренный, пошаговый",
  },
};

const yarn: AtmosphereConfig = {
  key: "yarn",
  label: "Yarn Style",
  banner: {
    render_style:
      "knitted loops, embroidery, warm wool tones, cozy golden hour, chunky knit texture with visible individual stitches",
    palette: "warm wool tones: mustard, terracotta, cream, olive plus one bright accent — crimson or teal",
    texture: "visible knit and purl stitches, wool fibers, unraveling threads",
    lighting_base: "golden hour with soft shadows, homey evening light",
    camera: ["cozy medium shot", "close-up of knit texture", "wide shot of cozy room"],
    composition: "mascot as knitted form, part of scene unraveled, cozy room props frame the scene",
    props_pool: ["ball of yarn", "knitting needles", "tea cup", "blanket", "rocking chair", "unraveling thread", "stitch marker"],
    text_on_image: false,
    decorative_text_allowed: false,
    extra_rules: [
      "unravel degree must vary: all intact / one thread pulling / part unraveled",
      "anchor prop must vary: yarn ball / needles / cup / blanket",
    ],
  },
  anti_repeat: {
    scenes: ["cozy living room", "armchair by the window", "craft table with yarn", "fireplace corner"],
    actions: ["mascot knitting", "mascot holding a yarn ball", "mascot unraveling", "mascot wrapped in a blanket"],
    forbidden: ["photorealism", "text on image", "readable text", "cold colors as dominant", "3D render", "smooth surfaces"],
  },
  text: {
    narrator: "уютная «бабушка-вязальщица»: stitch, unravel, purl, мягкие домашние метафоры",
    vocabulary: ["stitch", "unravel", "purl", "петля", "клубок", "плед"],
    metaphors: ["история как вязка", "проблема как распущенная петля"],
    rhythm: "мягкий, неспешный, уютный",
  },
};

const custom: AtmosphereConfig = {
  key: "custom",
  label: "Custom Atmosphere",
  banner: {
    render_style:
      "editorial illustration in the requested custom style, mascot and background unified in the same aesthetic, textures, patterns, and material rendering native to the requested style, saturated colors, rich gradients, crisp edges, premium editorial finish",
    palette: "custom, user-defined",
    texture: "custom, user-defined",
    lighting_base: "custom, user-defined",
    camera: ["cinematic editorial camera matching the requested style"],
    composition: "unified style for mascot and background, maintain one clear focal point",
    props_pool: [],
    text_on_image: false,
    decorative_text_allowed: false,
    extra_rules: ["all style details come from user input"],
  },
  anti_repeat: {
    scenes: [],
    actions: [],
    forbidden: ["photorealism unless requested"],
  },
  text: {
    narrator: "рассказчик «живёт» в этом мире и использует его словарь и логику",
    vocabulary: [],
    metaphors: [],
    rhythm: "custom",
  },
};

export const ATMOSPHERES: Record<AtmosphereKey, AtmosphereConfig> = {
  surrealism,
  pixel_art: pixelArt,
  brick,
  anime,
  graffiti,
  comics,
  gta,
  origami,
  minecraft,
  yarn,
  custom,
};

export const ATMOSPHERE_KEYS = Object.keys(ATMOSPHERES) as AtmosphereKey[];
export const ATMOSPHERE_LABELS = ATMOSPHERE_KEYS.filter(k => k !== "custom").map(k => ATMOSPHERES[k].label);

const ALIASES: Record<string, AtmosphereKey> = {
  surrealism: "surrealism",
  pixel_art: "pixel_art",
  "pixel art": "pixel_art",
  brick: "brick",
  "brick style": "brick",
  anime: "anime",
  "anime style": "anime",
  graffiti: "graffiti",
  comics: "comics",
  comic: "comics",
  gta: "gta",
  "gta style": "gta",
  origami: "origami",
  minecraft: "minecraft",
  yarn: "yarn",
  "yarn style": "yarn",
  custom: "custom",
};

export interface ResolvedAtmosphere {
  key: AtmosphereKey;
  cfg: AtmosphereConfig;
  customStyle?: string;
}

export function resolveAtmosphere(value?: string): ResolvedAtmosphere {
  const raw = (value || "Surrealism").replace(/["'`${}]/g, "").trim();
  const normalized = raw.toLowerCase().replace(/[\s-]+/g, "_");
  const key = ALIASES[normalized] || ALIASES[raw.toLowerCase()] || (normalized in ATMOSPHERES ? normalized as AtmosphereKey : undefined);
  if (key) return { key, cfg: ATMOSPHERES[key] };
  return { key: "custom", cfg: ATMOSPHERES.custom, customStyle: raw.slice(0, 100) };
}

const recentPicks = new Map<string, string[]>();

function pick<T extends string>(pool: T[], used: T[] = [], memoryKey?: string): T | undefined {
  const recent = memoryKey ? recentPicks.get(memoryKey) ?? [] : [];
  const excluded = [...used, ...recent] as string[];
  const available = pool.filter(item => !excluded.includes(item));
  const source = available.length ? available : pool;
  const selected = source.length ? source[Math.floor(Math.random() * source.length)] : undefined;

  if (memoryKey && selected) {
    const keep = Math.max(1, Math.floor(pool.length / 2));
    recentPicks.set(memoryKey, [selected, ...recent.filter(item => item !== selected)].slice(0, keep));
  }

  return selected;
}

export function getAtmosphereAction(atmosphere: string): string {
  const { cfg } = resolveAtmosphere(atmosphere);
  return pick(cfg.anti_repeat.actions, [], `action:${cfg.key}`) || "mascot participates in the atmosphere's world";
}

export interface AtmospherePromptOptions {
  customStyle?: string;
  usedProps?: string[];
  usedCameras?: string[];
  propCount?: number;
}

export function buildAtmosphereStyleBlock(cfg: AtmosphereConfig, options: AtmospherePromptOptions = {}): string {
  const camera = pick(cfg.banner.camera, options.usedCameras ?? [], `camera:${cfg.key}`) ?? "cinematic editorial camera";
  const propCount = options.propCount ?? (Math.random() < 0.7 ? 1 : 2);
  const props: string[] = [];

  for (let i = 0; i < propCount; i++) {
    const prop = pick(cfg.banner.props_pool, [...(options.usedProps ?? []), ...props], `prop:${cfg.key}`);
    if (prop) props.push(prop);
  }

  return [
    `RENDER STYLE: ${cfg.banner.render_style}`,
    `PALETTE: ${cfg.banner.palette}`,
    `TEXTURE: ${cfg.banner.texture}`,
    `BASE LIGHTING: ${cfg.banner.lighting_base}`,
    `CAMERA: ${camera}`,
    `COMPOSITION: ${cfg.banner.composition}`,
    props.length ? `PROPS: ${props.join(", ")}` : "PROPS: none",
    cfg.banner.extra_rules.length ? `ATMOSPHERE RULES: ${cfg.banner.extra_rules.join("; ")}` : "",
    cfg.anti_repeat.forbidden.length ? `FORBIDDEN: ${cfg.anti_repeat.forbidden.join(", ")}` : "",
    options.customStyle ? `CUSTOM STYLE: ${options.customStyle}` : "",
  ].filter(Boolean).join("\n");
}

export interface BannerPromptInput {
  atmosphere: string;
  sceneDescription?: string;
  mascotAction?: string;
  usedProps?: string[];
  usedScenes?: string[];
  usedCameras?: string[];
  usedImpactWords?: string[];
  customStyle?: string;
}

export function buildBannerPrompt(input: BannerPromptInput): string {
  const { cfg, customStyle } = resolveAtmosphere(input.atmosphere);
  const style = buildAtmosphereStyleBlock(cfg, {
    customStyle: customStyle ?? input.customStyle,
    usedProps: input.usedProps,
    usedCameras: input.usedCameras,
  });
  const scene = input.sceneDescription || pick(cfg.anti_repeat.scenes, input.usedScenes ?? [], `scene:${cfg.key}`) || "scene from article";
  const action = input.mascotAction || pick(cfg.anti_repeat.actions, [], `action:${cfg.key}`) || "mascot in scene";
  const impactPool = cfg.banner.props_pool.filter(p => p.startsWith("impact word"));
  const impactWord = cfg.banner.decorative_text_allowed ? pick(impactPool, input.usedImpactWords ?? [], `impact:${cfg.key}`) : undefined;
  const textRule = cfg.banner.text_on_image
    ? "Add article title text on image"
    : cfg.banner.decorative_text_allowed
      ? "No readable article text, decorative impact words only"
      : "No text on image";

  return [
    `Atmosphere: ${cfg.label}`,
    style,
    `SCENE: ${scene}`,
    `MASCOT ACTION: ${action}`,
    impactWord ? `IMPACT WORD: ${impactWord}` : "",
    textRule,
  ].filter(Boolean).join("\n");
}

export function buildAtmosphereTextInstruction(cfg: AtmosphereConfig, customStyle?: string): string {
  return [
    `CARICATURE NARRATOR: ${cfg.text.narrator}`,
    `VOCABULARY: ${cfg.text.vocabulary.length ? cfg.text.vocabulary.join(", ") : "context-specific"}`,
    `METAPHORS: ${cfg.text.metaphors.length ? cfg.text.metaphors.join("; ") : "context-specific"}`,
    `RHYTHM: ${cfg.text.rhythm}`,
    customStyle ? `WORLD: ${customStyle}` : "",
  ].filter(Boolean).join("\n");
}
