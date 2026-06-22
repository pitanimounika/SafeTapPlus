import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { Navigation, CheckCircle, Clock, MapPin } from "lucide-react";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useApp } from "@/contexts/AppContext";
import { useToast } from "@/hooks/use-toast";

const schema = z.object({
  destination: z.string().min(2, "Destination required"),
  expectedArrival: z.string().min(1, "Expected arrival time required"),
});

type FormValues = z.infer<typeof schema>;

export default function JourneyMonitor() {
  const { journeys, addJourney, markJourneySafe } = useApp();
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { destination: "", expectedArrival: "" },
  });

  const activeJourney = journeys.find((j) => j.status === "Active");
  const pastJourneys = journeys.filter((j) => j.status === "Completed");

  const onSubmit = (values: FormValues) => {
    addJourney({ ...values, status: "Active" });
    form.reset();
    toast({ title: "Journey started!", description: "Stay safe and check in when you arrive." });
  };

  const handleMarkSafe = (id: string) => {
    markJourneySafe(id);
    toast({ title: "Marked Safe!", description: "Journey completed successfully." });
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4"
      >
        <div className="w-14 h-14 rounded-2xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center">
          <Navigation className="text-blue-400" size={26} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Journey Monitor</h1>
          <p className="text-slate-400 text-sm">Track your journeys and stay connected</p>
        </div>
      </motion.div>

      {/* Active Journey Banner */}
      <AnimatePresence>
        {activeJourney && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-emerald-900/30 border border-emerald-500/40 rounded-2xl p-6"
            data-testid={`card-journey-${activeJourney.id}`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-semibold border border-emerald-500/30">
                    Active
                  </span>
                </div>
                <div className="flex items-center gap-3 text-white">
                  <MapPin size={16} className="text-emerald-400 flex-shrink-0" />
                  <span className="font-semibold">{activeJourney.destination}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-300 text-sm">
                  <Clock size={14} className="text-emerald-400 flex-shrink-0" />
                  <span>Expected arrival: {activeJourney.expectedArrival}</span>
                </div>
              </div>
              <Button
                onClick={() => handleMarkSafe(activeJourney.id)}
                data-testid="button-mark-safe"
                className="bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-400/30 flex-shrink-0"
              >
                <CheckCircle size={16} className="mr-2" />
                Mark Safe
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Start Journey Form */}
      {!activeJourney && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-slate-900/60 backdrop-blur-xl border border-purple-500/20 rounded-2xl p-6"
        >
          <h2 className="text-lg font-semibold text-white mb-5">Start a New Journey</h2>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <FormField
                  control={form.control}
                  name="destination"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-slate-300">Destination</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          data-testid="input-destination"
                          className="bg-slate-800/50 border-purple-500/30 text-white"
                          placeholder="City, address, or landmark"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="expectedArrival"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-slate-300">Expected Arrival Time</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="time"
                          data-testid="input-arrival-time"
                          className="bg-slate-800/50 border-purple-500/30 text-white"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Button
                type="submit"
                data-testid="button-start-journey"
                className="bg-blue-600 hover:bg-blue-500 text-white border border-blue-400/30 shadow-[0_0_15px_rgba(37,99,235,0.4)]"
              >
                <Navigation size={16} className="mr-2" />
                Start Journey
              </Button>
            </form>
          </Form>
        </motion.div>
      )}

      {/* Past Journeys */}
      {pastJourneys.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-white mb-4">Completed Journeys</h2>
          <div className="space-y-3">
            {pastJourneys.map((journey, i) => (
              <motion.div
                key={journey.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                data-testid={`card-journey-${journey.id}`}
                className="bg-slate-900/40 border border-white/5 rounded-xl p-4 flex items-center gap-4"
              >
                <CheckCircle size={18} className="text-emerald-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-slate-200 font-medium truncate">{journey.destination}</p>
                  <p className="text-slate-500 text-sm">ETA: {journey.expectedArrival}</p>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-slate-700/50 text-slate-400 text-xs border border-white/5">
                  Completed
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
