import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Flag, MapPin, AlertTriangle, Loader2, LocateFixed } from "lucide-react";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useApp } from "@/contexts/AppContext";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

const ISSUE_GROUPS = [
  {
    label: "🔴 High Risk",
    color: "text-red-400",
    issues: ["Harassment", "Assault", "Theft"],
  },
  {
    label: "🟠 Medium Risk",
    color: "text-orange-400",
    issues: ["Poor Lighting", "Suspicious Activity"],
  },
  {
    label: "🟡 Low Risk",
    color: "text-yellow-400",
    issues: ["Isolated Area", "Broken Infrastructure"],
  },
] as const;

const ALL_ISSUES = ISSUE_GROUPS.flatMap((g) => g.issues);

export const RISK_LEVEL: Record<string, "High" | "Medium" | "Low"> = {
  Harassment: "High",
  Assault: "High",
  Theft: "High",
  "Poor Lighting": "Medium",
  "Suspicious Activity": "Medium",
  "Isolated Area": "Low",
  "Broken Infrastructure": "Low",
};

const issueColors: Record<string, string> = {
  Harassment: "text-red-400 bg-red-500/10 border-red-500/30",
  Assault: "text-red-400 bg-red-500/10 border-red-500/30",
  Theft: "text-red-400 bg-red-500/10 border-red-500/30",
  "Poor Lighting": "text-orange-400 bg-orange-500/10 border-orange-500/30",
  "Suspicious Activity": "text-orange-400 bg-orange-500/10 border-orange-500/30",
  "Isolated Area": "text-yellow-400 bg-yellow-500/10 border-yellow-500/30",
  "Broken Infrastructure": "text-yellow-400 bg-yellow-500/10 border-yellow-500/30",
};

const schema = z.object({
  location: z.string().min(2, "Location required"),
  issueType: z.string().min(1, "Issue type required"),
  description: z.string().min(10, "Description must be at least 10 characters"),
});

type FormValues = z.infer<typeof schema>;

