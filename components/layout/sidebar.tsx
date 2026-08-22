import { NavLinks } from "./nav-links";

export function Sidebar() {
  return (
    <aside className="hidden w-56 shrink-0 flex-col border-r border-zinc-200 bg-white md:flex">
      <div className="flex h-14 items-center border-b border-zinc-200 px-4 text-lg font-semibold text-zinc-900">
        ERP
      </div>
      <NavLinks />
    </aside>
  );
}
