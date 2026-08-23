import { NavLinks } from "./nav-links";
import { Wordmark } from "./wordmark";

export function Sidebar() {
  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-mute bg-canvas md:flex">
      <div className="flex h-16 items-center border-b border-mute px-5">
        <Wordmark />
      </div>
      <NavLinks />
    </aside>
  );
}
