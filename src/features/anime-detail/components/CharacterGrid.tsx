import type { CharacterItem } from "../hooks/useAnimeCharacters";

export function CharacterGrid({ characters }: { characters: CharacterItem[] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {characters.map((char) => (
        <div key={char.id} className="rounded-lg bg-slate-900 p-2 text-center">
          <p className="text-sm font-medium">{char.name}</p>
        </div>
      ))}
    </div>
  );
}