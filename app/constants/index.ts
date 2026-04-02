export const COLORS = {
  bg: "#0a0c10",
  surface: "#12151c",
  surfaceElevated: "#1a1e28",
  border: "#2a2f3d",
  borderLight: "#3a4155",

  gold: "#c89b3c",
  goldLight: "#e8c06a",
  goldDim: "#7a5e22",

  blue: "#4d9be6",
  blueDim: "#1e3d5c",

  teal: "#2bb5a0",
  tealDim: "#0d3d37",

  red: "#e05c5c",
  redDim: "#4a1c1c",

  purple: "#9d7de6",
  purpleDim: "#2d1f4a",

  textPrimary: "#e8ecf4",
  textSecondary: "#8892a4",
  textMuted: "#4a5168",

  locked: "#2a2f3d",
  lockedText: "#4a5168",
};

export const TIER_CONFIG = {
  archon: {
    label: "Archon Quest",
    color: COLORS.gold,
    dimColor: COLORS.goldDim,
    icon: "star",
    description: "Major life document",
  },
  story: {
    label: "Story Quest",
    color: COLORS.blue,
    dimColor: COLORS.blueDim,
    icon: "book",
    description: "Important ID or clearance",
  },
  world: {
    label: "World Quest",
    color: COLORS.teal,
    dimColor: COLORS.tealDim,
    icon: "globe",
    description: "Supporting document",
  },
  daily: {
    label: "Daily Commission",
    color: COLORS.textSecondary,
    dimColor: COLORS.locked,
    icon: "check-circle",
    description: "Routine task",
  },
};

export const STEP_TYPE_CONFIG = {
  visit_url: { icon: "external-link", label: "Online Task", color: COLORS.blue },
  fill_form: { icon: "edit-3", label: "Fill Form", color: COLORS.purple },
  visit_office: { icon: "map-pin", label: "Visit Office", color: COLORS.teal },
  wait: { icon: "clock", label: "Wait", color: COLORS.gold },
  prepare_docs: { icon: "file-text", label: "Prepare Docs", color: COLORS.textSecondary },
  complete: { icon: "check-circle", label: "Complete", color: COLORS.teal },
};

export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000/api";
