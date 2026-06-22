import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, MapPin, CheckCircle, Clock, Calendar, Mail } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { useToast } from "@/hooks/use-toast";
import emailjs from "@emailjs/browser";
import {
  EMAILJS_SERVICE_ID,
  EMAILJS_TEMPLATE_ID,
  EMAILJS_PUBLIC_KEY,
} from "@/lib/emailjs";

export default function SOS() {
  const { addSosAlert, profile, emergencyContacts } = useApp();
  const { toast } = useToast();
  const [triggered, setTriggered] = useState(false);
  const [emailsSent, setEmailsSent] = useState(0);
  const [lastAlert, setLastAlert] = useState<{ date: string; time: string; lat: number; lng: number } | null>(null);

  const handleSOS = () => {
    const now = new Date();
    const date = now.toLocaleDateString("en-US", { weekday: "short", year: "numeric", month: "short", day: "numeric" });
    const time = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

    const record = async (lat: number, lng: number) => {
      const alert = { date, time, lat, lng };

      const mapsLink =
        lat === 0 && lng === 0
          ? "Location unavailable (permission denied)"
          : `https://www.google.com/maps?q=${lat},${lng}`;

      await addSosAlert(alert);
      setLastAlert(alert);
      setTriggered(true);
      toast({ title: "Emergency Alert Recorded", description: "Stay safe. Help is on the way." });

      const contactsWithEmail = emergencyContacts.filter((c) => c.email);

      if (contactsWithEmail.length === 0) {
        toast({
          title: "No contacts to notify",
          description: "Add emergency contacts with email addresses to enable notifications.",
        });
        return;
      }

      const params = {
        to_email: "",
        to_name: "",
        user_name: profile.name || "SafeTap+ User",
        alert_date: date,
        alert_time: time,
        latitude: lat === 0 && lng === 0 ? "Unavailable" : lat.toFixed(6),
        longitude: lat === 0 && lng === 0 ? "Unavailable" : lng.toFixed(6),
        maps_link: mapsLink,
      };

      console.log("[EmailJS] Service ID:", EMAILJS_SERVICE_ID);
      console.log("[EmailJS] Template ID:", EMAILJS_TEMPLATE_ID);
      console.log("[EmailJS] Public Key:", EMAILJS_PUBLIC_KEY ? "(set)" : "(MISSING)");
      console.log("[EmailJS] Template params:", params);

      const results = await Promise.allSettled(
        contactsWithEmail.map((contact) =>
          emailjs.send(
            EMAILJS_SERVICE_ID,
            EMAILJS_TEMPLATE_ID,
            { ...params, to_email: contact.email, to_name: contact.name },
            { publicKey: EMAILJS_PUBLIC_KEY }
          )
        )
      );

      const sent = results.filter((r) => r.status === "fulfilled").length;
      const failed = results.filter((r) => r.status === "rejected");
      setEmailsSent(sent);

      if (sent > 0) {
        toast({
          title: `${sent} contact${sent !== 1 ? "s" : ""} notified`,
          description: `Emergency email${sent !== 1 ? "s" : ""} sent successfully.`,
        });
      }

      failed.forEach((r, i) => {
        const err = (r as PromiseRejectedResult).reason;
        const msg: string =
          typeof err === "object" && err !== null
            ? (err as { text?: string; message?: string }).text ??
              (err as { text?: string; message?: string }).message ??
              JSON.stringify(err)
            : String(err);

        console.error(`[EmailJS] Send failed for contact ${i + 1}:`, err);
        console.error(`[EmailJS] Error message:`, msg);

        toast({
          title: `Email failed (contact ${i + 1})`,
          description: msg,
          variant: "destructive",
        });
      });
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => void record(pos.coords.latitude, pos.coords.longitude),
        () => void record(0.0, 0.0)
      );
    } else {
      void record(0.0, 0.0);
    }
  };

  return (
    <div className="flex flex-col items-center min-h-[60vh] py-8">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <h1 className="text-2xl font-bold text-white">SOS Emergency Alert</h1>
        <p className="text-slate-400 text-sm mt-2">Press the button to record an emergency alert with your location</p>
      </motion.div>

      <AnimatePresence mode="wait">
        {!triggered ? (
          <motion.div
            key="sos-button"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.4 }}
            className="relative flex items-center justify-center"
          >
            {/* Pulse rings */}
            {[1, 2, 3].map((i) => (
              <motion.div
                key={i}
                animate={{ scale: [1, 2.2], opacity: [0.4, 0] }}
                transition={{ duration: 2, delay: i * 0.5, repeat: Infinity, ease: "easeOut" }}
                className="absolute w-36 h-36 rounded-full border-2 border-red-500"
              />
            ))}

            {/* Main SOS button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.93 }}
              onClick={handleSOS}
              data-testid="button-sos"
              className="relative w-44 h-44 rounded-full bg-red-600 hover:bg-red-500 border-4 border-red-400/50 text-white font-black text-4xl tracking-widest shadow-[0_0_60px_rgba(239,68,68,0.6),0_0_120px_rgba(239,68,68,0.3)] transition-colors"
            >
              SOS
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            key="sos-success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-md space-y-5"
          >
            {/* Success card */}
            <div className="bg-emerald-900/30 border border-emerald-500/40 rounded-2xl p-6 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
                className="flex justify-center mb-4"
              >
                <CheckCircle className="text-emerald-400" size={52} />
              </motion.div>
              <h2 className="text-xl font-bold text-white mb-2">Emergency Alert Successfully Recorded</h2>
              <p className="text-emerald-300 text-sm">Your location and timestamp have been captured.</p>
              {emailsSent > 0 && (
                <div className="flex items-center justify-center gap-2 mt-3">
                  <Mail size={14} className="text-blue-400" />
                  <p className="text-blue-300 text-xs">
                    {emailsSent} emergency contact{emailsSent !== 1 ? "s" : ""} notified by email
                  </p>
                </div>
              )}
            </div>

            {/* Details card */}
            {lastAlert && (
              <div className="bg-slate-900/60 border border-purple-500/20 rounded-2xl p-5 space-y-3">
                <h3 className="text-white font-semibold text-sm mb-4">Alert Details</h3>
                <div className="flex items-center gap-3 text-slate-300 text-sm">
                  <Calendar size={16} className="text-purple-400 flex-shrink-0" />
                  <span>{lastAlert.date}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-300 text-sm">
                  <Clock size={16} className="text-purple-400 flex-shrink-0" />
                  <span>{lastAlert.time}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-300 text-sm">
                  <MapPin size={16} className="text-red-400 flex-shrink-0" />
                  <span>
                    {lastAlert.lat === 0 && lastAlert.lng === 0
                      ? "Location unavailable (permission denied)"
                      : `${lastAlert.lat.toFixed(6)}, ${lastAlert.lng.toFixed(6)}`}
                  </span>
                </div>
                {(lastAlert.lat !== 0 || lastAlert.lng !== 0) && (
                  <div className="flex items-center gap-3 text-sm">
                    <AlertTriangle size={16} className="text-amber-400 flex-shrink-0" />
                    <a
                      href={`https://www.google.com/maps?q=${lastAlert.lat},${lastAlert.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-purple-400 hover:text-purple-300 underline underline-offset-2"
                    >
                      View on Google Maps
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* Send again */}
            <button
              onClick={() => { setTriggered(false); setEmailsSent(0); }}
              data-testid="button-sos-reset"
              className="w-full py-3 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-600/10 text-sm font-medium transition-all"
            >
              Send Another Alert
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-12 text-slate-500 text-xs text-center max-w-sm"
      >
        Alerts are stored locally on your device. In a real emergency, always call your local emergency number.
      </motion.p>
    </div>
  );
}
