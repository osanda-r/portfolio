// src/data/projectMeta.js
// Presentation-only helpers for the Projects workspace. Nothing here changes
// project content — it only picks an icon and an accent colour per category.
import {
  AppWindow,
  BrainCircuit,
  Briefcase,
  Globe,
  Layers,
  LayoutDashboard,
  Lightbulb,
  PenTool,
  Server,
  Smartphone,
  Wifi,
} from "lucide-react";

// Accent pairs used for app icons, window glows and dock tiles.
export const ACCENTS = [
  { from: "#30bfe6", to: "#0e4d6b", glow: "48 191 230" },
  { from: "#ffb87a", to: "#7a4526", glow: "255 184 122" },
  { from: "#6ee7b7", to: "#1f5d4b", glow: "110 231 183" },
  { from: "#a7eaff", to: "#2b5f8f", glow: "167 234 255" },
  { from: "#a99bff", to: "#3a2f78", glow: "169 155 255" },
];

export function getAccent(index) {
  return ACCENTS[index % ACCENTS.length];
}

/** Picks an icon from the project's existing category tag. */
export function getProjectIcon(tag = "") {
  const text = tag.toLowerCase();
  if (text.includes("ai")) return BrainCircuit;
  if (text.includes("full stack")) return Layers;
  if (text.includes("backend")) return Server;
  if (text.includes("iot")) return Wifi;
  if (text.includes("mobile")) return Smartphone;
  if (text.includes("web")) return Globe;
  if (text.includes("design")) return PenTool;
  if (text.includes("admin")) return LayoutDashboard;
  if (text.includes("business")) return Briefcase;
  if (text.includes("concept")) return Lightbulb;
  return AppWindow;
}