export default function Reports() {
  const { riskReports, addRiskReport } = useApp();
  const { toast } = useToast();
  const [gpsStatus, setGpsStatus] = useState<"idle" | "capturing" | "captured" | "denied">("idle");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { location: "", issueType: "", description: "" },
  });

  const captureGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus("denied");
      return;
    }
    setGpsStatus("capturing");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGpsStatus("captured");
        toast({ title: "Location captured", description: `${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}` });
      },
      () => {
        setGpsStatus("denied");
        toast({ title: "Location denied", description: "Report will be saved without GPS coordinates.", variant: "destructive" });
      }
    );
  };

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true);
    try {
      await addRiskReport({
        ...values,
        ...(coords ? { lat: coords.lat, lng: coords.lng } : {}),
      });
      form.reset();
      setCoords(null);
      setGpsStatus("idle");
      toast({ title: "Report submitted!", description: "Thank you for helping keep the community safe." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4"
      >
        <div className="w-14 h-14 rounded-2xl bg-orange-600/20 border border-orange-500/40 flex items-center justify-center">
          <Flag className="text-orange-400" size={26} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Community Risk Reports</h1>
          <p className="text-slate-400 text-sm">Help others by reporting unsafe areas</p>
        </div>
      </motion.div>

      {/* Submit form */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-slate-900/60 backdrop-blur-xl border border-purple-500/20 rounded-2xl p-6"
      >
        <h2 className="text-lg font-semibold text-white mb-5">Submit a Report</h2>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-300">Location Name</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                        <Input
                          {...field}
                          data-testid="input-report-location"
                          className="pl-10 bg-slate-800/50 border-purple-500/30 text-white"
                          placeholder="Street, park, building..."
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="issueType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-300">Issue Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-issue-type" className="bg-slate-800/50 border-purple-500/30 text-white">
                          <SelectValue placeholder="Select issue type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-slate-800 border-purple-500/30">
                        {ISSUE_GROUPS.map((group) => (
                          <div key={group.label}>
                            <div className={`px-2 py-1.5 text-xs font-semibold ${group.color}`}>
                              {group.label}
                            </div>
                            {group.issues.map((issue) => (
                              <SelectItem key={issue} value={issue} className="text-white focus:bg-purple-600/30 pl-4">
                                {issue}
                              </SelectItem>
                            ))}
                          </div>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-slate-300">Description</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      data-testid="input-report-description"
                      className="bg-slate-800/50 border-purple-500/30 text-white resize-none"
                      placeholder="Describe the risk in detail..."
                      rows={4}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* GPS capture */}
            <div className="flex items-center gap-3 p-3 rounded-xl border border-purple-500/20 bg-slate-800/30">
              <LocateFixed
                size={16}
                className={
                  gpsStatus === "captured"
                    ? "text-emerald-400"
                    : gpsStatus === "denied"
                    ? "text-red-400"
                    : "text-slate-500"
                }
              />
              <div className="flex-1 min-w-0">
                {gpsStatus === "idle" && (
                  <p className="text-slate-400 text-xs">GPS location not captured yet</p>
                )}
                {gpsStatus === "capturing" && (
                  <p className="text-slate-300 text-xs flex items-center gap-1.5">
                    <Loader2 size={11} className="animate-spin" /> Capturing location…
                  </p>
                )}
                {gpsStatus === "captured" && coords && (
                  <p className="text-emerald-400 text-xs">
                    📍 {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
                  </p>
                )}
                {gpsStatus === "denied" && (
                  <p className="text-red-400 text-xs">Location permission denied — report will save without GPS</p>
                )}
              </div>
              {gpsStatus !== "capturing" && (
                <button
                  type="button"
                  onClick={captureGps}
                  className="text-xs text-purple-400 hover:text-purple-300 font-medium flex-shrink-0"
                >
                  {gpsStatus === "captured" ? "Recapture" : "Capture GPS"}
                </button>
              )}
            </div>

            <Button
              type="submit"
              disabled={submitting}
              data-testid="button-submit-report"
              className="bg-orange-600 hover:bg-orange-500 text-white border border-orange-400/30 shadow-[0_0_15px_rgba(234,88,12,0.3)]"
            >
              <Flag size={16} className="mr-2" />
              {submitting ? "Submitting…" : "Submit Report"}
            </Button>
          </form>
        </Form>
      </motion.div>

      {/* Reports list */}
      {riskReports.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-white mb-4">Community Reports</h2>
          <div className="space-y-3">
            {riskReports.map((report, i) => (
              <motion.div
                key={report.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                data-testid={`card-report-${report.id}`}
                className="bg-slate-900/40 border border-white/5 rounded-xl p-5 hover:border-purple-500/20 transition-all"
              >
                <div className="flex items-start gap-4">
                  <AlertTriangle size={18} className="text-orange-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <span className="text-white font-semibold text-sm">{report.location}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs border ${issueColors[report.issueType] || "text-slate-400 bg-slate-700/30 border-white/10"}`}>
                        {report.issueType}
                      </span>
                      {RISK_LEVEL[report.issueType] && (
                        <span className={`text-xs font-medium ${
                          RISK_LEVEL[report.issueType] === "High" ? "text-red-400" :
                          RISK_LEVEL[report.issueType] === "Medium" ? "text-orange-400" : "text-yellow-400"
                        }`}>
                          {RISK_LEVEL[report.issueType] === "High" ? "🔴" : RISK_LEVEL[report.issueType] === "Medium" ? "🟠" : "🟡"} {RISK_LEVEL[report.issueType]} Risk
                        </span>
                      )}
                    </div>
                    <p className="text-slate-400 text-sm">{report.description}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <p className="text-slate-600 text-xs">{report.date}</p>
                      {report.lat !== undefined && report.lng !== undefined && (
                        <p className="text-slate-600 text-xs flex items-center gap-1">
                          <MapPin size={10} /> {report.lat.toFixed(4)}, {report.lng.toFixed(4)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {riskReports.length === 0 && (
        <div className="text-center py-12">
          <Flag size={36} className="text-slate-600 mx-auto mb-3" />
          <p className="text-slate-500 text-sm">No reports submitted yet. Be the first to report an unsafe area.</p>
        </div>
      )}
    </div>
  );
}
