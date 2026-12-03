interface StreamingLink {
  id: string;
  url: string;
  platform: string;
}

export function StreamingLinks({ links }: { links: StreamingLink[] }) {
  return (
    <div className="flex flex-wrap gap-3">
      {links.map((link) => (
        <a key={link.id} href={link.url} target="_blank" rel="noreferrer" className="underline text-orange-400">
          {link.platform}
        </a>
      ))}
    </div>
  );
}