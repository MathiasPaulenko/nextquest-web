export enum LibraryStatus {
  BACKLOG = 'BACKLOG',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  ABANDONED = 'ABANDONED',
  WISHLIST = 'WISHLIST',
  OCCASIONAL = 'OCCASIONAL',
}

export enum GenreCode {
  ACTION = 'ACTION',
  ADVENTURE = 'ADVENTURE',
  RPG = 'RPG',
  STRATEGY = 'STRATEGY',
  SHOOTER = 'SHOOTER',
  PLATFORMER = 'PLATFORMER',
  PUZZLE = 'PUZZLE',
  SIMULATION = 'SIMULATION',
  SPORTS = 'SPORTS',
  RACING = 'RACING',
  FIGHTING = 'FIGHTING',
  HORROR = 'HORROR',
  ROGUELIKE = 'ROGUELIKE',
  METROIDVANIA = 'METROIDVANIA',
  VISUAL_NOVEL = 'VISUAL_NOVEL',
  INDIE = 'INDIE',
  MMO = 'MMO',
  SANDBOX = 'SANDBOX',
  RHYTHM = 'RHYTHM',
  OTHER = 'OTHER',
}

export enum PlatformCode {
  PC = 'PC',
  PLAYSTATION_5 = 'PS5',
  PLAYSTATION_4 = 'PS4',
  XBOX_SERIES = 'XBOX_SERIES',
  XBOX_ONE = 'XBOX_ONE',
  NINTENDO_SWITCH = 'SWITCH',
  STEAM_DECK = 'STEAM_DECK',
  MOBILE_IOS = 'MOBILE_IOS',
  MOBILE_ANDROID = 'MOBILE_ANDROID',
  OTHER = 'OTHER',
}

export enum StoreCode {
  STEAM = 'STEAM',
  GOG = 'GOG',
  EPIC_GAMES = 'EPIC_GAMES',
  XBOX_GAME_PASS = 'XBOX_GAME_PASS',
  UBISOFT_CONNECT = 'UBISOFT_CONNECT',
  EA_APP = 'EA_APP',
  BATTLE_NET = 'BATTLE_NET',
  ITCH_IO = 'ITCH_IO',
  HUMBLE = 'HUMBLE',
  MANUAL = 'MANUAL',
  OTHER = 'OTHER',
}

export enum DeviceCode {
  PC = 'PC',
  STEAM_DECK = 'STEAM_DECK',
  BOTH = 'BOTH',
}

export enum PresetCode {
  HIGHEST_SCORE = 'HIGHEST_SCORE',
  SHORTEST = 'SHORTEST',
  NEWEST = 'NEWEST',
  OLDEST = 'OLDEST',
  BACKLOG_CLEANUP = 'BACKLOG_CLEANUP',
  COMPLETIONIST = 'COMPLETIONIST',
  BALANCED = 'BALANCED',
}

export enum Locale {
  ES = 'es',
  EN = 'en',
}

export const LibraryStatusConfig: Record<string, { label: string; color: string; badge: string }> = {
  BACKLOG: { label: 'Pendientes', color: 'bg-slate-500', badge: 'bg-slate-800/80 text-slate-300 border border-slate-600/30' },
  IN_PROGRESS: { label: 'En Progreso', color: 'bg-emerald-400', badge: 'bg-emerald-900/60 text-emerald-200 border border-emerald-500/30' },
  COMPLETED: { label: 'Completados', color: 'bg-violet-400', badge: 'bg-violet-900/60 text-violet-200 border border-violet-500/30' },
  ABANDONED: { label: 'Abandonados', color: 'bg-red-400', badge: 'bg-red-900/60 text-red-200 border border-red-500/30' },
  WISHLIST: { label: 'Wishlist', color: 'bg-amber-400', badge: 'bg-amber-900/60 text-amber-200 border border-amber-500/30' },
  OCCASIONAL: { label: 'Ocasional', color: 'bg-teal-400', badge: 'bg-teal-900/60 text-teal-200 border border-teal-500/30' },
} as const;

export const PresetLabels: Record<PresetCode, string> = {
  [PresetCode.HIGHEST_SCORE]: 'Con mayor puntuacion',
  [PresetCode.SHORTEST]: 'Mas cortos',
  [PresetCode.NEWEST]: 'Mas nuevos',
  [PresetCode.OLDEST]: 'Mas antiguos',
  [PresetCode.BACKLOG_CLEANUP]: 'Limpieza',
  [PresetCode.COMPLETIONIST]: 'Completista',
  [PresetCode.BALANCED]: 'Balanceado',
} as const;

export const FactorLabels: Record<string, string> = {
  duration: 'Duracion',
  genreAffinity: 'Afinidad genero',
  ageInBacklog: 'Antiguedad',
  userPriority: 'Tu prioridad',
  variety: 'Variedad',
  completionLikelihood: 'Completitud',
} as const;

export const IGDBGenreMap: Record<string, GenreCode> = {
  'Point-and-click': GenreCode.ADVENTURE,
  'Fighting': GenreCode.FIGHTING,
  'Shooter': GenreCode.SHOOTER,
  'Music': GenreCode.RHYTHM,
  'Platform': GenreCode.PLATFORMER,
  'Puzzle': GenreCode.PUZZLE,
  'Racing': GenreCode.RACING,
  'Real Time Strategy (RTS)': GenreCode.STRATEGY,
  'Role-playing (RPG)': GenreCode.RPG,
  'Simulator': GenreCode.SIMULATION,
  'Sport': GenreCode.SPORTS,
  'Strategy': GenreCode.STRATEGY,
  'Turn-based strategy (TBS)': GenreCode.STRATEGY,
  'Tactical': GenreCode.STRATEGY,
  "Hack and slash/Beat 'em up": GenreCode.ACTION,
  'Quiz/Trivia': GenreCode.PUZZLE,
  'Pinball': GenreCode.OTHER,
  'Adventure': GenreCode.ADVENTURE,
  'Arcade': GenreCode.ACTION,
  'Visual Novel': GenreCode.VISUAL_NOVEL,
  'Indie': GenreCode.INDIE,
  'Card & Board Game': GenreCode.STRATEGY,
  'MOBA': GenreCode.MMO,
  'Action': GenreCode.ACTION,
} as const;

export const IGDBPlatformMap: Record<string, PlatformCode> = {
  'PC (Microsoft Windows)': PlatformCode.PC,
  'PlayStation 5': PlatformCode.PLAYSTATION_5,
  'PlayStation 4': PlatformCode.PLAYSTATION_4,
  'Xbox Series X|S': PlatformCode.XBOX_SERIES,
  'Xbox One': PlatformCode.XBOX_ONE,
  'Nintendo Switch': PlatformCode.NINTENDO_SWITCH,
  'Steam Deck': PlatformCode.STEAM_DECK,
  'iOS': PlatformCode.MOBILE_IOS,
  'Android': PlatformCode.MOBILE_ANDROID,
  'Linux': PlatformCode.PC,
  'Mac': PlatformCode.PC,
  'Web browser': PlatformCode.PC,
} as const;
