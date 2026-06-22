import { motion } from "framer-motion";
import { BarChart2, CheckCircle, XCircle } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from "recharts";

interface ScoreFactor {
  label: string;
  points: number;
  max: number;
  earned: boolean;
  description: string;
}

export default function Analytics() {
  const { profile, emergencyContacts, journeys } = useApp();

  const activeJourney = journeys.find((j) => j.status === "Active");

  const factors: ScoreFactor[] = [
    {
      label: "Profile Complete",
      points: 20,
      max: 20,
      earned: profile.isComplete,
      description: "Fill in all profile fields",
    },
    {
      label: "Emergency Contacts",
      points: 30,
      max: 30,
      earned: emergencyContacts.length >= 1,
      description: "Add at least one contact",
    },
    {
      label: "Journey Feature Used",
      points: 20,
      max: 20,
      earned: journeys.length >= 1,
      description: "Start at least one journey",
    },
    {
      label: "No Active Journey",
      points: 30,
      max: 30,
      earned: !activeJourney,
      description: "Not on an active journey",
    },
  ];

  const totalScore = factors.filter((f) => f.earned).reduce((sum, f) => sum + f.points, 0);

  const radarData = factors.map((f) => ({
    subject: f.label.split(" ").slice(-1)[0],
    score: f.earned ? f.points : 0,
    max: f.max,
  }));

  const scoreColor =
    totalScore >= 80
      ? "text-emerald-400"
      : totalScore >= 50
      ? "text-yellow-400"
      : "text-red-400";

  const scoreLabel =
    totalScore >= 80
      ? "Excellent"
      : totalScore >= 50
      ? "Moderate"
      : "Needs Improvement";

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4"
      >
        <div className="w-14 h-14 rounded-2xl bg-purple-600/20 border border-purple-500/40 flex items-center justify-center">
          <BarChart2 className="text-purple-400" size={26} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Safety Analytics</h1>
          <p className="text-slate-400 text-sm">Your safety score and breakdown</p>
        </div>
      </motion.div>

      {/* Score card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="bg-slate-900/60 backdrop-blur-xl border border-purple-500/20 rounded-2xl p-8 text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 180, damping: 14 }}
          className={`text-7xl font-black mb-2 ${scoreColor}`}
          data-testid="text-safety-score"
        >
          {totalScore}
        </motion.div>
        <p className="text-slate-400 text-sm mb-1">out of 100 points</p>
        <p className={`font-semibold text-lg ${scoreColor}`}>{scoreLabel}</p>

        {/* Progress bar */}
        <div className="mt-6 h-3 bg-slate-700/50 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${totalScore}%` }}
            transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
            className={`h-full rounded-full ${
              totalScore >= 80
                ? "bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.6)]"
                : totalScore >= 50
                ? "bg-yellow-500 shadow-[0_0_12px_rgba(234,179,8,0.6)]"
                : "bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.6)]"
            }`}
          />
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Factor breakdown */}
        <div className="bg-slate-900/60 backdrop-blur-xl border border-purple-500/20 rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-white mb-5">Score Breakdown</h2>
          <div className="space-y-4">
            {factors.map((factor, i) => (
              <motion.div
                key={factor.label}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + i * 0.07 }}
                data-testid={`card-factor-${i}`}
                className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
                  factor.earned
                    ? "bg-emerald-900/20 border-emerald-500/30"
                    : "bg-slate-800/30 border-white/5"
                }`}
              >
                {factor.earned ? (
                  <CheckCircle size={20} className="text-emerald-400 flex-shrink-0" />
                ) : (
                  <XCircle size={20} className="text-slate-600 flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className={`font-medium text-sm ${factor.earned ? "text-white" : "text-slate-500"}`}>
                    {factor.label}
                  </p>
                  <p className="text-xs text-slate-500">{factor.description}</p>
                </div>
                <span className={`text-sm font-bold flex-shrink-0 ${factor.earned ? "text-emerald-400" : "text-slate-600"}`}>
                  +{factor.points}
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Radar chart */}
        <div className="bg-slate-900/60 backdrop-blur-xl border border-purple-500/20 rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Safety Radar</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(139,92,246,0.2)" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                />
                <Radar
                  name="Score"
                  dataKey="score"
                  stroke="#8B5CF6"
                  fill="#8B5CF6"
                  fillOpacity={0.3}
                  strokeWidth={2}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid rgba(139,92,246,0.3)",
                    borderRadius: "8px",
                    color: "#f8fafc",
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
