const shortNames: Record<string, string> = {
  'PC (Microsoft Windows)': 'PC',
  'Nintendo Switch': 'Switch',
  'Nintendo Switch 2': 'Switch 2',
  'Nintendo GameCube': 'GameCube',
  PlayStation: 'PS1',
  'PlayStation 2': 'PS2',
  'PlayStation 3': 'PS3',
  'PlayStation 4': 'PS4',
  'PlayStation 5': 'PS5',
};

/** IGDB's names can be long. Those that aren't listed here are shown as they are. */
export function shortPlatform(name: string): string {
  return shortNames[name] ?? name;
}
