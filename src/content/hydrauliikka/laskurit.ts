/** Hydraulic and pneumatic calculators. */
import { L } from '../../kit/text';
import { CalcEntry, CalcError, Section } from '../../kit/types';

const BAR = 1e5;
const area = (dMm: number) => (Math.PI / 4) * Math.pow(dMm / 1000, 2);

const cylinder: CalcEntry = {
  kind: 'calc',
  id: 'sylinteri',
  title: L('Sylinterin voima ja nopeus', 'Cylinder force and speed'),
  summary: L('Hydrauliikkasylinterin voima (työntö/veto), nopeus ja hydraulinen teho', 'Force (push/pull), speed and hydraulic power of a hydraulic cylinder'),
  keywords: ['sylinteri', 'hydrauliikka', 'voima', 'nopeus', 'paine', 'tilavuusvirta', 'cylinder', 'force', 'speed', 'pressure', 'flow', 'kN', 'bar', 'l/min'],
  sources: [L('ISO 4413 (hydraulisen tehon yleissäännöt ja turvallisuus)', 'ISO 4413 (hydraulic fluid power – general rules and safety)'), L('Hydrauliikan oppikirjat (sylinterin mitoituskaavat)', 'Hydraulics textbooks (cylinder sizing formulas)')],
  inputs: [
    { id: 'D', label: L('Männän halkaisija D', 'Piston diameter D'), type: 'number', unit: 'mm', default: 80, min: 1, required: true },
    { id: 'd', label: L('Männänvarren halkaisija d', 'Rod diameter d'), type: 'number', unit: 'mm', default: 36, min: 0 },
    { id: 'p', label: L('Käyttöpaine p', 'Operating pressure p'), type: 'number', unit: 'bar', default: 160, min: 0, required: true },
    { id: 'Q', label: L('Tilavuusvirta Q', 'Flow rate Q'), type: 'number', unit: 'l/min', default: 40, min: 0, required: true },
  ],
  compute(v) {
    if (v.d >= v.D) throw new CalcError(L('Männänvarren halkaisija pitää olla pienempi kuin männän halkaisija.', 'The rod diameter must be smaller than the piston diameter.'));
    const aP = area(v.D);
    const aR = area(v.D) - area(v.d);
    const q = (v.Q * 1e-3) / 60; // m³/s
    const p = v.p * BAR;
    const fPush = p * aP;
    const fPull = p * aR;
    const vPush = q / aP;
    return {
      outputs: [
        { label: L('Voima työntäessä', 'Pushing force'), value: fPush / 1000, unit: 'kN', digits: 2, primary: true },
        { label: L('Voima vetäessä', 'Pulling force'), value: fPull / 1000, unit: 'kN', digits: 2, primary: true },
        { label: L('Nopeus työntäessä', 'Pushing speed'), value: vPush * 60, unit: 'm/min', digits: 2 },
        { label: L('Nopeus vetäessä', 'Pulling speed'), value: (q / aR) * 60, unit: 'm/min', digits: 2 },
        { label: L('Hydraulinen teho', 'Hydraulic power'), value: (p * q) / 1000, unit: 'kW', digits: 2 },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'F = p · A\nv = Q / A\nP = p · Q', where: [['F', L('voima', 'force')], ['p', L('paine (Pa)', 'pressure (Pa)')], ['A', L('pinta-ala (m²)', 'area (m²)')], ['v', L('nopeus', 'speed')], ['Q', L('tilavuusvirta (m³/s)', 'flow rate (m³/s)')], ['P', L('teho', 'power')]] },
    { type: 'formula', formula: 'A_mäntä = π D² / 4\nA_varsi = π (D² − d²) / 4', where: [['D', L('männän halkaisija', 'piston diameter')], ['d', L('varren halkaisija', 'rod diameter')]] },
  ],
  related: ['putken-painehavio', 'pumpun-teho', 'paineakku', 'ilmankulutus'],
};

const pipeLoss: CalcEntry = {
  kind: 'calc',
  id: 'putken-painehavio',
  title: L('Putken painehäviö (Darcy–Weisbach)', 'Pipe pressure loss (Darcy–Weisbach)'),
  summary: L('Painehäviö putkessa virtauksesta: Reynoldsin luku, kitkakerroin ja Δp', 'Pressure drop in a pipe from flow: Reynolds number, friction factor and Δp'),
  keywords: ['painehäviö', 'putki', 'darcy', 'weisbach', 'reynolds', 'kitkakerroin', 'lambda', 'laminaarinen', 'turbulenttinen', 'karheus', 'viskositeetti', 'pressure drop', 'pipe', 'friction factor', 'viscosity'],
  sources: [
    L('Darcy–Weisbach-yhtälö ja Haalandin approksimaatio, virtaustekniikan oppikirjat (esim. Idelchik: Handbook of Hydraulic Resistance)', 'Darcy–Weisbach equation and Haaland approximation, fluid mechanics textbooks (e.g. Idelchik: Handbook of Hydraulic Resistance)'),
    L('ISO 4413 (hydrauliikkajärjestelmät)', 'ISO 4413 (hydraulic fluid power systems)'),
  ],
  inputs: [
    { id: 'D', label: L('Putken sisähalkaisija D', 'Pipe inner diameter D'), type: 'number', unit: 'mm', default: 20, min: 0.1, required: true },
    { id: 'L', label: L('Putken pituus L', 'Pipe length L'), type: 'number', unit: 'm', default: 10, min: 0, required: true },
    { id: 'Q', label: L('Tilavuusvirta Q', 'Flow rate Q'), type: 'number', unit: 'l/min', default: 40, min: 0, required: true },
    { id: 'nu', label: L('Kinem. viskositeetti ν', 'Kinematic viscosity ν'), type: 'number', unit: 'cSt (mm²/s)', default: 46, min: 0.01, help: L('Hydrauliöljy 40 °C:ssä noin 32–68 cSt', 'Hydraulic oil at 40 °C about 32–68 cSt') },
    { id: 'rho', label: L('Tiheys ρ', 'Density ρ'), type: 'number', unit: 'kg/m³', default: 870, min: 1 },
    { id: 'eps', label: L('Pinnan karheus ε', 'Surface roughness ε'), type: 'number', unit: 'mm', default: 0.045, min: 0, help: L('Teräsputki noin 0,045 mm, muoviputki 0–0,0015 mm', 'Steel pipe about 0.045 mm, plastic pipe 0–0.0015 mm') },
  ],
  compute(v) {
    const dM = v.D / 1000;
    const a = (Math.PI / 4) * dM * dM;
    const q = (v.Q * 1e-3) / 60;
    const vel = q / a;
    const re = (vel * dM) / (v.nu * 1e-6);
    let lambda: number;
    let regime: string;
    if (re > 0 && re < 2300) {
      lambda = 64 / re;
      regime = 'laminaarinen';
    } else {
      const rel = v.eps / v.D;
      lambda = Math.pow(-1.8 * Math.log10(Math.pow(rel / 3.7, 1.11) + 6.9 / re), -2);
      regime = re <= 4000 ? 'siirtymäalue' : 'turbulenttinen (sileä tai karhea putki)';
    }
    const dp = lambda * (v.L / dM) * (v.rho * vel * vel) / 2;
    const regimeEn = re > 0 && re < 2300 ? 'laminar' : re <= 4000 ? 'transition' : 'turbulent';
    return {
      outputs: [
        { label: L('Virtausnopeus', 'Flow velocity'), value: vel, unit: 'm/s', digits: 2 },
        { label: L('Reynoldsin luku Re', 'Reynolds number Re'), value: re, unit: '–', digits: 0, primary: true },
        { label: L('Virtaustyyppi', 'Flow regime'), value: L(regime, regimeEn), primary: true },
        { label: L('Kitkakerroin λ', 'Friction factor λ'), value: lambda, unit: '–', digits: 4 },
        { label: L('Painehäviö Δp', 'Pressure drop Δp'), value: dp / BAR, unit: 'bar', digits: 3, primary: true },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'Re = v · D / ν\nλ = 64 / Re   (Re < 2300)\n1/√λ = −1,8 · log₁₀[(ε / 3,7D)^1,11 + 6,9 / Re]   (turbulenttinen, Haaland)\nΔp = λ · (L/D) · ρv² / 2', where: [['Re', L('Reynoldsin luku', 'Reynolds number')], ['v', L('virtausnopeus', 'flow velocity')], ['ν', L('kinemaattinen viskositeetti', 'kinematic viscosity')], ['λ', L('kitkakerroin', 'friction factor')], ['ε', L('karheus', 'roughness')], ['Δp', L('painehäviö', 'pressure drop')]] },
    { type: 'note', text: L('Haalandin approksimaatio on tarkka noin ±2 %. Hyvin suurilla Re-luvuilla tai karheilla putkilla tarkista λ Moody- tai Colebrook–White-diagrammista.', 'The Haaland approximation is accurate to about ±2 %. At very high Re or rough pipes check λ from the Moody or Colebrook–White chart.') },
  ],
  related: ['sylinteri', 'pumpun-teho'],
};

const pump: CalcEntry = {
  kind: 'calc',
  id: 'pumpun-teho',
  title: L('Pumpun teho', 'Pump power'),
  summary: L('Hydraulinen teho, akseliteho ja hukkalämpö pumpussa', 'Hydraulic power, shaft power and heat loss of a pump'),
  keywords: ['pumppu', 'teho', 'hyötysuhde', 'hydraulinen teho', 'akseliteho', 'pump', 'power', 'efficiency', 'kW'],
  sources: [L('ISO 4413 (hydrauliikkajärjestelmät)', 'ISO 4413 (hydraulic fluid power systems)'), L('Pumppuvalmistajien tekniset tiedot ja oppikirjat', 'Pump manufacturers’ technical data and textbooks')],
  inputs: [
    { id: 'p', label: L('Paine p', 'Pressure p'), type: 'number', unit: 'bar', default: 200, min: 0, required: true },
    { id: 'Q', label: L('Tilavuusvirta Q', 'Flow rate Q'), type: 'number', unit: 'l/min', default: 30, min: 0, required: true },
    { id: 'eta', label: L('Kokonaishyötysuhde η', 'Overall efficiency η'), type: 'number', unit: '%', default: 90, min: 1, max: 100 },
  ],
  compute(v) {
    const pHyd = v.p * BAR * ((v.Q * 1e-3) / 60); // W
    const pShaft = pHyd / (v.eta / 100);
    return {
      outputs: [
        { label: L('Hydraulinen teho P_h', 'Hydraulic power P_h'), value: pHyd / 1000, unit: 'kW', digits: 2, primary: true },
        { label: L('Akseliteho P_aks', 'Shaft power P_shaft'), value: pShaft / 1000, unit: 'kW', digits: 2, primary: true },
        { label: L('Hukkalämpö', 'Heat loss'), value: (pShaft - pHyd) / 1000, unit: 'kW', digits: 2 },
      ],
    };
  },
  info: [{ type: 'formula', formula: 'P_h = p · Q\nP_aks = P_h / η', where: [['P_h', L('hydraulinen teho (W)', 'hydraulic power (W)')], ['P_aks', L('akseliteho (W)', 'shaft power (W)')], ['η', L('kokonaishyötysuhde', 'overall efficiency')]] }],
  related: ['sylinteri', 'putken-painehavio'],
};

const accumulator: CalcEntry = {
  kind: 'calc',
  id: 'paineakku',
  title: L('Paineakun mitoitus', 'Accumulator sizing'),
  summary: L('Esitäytetyn kalvoakun nimellistilavuus käytettävän öljymäärän mukaan (isoterminen/adiabaattinen)', 'Nominal volume of a precharged bladder accumulator for a usable oil volume (isothermal/adiabatic)'),
  keywords: ['paineakku', 'akku', 'esitäyttö', 'kalvoakku', 'tilavuus', 'accumulator', 'precharge', 'bladder', 'hydraulic', 'V0', 'ΔV'],
  sources: [L('ISO 5598 (hydrauliikka-akut)', 'ISO 5598 (hydraulic accumulators)'), L('Akkuvalmistajien mitoitusohjeet ja oppikirjat', 'Accumulator manufacturers’ sizing instructions and textbooks')],
  inputs: [
    { id: 'dV', label: L('Käytettävä öljymäärä ΔV', 'Usable oil volume ΔV'), type: 'number', unit: 'l', default: 5, min: 0.01, required: true },
    { id: 'p0', label: L('Esitäyttöpaine p₀', 'Precharge pressure p₀'), type: 'number', unit: 'bar', default: 90, min: 0, required: true, help: L('Tyypillisesti noin 0,9 · p₁', 'Typically about 0.9 · p₁') },
    { id: 'p1', label: L('Minimikäyttöpaine p₁', 'Minimum working pressure p₁'), type: 'number', unit: 'bar', default: 100, min: 0, required: true },
    { id: 'p2', label: L('Maksimikäyttöpaine p₂', 'Maximum working pressure p₂'), type: 'number', unit: 'bar', default: 250, min: 0, required: true },
    {
      id: 'mode',
      label: L('Prosessi', 'Process'),
      type: 'select',
      choices: [
        { value: 'iso', label: L('Isoterminen (hidas, lämpö ehtii tasoittua)', 'Isothermal (slow, heat evens out)') },
        { value: 'adia', label: L('Adiabaattinen (nopea, k = 1,4 typelle)', 'Adiabatic (fast, k = 1.4 for nitrogen)') },
      ],
    },
    { id: 'k', label: L('Isentrooppieksponentti k', 'Isentropic exponent k'), type: 'number', default: 1.4, min: 1, max: 1.67, visible: (v) => v.mode === 'adia' },
  ],
  compute(v) {
    if (v.p1 <= 0 || v.p2 <= 0) throw new CalcError(L('Käyttöpaineiden pitää olla yli nollan.', 'The working pressures must be above zero.'));
    if (v.p0 >= v.p1) throw new CalcError(L('Esitäyttöpaineen (p₀) pitää olla pienempi kuin minimikäyttöpaine (p₁).', 'The precharge (p₀) must be below the minimum working pressure (p₁).'));
    if (v.p1 >= v.p2) throw new CalcError(L('Minimikäyttöpaineen (p₁) pitää olla pienempi kuin maksimikäyttöpaine (p₂).', 'The minimum working pressure (p₁) must be below the maximum (p₂).'));
    const atm = 1.013;
    const p0a = v.p0 + atm;
    const p1a = v.p1 + atm;
    const p2a = v.p2 + atm;
    let v0: number;
    if (v.mode === 'adia') {
      v0 = v.dV / (Math.pow(p0a / p1a, 1 / v.k) - Math.pow(p0a / p2a, 1 / v.k));
    } else {
      v0 = v.dV / (p0a * (1 / p1a - 1 / p2a));
    }
    return {
      outputs: [{ label: L('Akku nimellistilavuus V₀', 'Nominal accumulator volume V₀'), value: v0, unit: 'l', digits: 1, primary: true }],
      notes: [L('Lasku käyttää absoluuttisia paineita (lisätään 1,013 bar ilmanpaine). Valitse seuraava suurempi vakiokoko.', 'The calculation uses absolute pressures (adds 1.013 bar atmospheric pressure). Choose the next larger standard size.')],
    };
  },
  info: [
    { type: 'formula', formula: 'isoterminen:  V₀ = ΔV / [p₀a · (1/p₁a − 1/p₂a)]\nadiabaattinen:  V₀ = ΔV / [(p₀a/p₁a)^(1/k) − (p₀a/p₂a)^(1/k)]', where: [['V₀', L('akun nimellistilavuus', 'nominal accumulator volume')], ['ΔV', L('käytettävä öljymäärä', 'usable oil volume')], ['p₀a, p₁a, p₂a', L('absoluuttiset paineet (esitäyttö, min, max)', 'absolute pressures (precharge, min, max)')], ['k', L('isentrooppieksponentti (typelle 1,4)', 'isentropic exponent (nitrogen 1.4)')]] },
  ],
  related: ['sylinteri', 'pumpun-teho'],
};

const airUse: CalcEntry = {
  kind: 'calc',
  id: 'ilmankulutus',
  title: L('Pneumaattisen sylinterin ilmankulutus', 'Pneumatic cylinder air consumption'),
  summary: L('Normalisoitu ilmankulutus (ANR) iskoa ja minuuttia kohti kaksitoimiselle sylinterille', 'Normalized air consumption (ANR) per stroke and per minute for a double-acting cylinder'),
  keywords: ['pneumatiikka', 'ilmankulutus', 'ANR', 'sylinteri', 'kompressori', 'ilma', 'l/min', 'paineilma', 'pneumatic', 'air consumption', 'compressor', 'normal liters'],
  sources: [
    L('ISO 6358-1 (pneumaattisten komponenttien virtausominaisuudet)', 'ISO 6358-1 (flow-rate characteristics of pneumatic components)'),
    L('ISO 8778 (standardi referenssi-ilmakehä)', 'ISO 8778 (standard reference atmosphere)'),
  ],
  inputs: [
    { id: 'D', label: L('Männän halkaisija D', 'Piston diameter D'), type: 'number', unit: 'mm', default: 50, min: 1, required: true },
    { id: 'd', label: L('Männänvarren halkaisija d', 'Rod diameter d'), type: 'number', unit: 'mm', default: 20, min: 0 },
    { id: 's', label: L('Iskunpituus s', 'Stroke s'), type: 'number', unit: 'mm', default: 200, min: 1, required: true },
    { id: 'p', label: L('Käyttöpaine (yli)', 'Operating pressure (gauge)'), type: 'number', unit: 'bar', default: 6, min: 0, required: true },
    { id: 'n', label: L('Iskua minuutissa n', 'Strokes per minute n'), type: 'number', unit: '1/min', default: 10, min: 0 },
    { id: 'T', label: L('Ilman lämpötila T', 'Air temperature T'), type: 'number', unit: '°C', default: 20, min: -40, max: 100 },
  ],
  compute(v) {
    if (v.d >= v.D) throw new CalcError(L('Männänvarren halkaisija pitää olla pienempi kuin männän halkaisija.', 'The rod diameter must be smaller than the piston diameter.'));
    const aP = area(v.D);
    const aR = area(v.D) - area(v.d);
    const vGeom = (aP + aR) * (v.s / 1000); // m³ per kaksitoiminen isku
    const pAbs = v.p + 1.013;
    const tAbs = v.T + 273.15;
    const vN = vGeom * (pAbs / 1.013) * (293.15 / tAbs); // m³ (ANR) per isku
    return {
      outputs: [
        { label: L('Ilmaa iskoa kohti (ANR)', 'Air per stroke (ANR)'), value: vN * 1000, unit: 'l', digits: 1, primary: true },
        { label: L('Ilmaa minuutissa (ANR)', 'Air per minute (ANR)'), value: vN * 1000 * v.n, unit: 'l/min', digits: 1, primary: true },
        { label: L('Vastaava vapaa ilma (kompressori)', 'Equivalent free air (compressor)'), value: vN * 1000 * v.n, unit: 'l/min', digits: 1, note: L('ANR-tilavuus vastaa samaa massavirtaa kuin kompressorin imemä vapaa ilma', 'The ANR volume equals the same mass flow as the free air drawn in by the compressor') },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'V_ANR = (A_mäntä + A_varsi) · s · (p_abs / 1,013 bar) · (293,15 K / T_abs)', where: [['V_ANR', L('normalisoitu tilavuus iskoa kohti', 'normalized volume per stroke')], ['A_mäntä, A_varsi', L('mäntän ja vetopuolen pinta-alat', 'piston-side and rod-side areas')], ['p_abs', L('absoluuttinen käyttöpaine', 'absolute operating pressure')], ['T_abs', L('ilman absoluuttinen lämpötila', 'absolute air temperature')]] },
    { type: 'note', text: L('ANR (atmosphère normale de référence): 1,013 bar, 20 °C. Kompressorin tuotto ilmoitetaan samoin vapaana ilmana (FAD).', 'ANR (standard reference atmosphere): 1.013 bar, 20 °C. Compressor output is likewise stated as free air delivery (FAD).') },
  ],
  related: ['sylinteri', 'putken-painehavio'],
};

export const laskurit: Section = {
  id: 'laskurit',
  title: L('Laskurit', 'Calculators'),
  entries: [cylinder, pipeLoss, pump, accumulator, airUse],
};
