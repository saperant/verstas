/** Electricity and magnetism at physics level (detailed electrical engineering is in its own domain). */
import { CalcError } from '../../kit/types';
import type { CalcEntry, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import { EPS0, MU0, rad } from './util';

const TEXTBOOK = L('H. D. Young, R. A. Freedman: University Physics, 15. painos, Pearson 2019', 'H. D. Young, R. A. Freedman: University Physics, 15th edition, Pearson 2019');
const CODATA = L('CODATA 2018 (ε₀, μ₀)', 'CODATA 2018 (ε₀, μ₀)');
const K_E = 1 / (4 * Math.PI * EPS0);

const coulomb: CalcEntry = {
  kind: 'calc',
  id: 'coulombin-laki',
  title: L('Coulombin laki ja sähkökenttä', 'Coulomb’s law and electric field'),
  summary: L('Kahden pistevarauksen välinen voima, kentänvoimakkuus ja potentiaali', 'Force between two point charges, field strength and potential'),
  keywords: ['Coulomb', 'sähkövaraus', 'electric charge', 'sähkökenttä', 'electric field', 'kentänvoimakkuus', 'field strength', 'potentiaali', 'potential', 'sähköstatiikka', 'electrostatics', 'pistevaraus', 'point charge'],
  inputs: [
    { id: 'q1', label: L('Varaus q₁', 'Charge q₁'), type: 'number', unit: 'C', default: 1e-6, si: true, help: L('Esim. 1u = 1 µC, −2n = −2 nC', 'E.g. 1u = 1 µC, −2n = −2 nC') },
    { id: 'q2', label: L('Varaus q₂', 'Charge q₂'), type: 'number', unit: 'C', default: 1e-6, si: true },
    { id: 'r', label: L('Etäisyys r', 'Distance r'), type: 'number', unit: 'm', default: 0.1, min: 0, si: true },
    { id: 'er', label: L('Suhteellinen permittiivisyys ε_r', 'Relative permittivity ε_r'), type: 'number', default: 1, min: 1 },
  ],
  compute(v) {
    if (v.r === 0) throw new CalcError(L('Etäisyys ei voi olla nolla.', 'The distance cannot be zero.'));
    const k = K_E / v.er;
    const F = (k * v.q1 * v.q2) / v.r ** 2;
    return {
      outputs: [
        { label: L('Voima F', 'Force F'), value: Math.abs(F), unit: 'N', si: true, primary: true, note: F > 0 ? L('hylkivä', 'repulsive') : F < 0 ? L('puoleensavetävä', 'attractive') : undefined },
        { label: L('q₁:n kentänvoimakkuus etäisyydellä r', 'Field of q₁ at distance r'), value: (k * Math.abs(v.q1)) / v.r ** 2, unit: 'V/m', si: true },
        { label: L('q₁:n potentiaali etäisyydellä r', 'Potential of q₁ at distance r'), value: (k * v.q1) / v.r, unit: 'V', si: true },
        { label: L('Potentiaalienergia', 'Potential energy'), value: (k * v.q1 * v.q2) / v.r, unit: 'J', si: true },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'F = k · q₁·q₂ / r²,  k = 1 / (4π·ε₀·ε_r)', where: [['k', L('Coulombin vakio tyhjiössä 8,987 551 79 × 10⁹ N·m²/C²', 'Coulomb constant in vacuum 8.987 551 79 × 10⁹ N·m²/C²')], ['ε₀', L('tyhjiön permittiivisyys 8,854 187 81 × 10⁻¹² F/m', 'vacuum permittivity 8.854 187 81 × 10⁻¹² F/m')], ['ε_r', L('väliaineen suhteellinen permittiivisyys', 'relative permittivity of the medium')]] },
    { type: 'formula', formula: 'E = F / q = k · Q / r²    V = k · Q / r', caption: L('Pistevarauksen kenttä ja potentiaali', 'Field and potential of a point charge') },
    { type: 'formula', formula: 'E = U / d', caption: L('Homogeeninen kenttä levyjen välissä', 'Uniform field between plates') },
    { type: 'formula', formula: 'Φ_E = ∮ E·dA = Q / ε₀', caption: L('Gaussin laki', 'Gauss’s law') },
    { type: 'formula', formula: 'W = q · U', caption: L('Sähkökentän tekemä työ varaukselle (1 eV = e · 1 V)', 'Work done on a charge by the field (1 eV = e · 1 V)') },
  ],
  sources: [TEXTBOOK, CODATA],
  related: ['kondensaattori', 'magneettikentta', 'luonnonvakiot'],
};

const DIELECTRICS: [string, ReturnType<typeof L>, number][] = [
  ['vacuum', L('tyhjiö (1)', 'vacuum (1)'), 1],
  ['air', L('ilma (1,0006)', 'air (1.0006)'), 1.0006],
  ['ptfe', L('PTFE (2,1)', 'PTFE (2.1)'), 2.1],
  ['pp', L('polypropeeni (2,2)', 'polypropylene (2.2)'), 2.2],
  ['pe', L('polyeteeni (2,25)', 'polyethylene (2.25)'), 2.25],
  ['water', L('vesi, 20 °C (80)', 'water, 20 °C (80)'), 80.1],
];

const capacitor: CalcEntry = {
  kind: 'calc',
  id: 'kondensaattori',
  title: L('Levykondensaattori', 'Parallel-plate capacitor'),
  summary: L('Kapasitanssi, varaus, energia ja kentänvoimakkuus', 'Capacitance, charge, energy and field strength'),
  keywords: ['kondensaattori', 'capacitor', 'kapasitanssi', 'capacitance', 'levykondensaattori', 'parallel plate', 'permittiivisyys', 'permittivity', 'dielektrinen', 'dielectric', 'eriste', 'energia', 'energy', 'läpilyönti', 'breakdown'],
  inputs: [
    { id: 'A', label: L('Levyjen pinta-ala A', 'Plate area A'), type: 'number', unit: 'cm²', default: 100, min: 0 },
    { id: 'd', label: L('Levyjen väli d', 'Plate gap d'), type: 'number', unit: 'mm', default: 1, min: 0 },
    { id: 'diel', label: L('Eriste', 'Dielectric'), type: 'select', choices: [...DIELECTRICS.map(([value, label]) => ({ value, label })), { value: 'custom', label: L('muu ε_r', 'other ε_r') }] },
    { id: 'er', label: L('Suhteellinen permittiivisyys ε_r', 'Relative permittivity ε_r'), type: 'number', default: 4, min: 1, visible: (v) => v.diel === 'custom' },
    { id: 'U', label: L('Jännite U', 'Voltage U'), type: 'number', unit: 'V', default: 100, min: 0, si: true },
  ],
  compute(v) {
    if (v.d === 0) throw new CalcError(L('Levyjen väli ei voi olla nolla.', 'The gap cannot be zero.'));
    const er = v.diel === 'custom' ? v.er : (DIELECTRICS.find((x) => x[0] === v.diel) ?? DIELECTRICS[0])[2];
    const C = (EPS0 * er * v.A * 1e-4) / (v.d / 1000);
    const E = v.U / (v.d / 1000);
    return {
      outputs: [
        { label: L('Kapasitanssi C', 'Capacitance C'), value: C, unit: 'F', si: true, primary: true },
        { label: L('Varaus Q', 'Charge Q'), value: C * v.U, unit: 'C', si: true },
        { label: L('Energia W', 'Energy W'), value: 0.5 * C * v.U ** 2, unit: 'J', si: true },
        { label: L('Kentänvoimakkuus E', 'Field strength E'), value: E / 1e6, unit: 'kV/mm', digits: 4 },
      ],
      warnings: er < 1.01 && E > 3e6 ? [L('Kentänvoimakkuus ylittää ilman läpilyöntilujuuden (noin 3 kV/mm normaalioloissa).', 'The field exceeds the dielectric strength of air (about 3 kV/mm at normal conditions).')] : [],
      notes: [L('Reunavaikutukset jätetty huomiotta (levyjen väli pieni levyjen kokoon nähden).', 'Edge effects neglected (gap small compared with the plates).')],
    };
  },
  info: [
    { type: 'formula', formula: 'C = ε₀ · ε_r · A / d', where: [['A', L('levyjen pinta-ala', 'plate area')], ['d', L('levyjen etäisyys', 'plate separation')]] },
    { type: 'formula', formula: 'Q = C · U    W = ½ · C · U² = Q² / (2C)' },
    { type: 'formula', formula: 'C = C₁ + C₂ (rinnan)    1/C = 1/C₁ + 1/C₂ (sarjassa)', caption: L('Kondensaattorien kytkennät', 'Capacitors in parallel and in series') },
    { type: 'formula', formula: 'τ = R · C    u(t) = U · (1 − e^(−t/τ))', caption: L('RC-piirin varautuminen', 'Charging of an RC circuit') },
    {
      type: 'table',
      caption: L('Suhteellisia permittiivisyyksiä', 'Relative permittivities'),
      head: [L('Aine', 'Material'), 'ε_r'],
      rows: [
        [L('tyhjiö', 'vacuum'), 1],
        [L('ilma (normaalipaine)', 'air (standard pressure)'), 1.0006],
        ['PTFE', 2.1],
        [L('polyeteeni', 'polyethylene'), 2.25],
        [L('paperi', 'paper'), '≈ 2…4'],
        [L('lasi', 'glass'), '≈ 4…10'],
        [L('vesi, 20 °C', 'water, 20 °C'), 80.1],
      ],
      note: L('Arvot riippuvat taajuudesta, lämpötilasta ja laadusta.', 'Values depend on frequency, temperature and grade.'),
    },
  ],
  sources: [TEXTBOOK, CODATA],
  related: ['coulombin-laki', 'induktio'],
};

const magnetic: CalcEntry = {
  kind: 'calc',
  id: 'magneettikentta',
  title: L('Magneettikenttä ja magneettinen voima', 'Magnetic field and magnetic force'),
  summary: L('Suoran johtimen, virtasilmukan ja käämin kenttä, voima virtajohtimeen ja varattuun hiukkaseen', 'Field of a straight wire, a loop and a solenoid; force on a current and on a charged particle'),
  keywords: ['magneettikenttä', 'magnetic field', 'magneettivuon tiheys', 'flux density', 'tesla', 'käämi', 'solenoid', 'kela', 'coil', 'Biot-Savart', 'Ampère', 'Lorentz', 'Lorentzin voima', 'Lorentz force', 'syklotroni', 'cyclotron', 'johdin', 'wire'],
  inputs: [
    {
      id: 'mode',
      label: L('Tapaus', 'Case'),
      type: 'select',
      wide: true,
      choices: [
        { value: 'wire', label: L('pitkä suora johdin', 'long straight wire') },
        { value: 'loop', label: L('ympyräsilmukka (keskipiste)', 'circular loop (centre)') },
        { value: 'solenoid', label: L('pitkä käämi (sisällä)', 'long solenoid (inside)') },
        { value: 'force', label: L('voima virtajohtimeen kentässä', 'force on a current in a field') },
        { value: 'particle', label: L('varattu hiukkanen kentässä', 'charged particle in a field') },
      ],
    },
    { id: 'I', label: L('Virta I', 'Current I'), type: 'number', unit: 'A', default: 10, si: true, visible: (v) => v.mode !== 'particle' },
    { id: 'r', label: L('Etäisyys johtimesta r', 'Distance from the wire r'), type: 'number', unit: 'mm', default: 10, min: 0, visible: (v) => v.mode === 'wire' },
    { id: 'R', label: L('Silmukan säde R', 'Loop radius R'), type: 'number', unit: 'mm', default: 50, min: 0, visible: (v) => v.mode === 'loop' },
    { id: 'N', label: L('Kierrosluku N', 'Number of turns N'), type: 'number', default: 100, min: 1, integer: true, visible: (v) => v.mode === 'loop' || v.mode === 'solenoid' },
    { id: 'l', label: L('Pituus l', 'Length l'), type: 'number', unit: 'mm', default: 100, min: 0, visible: (v) => v.mode === 'solenoid' || v.mode === 'force' },
    { id: 'mur', label: L('Suhteellinen permeabiliteetti μ_r', 'Relative permeability μ_r'), type: 'number', default: 1, min: 0, visible: (v) => v.mode === 'solenoid' },
    { id: 'B', label: L('Magneettivuon tiheys B', 'Flux density B'), type: 'number', unit: 'T', default: 0.5, si: true, visible: (v) => v.mode === 'force' || v.mode === 'particle' },
    { id: 'angle', label: L('Kulma virran (nopeuden) ja kentän välillä', 'Angle between current (velocity) and field'), type: 'number', unit: '°', default: 90, min: 0, max: 180, visible: (v) => v.mode === 'force' || v.mode === 'particle' },
    {
      id: 'particle',
      label: L('Hiukkanen', 'Particle'),
      type: 'select',
      visible: (v) => v.mode === 'particle',
      choices: [
        { value: 'e', label: L('elektroni', 'electron') },
        { value: 'p', label: L('protoni', 'proton') },
      ],
    },
    { id: 'speed', label: L('Nopeus v', 'Speed v'), type: 'number', unit: 'm/s', default: 1e6, min: 0, si: true, visible: (v) => v.mode === 'particle' },
  ],
  compute(v) {
    if (v.mode === 'wire') {
      if (v.r === 0) throw new CalcError(L('Etäisyys ei voi olla nolla.', 'The distance cannot be zero.'));
      return { outputs: [{ label: 'B', value: (MU0 * v.I) / (2 * Math.PI * (v.r / 1000)), unit: 'T', si: true, primary: true }] };
    }
    if (v.mode === 'loop') {
      if (v.R === 0) throw new CalcError(L('Säde ei voi olla nolla.', 'The radius cannot be zero.'));
      return { outputs: [{ label: 'B', value: (MU0 * v.N * v.I) / (2 * (v.R / 1000)), unit: 'T', si: true, primary: true }] };
    }
    if (v.mode === 'solenoid') {
      if (v.l === 0) throw new CalcError(L('Pituus ei voi olla nolla.', 'The length cannot be zero.'));
      const H = (v.N * v.I) / (v.l / 1000);
      return {
        outputs: [
          { label: 'B', value: MU0 * v.mur * H, unit: 'T', si: true, primary: true },
          { label: L('Magneettikentän voimakkuus H', 'Field strength H'), value: H, unit: 'A/m', si: true },
        ],
        notes: [L('Pätee pitkälle käämille (pituus ≫ halkaisija). Rautasydämen μ_r riippuu kentästä (kyllästyminen).', 'Valid for a long solenoid (length ≫ diameter). For an iron core μ_r depends on the field (saturation).')],
      };
    }
    const s = Math.sin(rad(v.angle));
    if (v.mode === 'force') {
      return { outputs: [{ label: L('Voima F', 'Force F'), value: v.B * v.I * (v.l / 1000) * s, unit: 'N', si: true, primary: true }] };
    }
    const q = 1.602176634e-19;
    const m = v.particle === 'p' ? 1.67262192369e-27 : 9.1093837015e-31;
    const F = q * v.speed * v.B * s;
    const vPerp = v.speed * s;
    return {
      outputs: [
        { label: L('Lorentzin voima F', 'Lorentz force F'), value: F, unit: 'N', si: true, primary: true },
        { label: L('Ympyräradan säde r', 'Radius of the orbit r'), value: v.B > 0 && vPerp > 0 ? (m * vPerp) / (q * v.B) : Infinity, unit: 'm', si: true, primary: true },
        { label: L('Syklotronitaajuus f', 'Cyclotron frequency f'), value: (q * v.B) / (2 * Math.PI * m), unit: 'Hz', si: true },
      ],
      notes: [L('Epärelativistinen laskenta (v ≪ c).', 'Non-relativistic calculation (v ≪ c).')],
    };
  },
  info: [
    { type: 'formula', formula: 'B = μ₀·I / (2π·r)', caption: L('Pitkä suora johdin', 'Long straight wire'), where: [['μ₀', '1,256 637 06 × 10⁻⁶ N/A²']] },
    { type: 'formula', formula: 'B = μ₀·N·I / (2R)', caption: L('Ympyräsilmukan keskipiste', 'Centre of a circular loop') },
    { type: 'formula', formula: 'B = μ₀·μ_r·N·I / l', caption: L('Pitkä käämi', 'Long solenoid') },
    { type: 'formula', formula: 'F = I·l·B·sin α', caption: L('Voima virtajohtimeen', 'Force on a current-carrying conductor') },
    { type: 'formula', formula: 'F = q·v·B·sin α    r = m·v / (q·B)', caption: L('Lorentzin voima ja varatun hiukkasen ympyrärata', 'Lorentz force and the circular orbit of a charged particle') },
    { type: 'formula', formula: 'F / l = μ₀·I₁·I₂ / (2π·d)', caption: L('Kahden yhdensuuntaisen johtimen välinen voima pituutta kohti', 'Force per length between two parallel wires') },
    { type: 'note', text: L('Maan magneettikentän vuontiheys on Suomessa noin 50–53 µT (pääosin pystysuora komponentti). Kestomagneetin pinnalla B on tyypillisesti 0,1–1 T.', 'The Earth’s magnetic flux density in Finland is about 50–53 µT (mainly the vertical component). At the surface of a permanent magnet B is typically 0.1–1 T.') },
  ],
  sources: [TEXTBOOK, CODATA, L('IGRF-13 (International Geomagnetic Reference Field)', 'IGRF-13 (International Geomagnetic Reference Field)')],
  related: ['induktio', 'coulombin-laki'],
};

const induction: RefEntry = {
  kind: 'ref',
  id: 'induktio',
  title: L('Sähkömagneettinen induktio ja vaihtovirta', 'Electromagnetic induction and AC'),
  summary: L('Faradayn ja Lenzin laki, induktanssi, muuntaja, reaktanssit ja resonanssi', 'Faraday’s and Lenz’s laws, inductance, transformer, reactances and resonance'),
  keywords: ['induktio', 'induction', 'Faraday', 'Lenz', 'magneettivuo', 'magnetic flux', 'induktanssi', 'inductance', 'itseinduktio', 'self-inductance', 'muuntaja', 'transformer', 'reaktanssi', 'reactance', 'resonanssi', 'resonance', 'vaihtovirta', 'alternating current', 'AC', 'tehollisarvo', 'rms', 'generaattori', 'generator', 'Maxwell'],
  blocks: [
    { type: 'formula', formula: 'Φ = B · A · cos α', caption: L('Magneettivuo', 'Magnetic flux'), where: [['α', L('kentän ja pinnan normaalin välinen kulma', 'angle between the field and the surface normal')]] },
    { type: 'formula', formula: 'e = −N · dΦ/dt', caption: L('Faradayn induktiolaki; miinusmerkki = Lenzin laki (indusoitunut virta vastustaa muutosta)', 'Faraday’s law; the minus sign is Lenz’s law (the induced current opposes the change)') },
    { type: 'formula', formula: 'e = B · l · v', caption: L('Liikkuvaan johtimeen indusoituva jännite', 'EMF induced in a moving conductor') },
    { type: 'formula', formula: 'ê = N · B · A · ω', caption: L('Pyörivän käämin (generaattori) jännitteen huippuarvo', 'Peak EMF of a rotating coil (generator)') },
    { type: 'formula', formula: 'L = μ₀·μ_r·N²·A / l    e = −L · di/dt    W = ½·L·I²', caption: L('Pitkän käämin induktanssi, itseinduktio ja magneettikentän energia', 'Inductance of a long solenoid, self-induction and magnetic energy') },
    { type: 'formula', formula: 'U₁ / U₂ = N₁ / N₂ = I₂ / I₁', caption: L('Ideaalimuuntaja', 'Ideal transformer') },
    { type: 'formula', formula: 'U = Û / √2    I = Î / √2', caption: L('Sinimuotoisen vaihtosuureen tehollisarvo', 'RMS value of a sinusoidal quantity') },
    { type: 'formula', formula: 'X_L = ω·L = 2π·f·L    X_C = 1 / (ω·C)', caption: L('Reaktanssit', 'Reactances') },
    { type: 'formula', formula: 'Z = √(R² + (X_L − X_C)²)    f₀ = 1 / (2π·√(L·C))', caption: L('Sarja-RLC-piirin impedanssi ja resonanssitaajuus', 'Impedance and resonance frequency of a series RLC circuit') },
    { type: 'formula', formula: 'τ = L / R', caption: L('RL-piirin aikavakio', 'Time constant of an RL circuit') },
    { type: 'formula', formula: 'c = 1 / √(ε₀·μ₀)', caption: L('Sähkömagneettisen aallon nopeus tyhjiössä (Maxwellin yhtälöistä)', 'Speed of electromagnetic waves in vacuum (from Maxwell’s equations)') },
    { type: 'note', text: L('Sähköasennusten mitoitus (johtimet, suojaus, jännitteenalenema) esitetään sähkötekniikan osiossa ja SFS 6000 -standardissa.', 'The design of electrical installations (conductors, protection, voltage drop) is covered in the electrical section and in SFS 6000.') },
  ],
  sources: [TEXTBOOK],
  related: ['magneettikentta', 'kondensaattori', 'resistiivisyys'],
};

const resistivity: RefEntry = {
  kind: 'ref',
  id: 'resistiivisyys',
  title: L('Resistiivisyys', 'Resistivity'),
  summary: L('Johteiden ja eristeiden resistiivisyyksiä sekä resistanssin lämpötilakertoimia', 'Resistivities of conductors and insulators and temperature coefficients of resistance'),
  keywords: ['resistiivisyys', 'resistivity', 'ominaisvastus', 'specific resistance', 'johtavuus', 'conductivity', 'resistanssi', 'resistance', 'lämpötilakerroin', 'temperature coefficient', 'kupari', 'copper', 'alumiini', 'aluminium', 'IACS', 'Pt100', 'konstantaani', 'constantan', 'Ohmin laki', 'Ohm’s law'],
  blocks: [
    { type: 'formula', formula: 'R = ρ · l / A', where: [['ρ', L('resistiivisyys', 'resistivity')], ['l', L('johtimen pituus', 'conductor length')], ['A', L('poikkipinta-ala', 'cross-sectional area')]] },
    { type: 'formula', formula: 'R(T) = R₂₀ · (1 + α·(T − 20 °C))', caption: L('Resistanssin lämpötilariippuvuus (lineaarinen likiarvo)', 'Temperature dependence of resistance (linear approximation)') },
    { type: 'formula', formula: 'U = R · I    P = U · I = R · I²', caption: L('Ohmin laki ja teho', 'Ohm’s law and power') },
    {
      type: 'table',
      caption: L('Resistiivisyyksiä 20 °C:ssa', 'Resistivities at 20 °C'),
      head: [L('Aine', 'Material'), 'ρ, Ω·m', 'ρ, Ω·mm²/m', 'α, 1/K'],
      rows: [
        [L('hopea', 'silver'), '1,59 × 10⁻⁸', 0.0159, 0.0038],
        [L('kupari, puhdas', 'copper, pure'), '1,68 × 10⁻⁸', 0.0168, '–'],
        [L('kupari, hehkutettu standardi (IEC 60028, 100 % IACS)', 'copper, annealed standard (IEC 60028, 100 % IACS)'), '1,7241 × 10⁻⁸', 0.017241, 0.00393],
        [L('kulta', 'gold'), '2,44 × 10⁻⁸', 0.0244, '–'],
        [L('alumiini, puhdas', 'aluminium, pure'), '2,65 × 10⁻⁸', 0.0265, '–'],
        [L('alumiini, kovaksi vedetty johdinlanka (IEC 60889)', 'aluminium, hard-drawn conductor wire (IEC 60889)'), '2,8264 × 10⁻⁸', 0.028264, 0.00403],
        [L('volframi', 'tungsten'), '5,6 × 10⁻⁸', 0.056, '–'],
        [L('platina (Pt100: IEC 60751, 0…100 °C)', 'platinum (Pt100: IEC 60751, 0…100 °C)'), '1,06 × 10⁻⁷', 0.106, 0.00385],
        [L('lyijy', 'lead'), '2,2 × 10⁻⁷', 0.22, '–'],
        [L('konstantaani (CuNi)', 'constantan (CuNi)'), '≈ 4,9 × 10⁻⁷', 0.49, '≈ 0'],
        [L('kromi-nikkeli (lämmitysvastus)', 'nickel-chromium (heating wire)'), '≈ 1,1 × 10⁻⁶', 1.1, '–'],
        [L('pii, puhdas (300 K)', 'silicon, intrinsic (300 K)'), '≈ 2,3 × 10³', '–', '–'],
        [L('ultrapuhdas vesi (25 °C)', 'ultrapure water (25 °C)'), '1,8 × 10⁵', '–', '–'],
        [L('lasi', 'glass'), '10¹⁰ … 10¹⁴', '–', '–'],
      ],
      note: L('Metallien arvot riippuvat puhtaudesta ja käsittelystä; seosten arvot ovat tyypillisiä. Platinan α on IEC 60751:n keskimääräinen kerroin välillä 0–100 °C.', 'Values for metals depend on purity and treatment; alloy values are typical. The α for platinum is the IEC 60751 mean coefficient between 0 and 100 °C.'),
    },
  ],
  sources: [L('IEC 60028: International standard of resistance for copper', 'IEC 60028: International standard of resistance for copper'), L('IEC 60889: Hard-drawn aluminium wire for overhead line conductors', 'IEC 60889: Hard-drawn aluminium wire for overhead line conductors'), L('IEC 60751: Industrial platinum resistance thermometers', 'IEC 60751: Industrial platinum resistance thermometers'), L('CRC Handbook of Chemistry and Physics', 'CRC Handbook of Chemistry and Physics')],
  related: ['induktio', 'coulombin-laki'],
};

export const sahkomagnetismi: Section = {
  id: 'sahko-ja-magnetismi',
  title: L('Sähkö ja magnetismi', 'Electricity and magnetism'),
  entries: [coulomb, capacitor, magnetic, induction, resistivity],
};
