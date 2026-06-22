import { motion } from "framer-motion";
import { History, MapPin, Calendar, Clock, AlertTriangle } from "lucide-react";
import { useApp } from "@/contexts/AppContext";

export default function AlertHistory() {
  const { sosAlerts } = useApp();

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4"
      >
        <div className="w-14 h-14 rounded-2xl bg-red-600/20 border border-red-500/40 flex items-center justify-center">
          <History className="text-red-400" size={26} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Alert History</h1>
          <p className="text-slate-400 text-sm">{sosAlerts.length} alert{sosAlerts.length !== 1 ? "s" : ""} recorded</p>
        </div>
      </motion.div>

      {sosAlerts.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <div className="w-20 h-20 rounded-2xl bg-slate-800/60 border border-white/5 flex items-center justify-center mb-4">
            <AlertTriangle size={32} className="text-slate-600" />
          </div>
          <p className="text-slate-400 font-medium">No alerts recorded</p>
          <p className="text-slate-500 text-sm mt-1">SOS alerts you trigger will appear here</p>
        </motion.div>
      ) : (
        <div className="bg-slate-900/60 backdrop-blur-xl border border-purple-500/20 rounded-2xl overflow-hidden">
          {/* Table header */}
          <div className="grid grid-cols-4 gap-4 px-6 py-4 border-b border-purple-500/20 bg-slate-800/30">
            <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold uppercase tracking-wider">
              <Calendar size={12} />
              Date
            </div>
            <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold uppercase tracking-wider">
              <Clock size={12} />
              Time
            </div>
            <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold uppercase tracking-wider">
              <MapPin size={12} />
              Latitude
            </div>
            <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold uppercase tracking-wider">
              <MapPin size={12} />
              Longitude
            </div>
          </div>

          {/* Rows */}
          {sosAlerts.map((alert, i) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              data-testid={`row-alert-${alert.id}`}
              className="grid grid-cols-4 gap-4 px-6 py-4 border-b border-white/5 last:border-b-0 hover:bg-purple-600/5 transition-colors"
            >
              <div className="text-slate-300 text-sm truncate">{alert.date}</div>
              <div className="text-slate-300 text-sm">{alert.time}</div>
              <div className="text-purple-300 text-sm font-mono">
                {alert.lat === 0 ? "—" : alert.lat.toFixed(6)}
              </div>
              <div className="text-purple-300 text-sm font-mono">
                {alert.lng === 0 ? "—" : alert.lng.toFixed(6)}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
