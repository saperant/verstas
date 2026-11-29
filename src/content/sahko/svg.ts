/**
 * Simplified symbol drawings in the style of IEC 60617, 48×48 viewBox, stroked
 * with currentColor (the renderer sets fill none, stroke-width 2, round caps).
 * Shared by the electrical and electronics domains.
 */

const txt = (x: number, y: number, s: string, size = 9) =>
  `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="currentColor" stroke="none" font-family="sans-serif">${s}</text>`;

// --- installation drawing symbols ------------------------------------------------

/** Socket outlet: semicircle on its diameter, connection line downwards. */
const socketBase = '<path d="M14 26a10 10 0 0 1 20 0z"/><path d="M24 26v14"/>';
export const SOCKET = socketBase;
export const SOCKET_DOUBLE = socketBase + txt(39, 15, '2', 10);
export const SOCKET_EARTH = socketBase + '<path d="M12 14h24"/>';
export const SOCKET_IP44 = socketBase + '<path d="M12 14h24"/>' + txt(24, 9, 'IP44', 8);
export const SOCKET_DATA = socketBase + txt(24, 12, 'TP', 9);
export const SOCKET_ANTENNA = socketBase + txt(24, 12, 'TV', 9);

/** Switch: small circle, lever at 45°, strokes for poles. */
const sw = '<circle cx="14" cy="34" r="4"/><path d="M17 31 33 15"/>';
export const SWITCH_1 = sw + '<path d="M33 15l4 4"/>';
export const SWITCH_2 = sw + '<path d="M33 15l4 4"/><path d="M29 19l4 4"/>';
export const SWITCH_SERIES = '<circle cx="18" cy="34" r="4"/><path d="M21 31 35 17"/><path d="M35 17l4 4"/><path d="M16 30 10 12"/><path d="M10 12l-5 2"/>';
export const SWITCH_2WAY = '<circle cx="24" cy="24" r="4"/><path d="M27 21 39 9"/><path d="M39 9l4 4"/><path d="M21 27 9 39"/><path d="M9 39l-4-4"/>';
export const SWITCH_INTERMEDIATE = SWITCH_2WAY + '<path d="M21 21 9 9"/><path d="M9 9l-4 4"/><path d="M27 27 39 39"/><path d="M39 39l4-4"/>';
export const SWITCH_DIMMER = sw + '<path d="M33 15l4 4"/><path d="M8 44 22 44 22 38z" fill="currentColor"/>';
export const PUSH_BUTTON = '<circle cx="24" cy="24" r="10"/><circle cx="24" cy="24" r="4"/>';

export const LUMINAIRE = '<circle cx="24" cy="24" r="12"/><path d="M15.5 15.5l17 17M32.5 15.5l-17 17"/>';
export const FLUORESCENT = '<path d="M6 24h36"/><path d="M6 18v12M42 18v12"/>';
export const EMERGENCY = '<circle cx="24" cy="24" r="12"/><path d="M15.5 15.5l17 17M32.5 15.5l-17 17"/><circle cx="24" cy="24" r="4" fill="currentColor"/>';
export const JUNCTION_BOX = '<path d="M4 24h12M32 24h12"/><circle cx="24" cy="24" r="8"/><circle cx="24" cy="24" r="2" fill="currentColor"/>';
export const BOARD = '<rect x="6" y="14" width="36" height="20"/><path d="M6 34 42 14 42 34z" fill="currentColor"/>';
export const CABLE_UP = '<path d="M6 36h18"/><circle cx="24" cy="36" r="2" fill="currentColor"/><path d="M24 36 38 12"/><path d="M38 12l-7 2M38 12l1 7"/>';
export const CABLE_DOWN = '<path d="M6 12h18"/><circle cx="24" cy="12" r="2" fill="currentColor"/><path d="M24 12 38 36"/><path d="M38 36l-7-2M38 36l1-7"/>';
export const EARTH = '<path d="M24 6v18"/><path d="M12 24h24M16 30h16M20 36h8"/>';
export const PE_TERMINAL = '<circle cx="24" cy="24" r="14"/><path d="M24 12v10"/><path d="M16 22h16M19 27h10M22 32h4"/>';
export const FUSE = '<rect x="16" y="8" width="16" height="32"/><path d="M24 2v44"/>';
export const BREAKER = '<path d="M24 4v12"/><path d="M24 44V30"/><path d="M24 30 14 14"/><path d="M21 13l6 6M27 13l-6 6"/>';
export const RCD = BREAKER + '<ellipse cx="34" cy="26" rx="7" ry="4"/>' + txt(40, 44, 'IΔ', 8);
export const CONTACTOR = '<path d="M24 4v12"/><path d="M24 44V30"/><path d="M24 30 14 14"/><path d="M21 16a3 3 0 0 0 6 0"/>';
export const MOTOR = '<circle cx="24" cy="24" r="14"/>' + txt(24, 29, 'M', 14);
export const TRANSFORMER = '<circle cx="24" cy="17" r="10"/><circle cx="24" cy="31" r="10"/>';
export const METER = '<rect x="8" y="12" width="32" height="24"/>' + txt(24, 28, 'Wh', 11);
export const HEATER = '<rect x="6" y="14" width="36" height="20"/><path d="M14 14v20M24 14v20M34 14v20"/>';
export const ANTENNA = '<path d="M24 44V12"/><path d="M12 4 24 18 36 4"/>';
export const SMOKE = '<rect x="10" y="10" width="28" height="28"/><path d="M17 30c3-4-2-6 1-10M24 30c3-4-2-6 1-10M31 30c3-4-2-6 1-10"/>';
export const BELL = '<path d="M14 30a10 10 0 0 1 20 0z"/><path d="M24 30v12"/>';
export const BUZZER = '<path d="M14 18a10 10 0 0 0 20 0z"/><path d="M14 18h20"/><path d="M24 28v14"/>';

