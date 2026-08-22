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
} from "@phosphor-icons/react";

export type NavItem = {
  label: string;
  href: string;
  icon: Icon;
};

// Only modules that exist in the backend. See PLAN.md.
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
  { label: "Company", href: "/company", icon: Building2 },
];
