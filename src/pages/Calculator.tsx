import { useState, useCallback } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Shield } from "lucide-react";

const SECRET_SEQUENCE = ["2", "5", "8", "0", "="];

type ButtonVariant = "number" | "operator" | "equals" | "function";

interface CalcButton {
  label: string;
  value: string;
  variant: ButtonVariant;
  wide?: boolean;
}

const buttons: CalcButton[] = [
  { label: "AC", value: "AC", variant: "function" },
  { label: "+/-", value: "+/-", variant: "function" },
  { label: "%", value: "%", variant: "function" },
  { label: "/", value: "/", variant: "operator" },
  { label: "7", value: "7", variant: "number" },
  { label: "8", value: "8", variant: "number" },
  { label: "9", value: "9", variant: "number" },
  { label: "×", value: "*", variant: "operator" },
  { label: "4", value: "4", variant: "number" },
  { label: "5", value: "5", variant: "number" },
  { label: "6", value: "6", variant: "number" },
  { label: "-", value: "-", variant: "operator" },
  { label: "1", value: "1", variant: "number" },
  { label: "2", value: "2", variant: "number" },
  { label: "3", value: "3", variant: "number" },
  { label: "+", value: "+", variant: "operator" },
  { label: "0", value: "0", variant: "number", wide: true },
  { label: ".", value: ".", variant: "number" },
  { label: "=", value: "=", variant: "equals" },
];

export default function Calculator() {
  const [, navigate] = useLocation();
  const [display, setDisplay] = useState("0");
  const [expression, setExpression] = useState("");
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [secretProgress, setSecretProgress] = useState(0);

  const checkSecret = useCallback(
    (val: string, progress: number) => {
      const expected = SECRET_SEQUENCE[progress];
      if (val === expected) {
        const next = progress + 1;
        if (next === SECRET_SEQUENCE.length) {
          setTimeout(() => navigate("/login"), 100);
          return 0;
        }
        return next;
      }
      return val === SECRET_SEQUENCE[0] ? 1 : 0;
    },
    [navigate]
  );

  const handleButton = (value: string) => {
    const newProgress = checkSecret(value, secretProgress);
    setSecretProgress(newProgress);

    if (value === "AC") {
      setDisplay("0");
      setExpression("");
      setWaitingForOperand(false);
      return;
    }

    if (value === "+/-") {
      setDisplay((d) => (parseFloat(d) * -1).toString());
      return;
    }

    if (value === "%") {
      setDisplay((d) => (parseFloat(d) / 100).toString());
      return;
    }

    if (["+", "-", "*", "/"].includes(value)) {
      setExpression(display + " " + value + " ");
      setWaitingForOperand(true);
      return;
    }

    if (value === "=") {
      try {
        const result = Function('"use strict"; return (' + expression + display + ")")();
        setDisplay(String(parseFloat(result.toFixed(10))));
        setExpression("");
        setWaitingForOperand(false);
      } catch {
        setDisplay("Error");
        setExpression("");
      }
      return;
    }

    if (value === ".") {
      if (waitingForOperand) {
        setDisplay("0.");
        setWaitingForOperand(false);
      } else if (!display.includes(".")) {
        setDisplay(display + ".");
      }
      return;
    }

    if (waitingForOperand) {
      setDisplay(value);
      setWaitingForOperand(false);
    } else {
      setDisplay(display === "0" ? value : display + value);
    }
  };

  const variantStyles: Record<ButtonVariant, string> = {
    number:
      "bg-slate-700/50 hover:bg-slate-600/60 text-white border border-white/5",
    operator:
      "bg-purple-600/40 hover:bg-purple-600/60 text-purple-200 border border-purple-500/30",
    equals:
      "bg-purple-600 hover:bg-purple-500 text-white shadow-[0_0_20px_rgba(139,92,246,0.5)] border border-purple-400/50",
    function:
      "bg-slate-600/50 hover:bg-slate-500/60 text-slate-200 border border-white/5",
  };

  return (
    <div className="min-h-screen bg-[#0F172A] flex flex-col items-center justify-center p-4">
      <div className="absolute top-6 left-6 flex items-center gap-2 opacity-20">
        <Shield size={16} className="text-purple-400" />
        <span className="text-white text-xs font-medium">SafeTap+</span>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-xs rounded-3xl overflow-hidden border border-purple-500/20 bg-slate-900/70 backdrop-blur-xl shadow-[0_0_60px_rgba(139,92,246,0.1)]"
      >
        {/* Display */}
        <div className="px-6 py-8 text-right">
          <div className="text-slate-400 text-sm h-5 mb-1 truncate">
            {expression}
          </div>
          <motion.div
            key={display}
            initial={{ opacity: 0.6, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className={`text-white font-light truncate ${
              display.length > 9 ? "text-3xl" : "text-5xl"
            }`}
            data-testid="calc-display"
          >
            {display}
          </motion.div>
        </div>

        {/* Divider */}
        <div className="h-px bg-purple-500/20 mx-4" />

        {/* Buttons */}
        <div className="grid grid-cols-4 gap-px p-4 gap-2">
          {buttons.map((btn) => (
            <motion.button
              key={btn.label}
              whileTap={{ scale: 0.92 }}
              onClick={() => handleButton(btn.value)}
              data-testid={`calc-btn-${btn.label}`}
              className={`${btn.wide ? "col-span-2" : ""} h-16 rounded-2xl text-xl font-medium transition-all ${
                variantStyles[btn.variant]
              }`}
            >
              {btn.label}
            </motion.button>
          ))}
        </div>
      </motion.div>

      <p className="mt-6 text-slate-600 text-xs">Calculator v2.1</p>
    </div>
  );
}