// --- schematic symbols --------------------------------------------------------------

export const RESISTOR_IEC = '<path d="M2 24h10M36 24h10"/><rect x="12" y="18" width="24" height="12"/>';
export const RESISTOR_ANSI = '<path d="M2 24h8l3-6 5 12 5-12 5 12 5-12 5 12 3-6h8"/>';
export const POT = RESISTOR_IEC + '<path d="M24 40V31"/><path d="M20 35l4-4 4 4"/>';
export const VARIABLE_R = RESISTOR_IEC + '<path d="M12 38 36 10"/><path d="M36 10l-6 1M36 10l-1 6"/>';
export const CAPACITOR = '<path d="M2 24h18M28 24h18"/><path d="M20 12v24M28 12v24"/>';
export const CAPACITOR_POL = '<path d="M2 24h18M28 24h18"/><path d="M20 12v24"/><path d="M28 12v24" stroke-width="4"/><path d="M12 12v6M9 15h6"/>';
export const INDUCTOR = '<path d="M2 24h6"/><path d="M8 24a5 5 0 0 1 10 0a5 5 0 0 1 10 0a5 5 0 0 1 10 0"/><path d="M38 24h8"/>';
export const DIODE = '<path d="M2 24h14M32 24h14"/><path d="M16 14v20l16-10z"/><path d="M32 14v20"/>';
export const ZENER = '<path d="M2 24h14M32 24h14"/><path d="M16 14v20l16-10z"/><path d="M28 12l4 2v20l4 2"/>';
export const LED = DIODE + '<path d="M26 10 32 4M32 4l-5 1M32 4l-1 5"/><path d="M33 13 39 7M39 7l-5 1M39 7l-1 5"/>';
export const PHOTODIODE = DIODE + '<path d="M32 4 26 10M26 10l5-1M26 10l1-5"/><path d="M39 7 33 13M33 13l5-1M33 13l1-5"/>';
export const NPN = '<circle cx="28" cy="24" r="16"/><path d="M4 24h16"/><path d="M20 14v20"/><path d="M20 19 34 8v-6"/><path d="M20 29 34 40v6"/><path d="M34 40l-6 0M34 40l-3-5"/>';
export const PNP = '<circle cx="28" cy="24" r="16"/><path d="M4 24h16"/><path d="M20 14v20"/><path d="M20 19 34 8v-6"/><path d="M20 29 34 40v6"/><path d="M20 29l6 0M20 29l3 5"/>';
export const NMOS = '<path d="M4 34h12V14"/><path d="M20 12v6M20 21v6M20 30v6"/><path d="M20 15h14V4M20 33h14v11M20 24h14v9"/><path d="M20 24l5-3M20 24l5 3"/>';
export const PMOS = '<path d="M4 34h12V14"/><path d="M20 12v6M20 21v6M20 30v6"/><path d="M20 15h14V4M20 33h14v11M20 24h14v9"/><path d="M28 24l-5-3M28 24l-5 3"/>';
export const LAMP = '<path d="M2 24h10M36 24h10"/><circle cx="24" cy="24" r="12"/><path d="M15.5 15.5l17 17M32.5 15.5l-17 17"/>';
export const BATTERY = '<path d="M2 24h14M32 24h14"/><path d="M16 12v24" /><path d="M22 18v12" stroke-width="4"/><path d="M28 12v24"/><path d="M32 18v12" stroke-width="4"/>' + txt(10, 14, '+', 10);
export const CELL = '<path d="M2 24h18M26 24h20"/><path d="M20 12v24"/><path d="M26 18v12" stroke-width="4"/>' + txt(12, 14, '+', 10);
export const CONTACT_NO = '<path d="M2 30h14M32 30h14"/><path d="M16 30 32 18"/><path d="M32 30v-4"/>';
export const CONTACT_NC = '<path d="M2 30h14M32 30h14"/><path d="M32 30V16"/><path d="M16 30 36 18"/>';
export const COIL = '<path d="M24 2v12M24 34v12"/><rect x="12" y="14" width="24" height="20"/>';
export const GROUND = '<path d="M24 6v18"/><path d="M12 24h24M16 30h16M20 36h8"/>';
export const CHASSIS = '<path d="M24 6v18"/><path d="M12 24h24"/><path d="M14 24l-4 8M22 24l-4 8M30 24l-4 8M38 24l-4 8"/>';
export const SUPPLY = '<path d="M24 44V14"/><path d="M14 14h20"/>' + txt(24, 10, 'VCC', 9);
export const OPAMP = '<path d="M10 6v36l32-18z"/><path d="M2 14h8M2 34h8M42 24h4"/>' + txt(16, 18, '−', 11) + txt(16, 38, '+', 11);
export const AC_SOURCE = '<circle cx="24" cy="24" r="14"/><path d="M16 24c3-8 5-8 8 0s5 8 8 0"/>';
export const DC_SOURCE = '<circle cx="24" cy="24" r="14"/>' + txt(24, 22, '+', 10) + txt(24, 34, '−', 10);
export const CRYSTAL = '<path d="M2 24h12M34 24h12"/><path d="M14 14v20M34 14v20"/><rect x="19" y="16" width="10" height="16"/>';
