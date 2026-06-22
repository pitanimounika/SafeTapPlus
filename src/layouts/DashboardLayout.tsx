import { Link, useLocation } from "wouter";
import { useApp } from "@/contexts/AppContext";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  User,
  Phone,
  AlertTriangle,
  History,
  Navigation,
  Flag,
  BarChart2,
  Map,
  LogOut,
  Menu,
  X,
  Shield,
} from "lucide-react";
import { ReactNode } from "react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/profile", label: "Profile", icon: User },
  { href: "/contacts", label: "Emergency Contacts", icon: Phone },
  { href: "/sos", label: "SOS Alert", icon: AlertTriangle },
  { href: "/history", label: "Alert History", icon: History },
  { href: "/journey", label: "Journey Monitor", icon: Navigation },
  { href: "/reports", label: "Risk Reports", icon: Flag },
  { href: "/analytics", label: "Safety Analytics", icon: BarChart2 },
  { href: "/community-map", label: "Community Safety Map", icon: Map },
];

export function DashboardLayout({ children }: { children: ReactNode }) {
  const { profile, logout } = useApp();
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = profile.name
    ? profile.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "ST";

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b border-purple-500/20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-purple-600/30 border border-purple-500/50 flex items-center justify-center text-purple-300 font-bold text-sm">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-white font-semibold truncate text-sm">
              {profile.name || "SafeTap User"}
            </p>
            <p className="text-purple-300/70 text-xs truncate">
              {profile.email || "Protected"}
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = location === href;
          return (
            <Link key={href} href={href}>
              <motion.div
                onClick={() => setMobileOpen(false)}
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.97 }}
                data-testid={`nav-${label.toLowerCase().replace(/\s+/g, "-")}`}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl cursor-pointer transition-all ${
                  active
                    ? "bg-purple-600/30 text-white border border-purple-500/50 shadow-[0_0_12px_rgba(139,92,246,0.3)]"
                    : "text-slate-400 hover:text-white hover:bg-purple-600/10"
                }`}
              >
                <Icon size={18} className={active ? "text-purple-400" : ""} />
                <span className="text-sm font-medium">{label}</span>
              </motion.div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-purple-500/20">
        <motion.button
          whileHover={{ x: 4 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => { logout(); setMobileOpen(false); }}
          data-testid="button-logout"
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl w-full text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
        >
          <LogOut size={18} />
          <span className="text-sm font-medium">Logout</span>
        </motion.button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-[#0F172A] overflow-hidden">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 flex-col border-r border-purple-500/20 bg-slate-900/50 backdrop-blur-xl flex-shrink-0">
        <div className="flex items-center gap-2 px-6 py-5 border-b border-purple-500/20">
          <Shield className="text-purple-400" size={22} />
          <span className="text-white font-bold text-lg tracking-wide">SafeTap+</span>
        </div>
        <SidebarContent />
      </aside>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 h-full w-64 z-50 flex flex-col border-r border-purple-500/20 bg-slate-900 lg:hidden"
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-purple-500/20">
                <div className="flex items-center gap-2">
                  <Shield className="text-purple-400" size={22} />
                  <span className="text-white font-bold text-lg">SafeTap+</span>
                </div>
                <button onClick={() => setMobileOpen(false)} className="text-slate-400 hover:text-white">
                  <X size={20} />
                </button>
              </div>
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile top bar */}
        <div className="lg:hidden flex items-center gap-4 px-4 py-4 border-b border-purple-500/20 bg-slate-900/50 backdrop-blur-xl">
          <button
            onClick={() => setMobileOpen(true)}
            data-testid="button-mobile-menu"
            className="text-slate-400 hover:text-white"
          >
            <Menu size={22} />
          </button>
          <div className="flex items-center gap-2">
            <Shield className="text-purple-400" size={18} />
            <span className="text-white font-bold">SafeTap+</span>
          </div>
        </div>

        <main className="flex-1 overflow-y-auto p-6">
          <motion.div
            key={location}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="max-w-5xl mx-auto"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
