interface TrailerModalProps {
  youtubeVideoId: string | null;
  onClose: () => void;
}

export function TrailerModal({ youtubeVideoId, onClose }: TrailerModalProps) {
  if (!youtubeVideoId) return null;
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4" onClick={onClose}>
      <iframe className="w-full max-w-2xl aspect-video rounded-xl" src={`https://www.youtube.com/embed/${youtubeVideoId}`} />
    </div>
  );
}