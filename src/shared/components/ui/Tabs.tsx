interface TabItem {
  id: string;
  label: string;
}

interface TabsProps {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
}

export function Tabs({ items, activeId, onChange }: TabsProps) {
  return (
    <div className="flex gap-2 border-b border-slate-800">
      {items.map((tab) => (
        <button key={tab.id} onClick={() => onChange(tab.id)} className={activeId === tab.id ? "border-b-2 border-orange-500 pb-2" : "pb-2 text-slate-400"}>
          {tab.label}
        </button>
      ))}
    </div>
  );
}