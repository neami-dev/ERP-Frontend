import type { Icon } from "@phosphor-icons/react";
import {
  SquaresFour as LayoutDashboard,
  Package,
  Tag as Tags,
  Truck,
  Warehouse,
  Stack as Boxes,
  ShoppingCart,
  ArrowsLeftRight as ArrowLeftRight,
  Users,
  Buildings as Building2,
  ShieldCheck,
  UserGear,
} from "@phosphor-icons/react";

export type NavItem = {
  label: string;
  href: string;
  icon: Icon;
};

// Only modules that exist in the backend. See PLAN.md.
//
// Roles and Users are always listed, even for a role that can't read them -
// there's no endpoint a non-owner, non-role-manager user can call to learn
// their own permissions in advance (every /roles route requires
// roles:manage, even to look up your own role), so nav visibility can't be
// decided up front without guessing. A user who opens a page they can't read
// sees an "Access restricted" state instead of a hidden link that might have
// hidden something they actually could use.
export const navItems: NavItem[] = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Products", href: "/products", icon: Package },
  { label: "Categories", href: "/categories", icon: Tags },
  { label: "Suppliers", href: "/suppliers", icon: Truck },
  { label: "Warehouses", href: "/warehouses", icon: Warehouse },
  { label: "Inventory", href: "/inventory", icon: Boxes },
  { label: "Purchases", href: "/purchases", icon: ShoppingCart },
  {
    label: "Stock Movements",
    href: "/stock-movements",
    icon: ArrowLeftRight,
  },
  { label: "Customers", href: "/customers", icon: Users },
  { label: "Roles", href: "/roles", icon: ShieldCheck },
  { label: "Users", href: "/users", icon: UserGear },
  { label: "Company", href: "/company", icon: Building2 },
];
