"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "@/lib/game/store";
import { WHEEL_SEGMENTS, WHEEL_PAID_SPIN_COST } from "@/lib/game/config";

interface Props {
  open: boolean;
  onClose: () => void;
}

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, "0")}-${d.getDate().toString().padStart(2, "0")}`;
}

export default function WheelModal({ open, onClose }: Props) {
  const wheel = useGameStore((s) => s.wheel);
  const money = useGameStore((s) => s.money);
  const spinWheel = useGameStore((s) => s.spinWheel);
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState<{ label: string; emoji: string; reward: string; color: string } | null>(null);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const lastFreeDate = new Date(wheel.lastFreeSpinAt).toISOString().slice(0, 10);
  const freeSpinAvailable = lastFreeDate !== todayStr();
  const canPaySpin = money >= WHEEL_PAID_SPIN_COST;

  const handleSpin = (free: boolean) => {
    if (spinning) return;
    const r = spinWheel(free);
    if (!r) return;
    setSpinning(true);
    setResult(null);
    // Вычисляем угол для выбранного сегмента
    const segIndex = WHEEL_SEGMENTS.findIndex((s) => s.id === r.segment.id);
    const segAngle = 360 / WHEEL_SEGMENTS.length;
    const targetRotation = 360 * 5 + (360 - (segIndex * segAngle + segAngle / 2));
    setRotation(targetRotation);
    setTimeout(() => {
      setResult({
        label: r!.segment.label,
        emoji: r!.segment.emoji,
        reward: r!.reward,
        color: r!.segment.color,
      });
      setSpinning(false);
    }, 4000);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="gothic-panel-premium p-5 md:p-6 max-w-md w-full relative"
            initial={{ scale: 0.92, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.92, y: 20 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-red-950/60 hover:bg-red-900 text-zinc-300 text-lg flex items-center justify-center"
            >×</button>
            <h2 className="gothic-display text-lg text-center mb-2" style={{ color: "#fbbf24" }}>
              🎡 Колесо Фортуны
            </h2>
            <p className="text-xs text-center text-zinc-400 font-mono mb-4">
              1 бесплатный спин в день · платные по {WHEEL_PAID_SPIN_COST}💰
            </p>

            {/* Колесо SVG */}
            <div className="relative mx-auto mb-4" style={{ width: 280, height: 280 }}>
              <motion.svg
                viewBox="0 0 200 200"
                animate={{ rotate: rotation }}
                transition={{ duration: 4, ease: "easeOut" }}
                style={{ width: "100%", height: "100%" }}
              >
                {WHEEL_SEGMENTS.map((seg, i) => {
                  const segAngle = 360 / WHEEL_SEGMENTS.length;
                  const startAngle = i * segAngle - 90;
                  const endAngle = startAngle + segAngle;
                  const startRad = (startAngle * Math.PI) / 180;
                  const endRad = (endAngle * Math.PI) / 180;
                  const cx = 100, cy = 100, r = 90;
                  const x1 = cx + r * Math.cos(startRad);
                  const y1 = cy + r * Math.sin(startRad);
                  const x2 = cx + r * Math.cos(endRad);
                  const y2 = cy + r * Math.sin(endRad);
                  const path = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`;
                  const textRad = ((startAngle + endAngle) / 2) * Math.PI / 180;
                  const tx = cx + (r * 0.65) * Math.cos(textRad);
                  const ty = cy + (r * 0.65) * Math.sin(textRad);
                  return (
                    <g key={seg.id}>
                      <path d={path} fill={seg.color} stroke="#0a0606" strokeWidth="1.5" opacity="0.85" />
                      <text
                        x={tx} y={ty}
                        fill="white"
                        fontSize="10"
                        fontWeight="bold"
                        textAnchor="middle"
                        style={{ textShadow: "0 1px 2px rgba(0,0,0,0.9)" }}
                        transform={`rotate(${(startAngle + endAngle) / 2 + 90}, ${tx}, ${ty})`}
                      >
                        {seg.emoji}
                      </text>
                      <text
                        x={tx} y={ty + 8}
                        fill="white"
                        fontSize="6"
                        textAnchor="middle"
                        style={{ textShadow: "0 1px 2px rgba(0,0,0,0.9)" }}
                        transform={`rotate(${(startAngle + endAngle) / 2 + 90}, ${tx}, ${ty})`}
                      >
                        {seg.label}
                      </text>
                    </g>
                  );
                })}
                {/* Центр */}
                <circle cx="100" cy="100" r="12" fill="#1a0e08" stroke="#d4af37" strokeWidth="2" />
                <circle cx="100" cy="100" r="6" fill="#d4af37" />
              </motion.svg>
              {/* Стрелка */}
              <svg className="absolute top-0 left-1/2 -translate-x-1/2 pointer-events-none" width="24" height="32" viewBox="0 0 24 32">
                <path d="M 12 28 L 4 4 L 20 4 Z" fill="#d4af37" stroke="#0a0606" strokeWidth="1" />
                <circle cx="12" cy="6" r="3" fill="#dc2626" />
              </svg>
            </div>

            {/* Результат */}
            <AnimatePresence>
              {result && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  className="text-center mb-3 p-2 rounded-lg"
                  style={{ background: result.color + "22", border: `1px solid ${result.color}` }}
                >
                  <div className="text-2xl mb-1">{result.emoji}</div>
                  <div className="text-sm font-bold" style={{ color: result.color }}>{result.label}</div>
                  <div className="text-xs text-zinc-300 font-mono">{result.reward}</div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Кнопки */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleSpin(true)}
                disabled={!freeSpinAvailable || spinning}
                className={`btn-blood-gold py-2.5 rounded-lg text-xs font-bold transition-all ${!freeSpinAvailable || spinning ? "opacity-40 cursor-not-allowed" : ""}`}
              >
                {freeSpinAvailable ? "🎁 Бесплатный спин" : "⏰ Завтра"}
              </button>
              <button
                onClick={() => handleSpin(false)}
                disabled={!canPaySpin || spinning}
                className={`btn-royal-velvet py-2.5 rounded-lg text-xs font-bold transition-all ${!canPaySpin || spinning ? "opacity-40 cursor-not-allowed" : ""}`}
              >
                💰 Спин ({WHEEL_PAID_SPIN_COST}💰)
              </button>
            </div>
            <div className="text-[10px] text-zinc-500 font-mono text-center mt-2">
              Всего спинов: {wheel.totalSpins}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
