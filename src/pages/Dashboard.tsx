import { useApp } from "@/contexts/AppContext";
import { motion } from "framer-motion";
import { Link } from "wouter";
import {
  Shield,
  Users,
  AlertTriangle,
  Navigation,
  Flag,
  ChevronRight,
} from "lucide-react";

function StatCard({
  label,
  value,
  icon: Icon,
  color,
  delay,
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
  color: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      whileHover={{ y: -4, scale: 1.02 }}
      className="bg-slate-900/60 backdrop-blur-xl border border-purple-500/20 rounded-2xl p-6 hover:border-purple-500/40 hover:shadow-[0_0_30px_rgba(139,92,246,0.12)] transition-all"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
          <Icon size={22} />
        </div>
      </div>
      <div className="text-3xl font-bold text-white mb-1">{value}</div>
      <div className="text-slate-400 text-sm">{label}</div>
    </motion.div>
  );
}

function ActionCard({
  href,
  label,
  icon: Icon,
  color,
  delay,
}: {
  href: string;
  label: string;
  icon: React.ElementType;
  color: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.35 }}
      whileHover={{ x: 6 }}
    >
      <Link href={href}>
        <div
          data-testid={`action-${label.toLowerCase().replace(/\s+/g, "-")}`}
          className="flex items-center gap-4 p-4 bg-slate-900/40 border border-white/5 rounded-xl hover:border-purple-500/30 hover:bg-slate-800/60 cursor-pointer transition-all group"
        >
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
            <Icon size={18} />
          </div>
          <span className="text-slate-200 font-medium flex-1">{label}</span>
          <ChevronRight size={16} className="text-slate-500 group-hover:text-purple-400 transition-colors" />
        </div>
      </Link>
    </motion.div>
  );
}

export default function Dashboard() {
  const { profile, emergencyContacts, sosAlerts, journeys, riskReports } = useApp();

  const activeJourney = journeys.find((j) => j.status === "Active");

  const safetyScore = (() => {
    let score = 0;
    if (profile.isComplete) score += 20;
    if (emergencyContacts.length >= 1) score += 30;
    if (journeys.length >= 1) score += 20;
    if (!activeJourney) score += 30;
    return score;
  })();

  const stats = [
    {
      label: "Safety Score",
      value: `${safetyScore}/100`,
      icon: Shield,
      color: "bg-purple-600/20 text-purple-400",
    },
    {
      label: "Emergency Contacts",
      value: emergencyContacts.length,
      icon: Users,
      color: "bg-blue-600/20 text-blue-400",
    },
    {
      label: "SOS Alerts Sent",
      value: sosAlerts.length,
      icon: AlertTriangle,
      color: "bg-red-600/20 text-red-400",
    },
    {
      label: "Active Journey",
      value: activeJourney ? "Yes" : "No",
      icon: Navigation,
      color: activeJourney ? "bg-emerald-600/20 text-emerald-400" : "bg-slate-600/20 text-slate-400",
    },
    {
      label: "Risk Reports",
      value: riskReports.length,
      icon: Flag,
      color: "bg-orange-600/20 text-orange-400",
    },
  ];

  const actions = [
    { href: "/sos", label: "Send SOS Alert", icon: AlertTriangle, color: "bg-red-600/20 text-red-400" },
    { href: "/journey", label: "Start Journey", icon: Navigation, color: "bg-blue-600/20 text-blue-400" },
    { href: "/reports", label: "Report a Risk", icon: Flag, color: "bg-orange-600/20 text-orange-400" },
    { href: "/history", label: "View Alert History", icon: Shield, color: "bg-purple-600/20 text-purple-400" },
  ];

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="text-2xl font-bold text-white">
          Welcome back, {profile.name || "Guardian"}
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Your safety dashboard — everything at a glance
        </p>
      </motion.div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((stat, i) => (
          <StatCard key={stat.label} {...stat} delay={i * 0.07} />
        ))}
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
        <div className="space-y-3">
          {actions.map((action, i) => (
            <ActionCard key={action.label} {...action} delay={0.35 + i * 0.06} />
          ))}
        </div>
      </div>

      {/* Active journey banner */}
      {activeJourney && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-emerald-900/30 border border-emerald-500/30 rounded-2xl p-5 flex items-center gap-4"
        >
          <Navigation className="text-emerald-400 flex-shrink-0" size={22} />
          <div className="flex-1 min-w-0">
            <p className="text-white font-semibold text-sm">Active Journey</p>
            <p className="text-emerald-300 text-sm truncate">
              To: {activeJourney.destination} — ETA {activeJourney.expectedArrival}
            </p>
          </div>
          <Link href="/journey">
            <span className="text-emerald-400 text-sm font-medium hover:text-emerald-300 cursor-pointer whitespace-nowrap">
              Manage
            </span>
          </Link>
        </motion.div>
      )}
    </div>
  );
}
