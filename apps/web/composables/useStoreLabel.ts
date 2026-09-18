export const STORE_CODES = [
  'STEAM',
  'EPIC',
  'GOG',
  'GAMEPASS',
  'PSN',
  'XBOX',
  'SWITCH_ESHOP',
  'UBISOFT_CONNECT',
  'HUMBLE',
  'ITCH_IO',
  'AMAZON_GAMES',
] as const;

export type StoreCode = (typeof STORE_CODES)[number];

const STORE_LABELS: Record<string, string> = {
  STEAM: 'Steam',
  EPIC: 'Epic',
  EPIC_GAMES: 'Epic',
  EPICGAME: 'Epic',
  GOG: 'GOG',
  GAMEPASS: 'GamePass',
  XBOX_GAME_PASS: 'Game Pass',
  PSN: 'PSN',
  PLAYSTATION_STORE: 'PS Store',
  XBOX: 'Xbox',
  SWITCH_ESHOP: 'Switch',
  NINTENDO_ESHOP: 'eShop',
  UBISOFT_CONNECT: 'Ubisoft',
  HUMBLE: 'Humble',
  ITCH_IO: 'itch.io',
  AMAZON_GAMES: 'Amazon Games',
  AMAZON_LUNA: 'Luna',
  GEFORCE_NOW: 'GeForce NOW',
  XBOX_CLOUD: 'xCloud',
};

export function useStoreLabel() {
  function storeLabel(code: string | null | undefined): string {
    if (!code) return '-';
    return STORE_LABELS[code.toUpperCase()] || code;
  }

  return { storeLabel, STORE_CODES };
}
