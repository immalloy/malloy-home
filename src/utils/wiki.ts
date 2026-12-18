import { getCollection, type CollectionEntry } from "astro:content";

export type Character = CollectionEntry<"characters">;
export type World = CollectionEntry<"worlds">;

export async function getWikiContent(options: { includeDrafts?: boolean } = {}) {
  const includeDrafts = options.includeDrafts ?? import.meta.env.DEV;
  const [allCharacters, allWorlds] = await Promise.all([
    getCollection("characters"),
    getCollection("worlds"),
  ]);
  const characters = allCharacters.filter(({ data }) => includeDrafts || !data.draft);
  const worlds = allWorlds.filter(({ data }) => includeDrafts || !data.draft);
  const characterIds = new Set(characters.map(({ id }) => id));
  const worldIds = new Set(worlds.map(({ id }) => id));

  for (const character of characters) {
    if (character.data.world && !worldIds.has(character.data.world)) {
      throw new Error(`Character "${character.id}" references missing or unpublished world "${character.data.world}".`);
    }
    for (const { character: relatedId } of character.data.relationships) {
      if (!characterIds.has(relatedId)) {
        throw new Error(`Character "${character.id}" references missing or unpublished character "${relatedId}".`);
      }
    }
  }

  return {
    characters: characters.sort((a, b) => a.data.name.localeCompare(b.data.name)),
    worlds: worlds.sort((a, b) => a.data.name.localeCompare(b.data.name)),
  };
}

export function characterHref(id: string): string {
  return `/characters/${id}/`;
}

export function accentStyle(color?: string): string | undefined {
  if (!color) return undefined;
  const channels = color.slice(1).match(/.{2}/g)?.map((channel) => Number.parseInt(channel, 16) / 255);
  if (!channels || channels.length !== 3) return undefined;
  const luminance = channels
    .map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
    .reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
  const foreground = luminance > 0.179 ? "#0e1320" : "#e0e8fa";
  return `--wiki-accent: ${color}; --wiki-accent-foreground: ${foreground};`;
}

