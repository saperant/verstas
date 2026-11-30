/** Acoustics calculators: room modes, reverberation, SPL, cable loss. */
import { L } from '../../kit/text';
import { CalcEntry, CalcError, Section } from '../../kit/types';

const modes: CalcEntry = {
  kind: 'calc',
  id: 'huonemoodit',
  title: L('Huoneen moodit', 'Room modes'),
  summary: L('Huoneen ominaisvärähtelyjen (moodien) taajuudet huoneen mitoilla', 'Frequencies of the room modes (eigenfrequencies) from the room dimensions'),
  keywords: ['moodit', 'huonemoodit', 'resonanssi', 'seisova aalto', 'taajuus', 'huone', 'room modes', 'eigenfrequencies', 'standing wave', 'resonance', 'basso', 'bass'],
  sources: [L('Akustiikan oppikirjat (esim. Everest & Pohlmann: Master Handbook of Acoustics)', 'Acoustics textbooks (e.g. Everest & Pohlmann: Master Handbook of Acoustics)')],
  inputs: [
    { id: 'Lx', label: L('Pituus Lx', 'Length Lx'), type: 'number', unit: 'm', default: 5, min: 0.1, required: true },
    { id: 'Ly', label: L('Leveys Ly', 'Width Ly'), type: 'number', unit: 'm', default: 4, min: 0.1, required: true },
    { id: 'Lz', label: L('Korkeus Lz', 'Height Lz'), type: 'number', unit: 'm', default: 2.5, min: 0.1, required: true },
    { id: 'c', label: L('Äänen nopeus ilmassa c', 'Speed of sound in air c'), type: 'number', unit: 'm/s', default: 343, min: 300, max: 400 },
    { id: 'fmax', label: L('Korkein tarkasteltava taajuus', 'Highest frequency considered'), type: 'number', unit: 'Hz', default: 200, min: 1 },
    { id: 'n', label: L('Moodien määrä', 'Number of modes'), type: 'number', default: 12, min: 1, max: 60, integer: true },
  ],
  compute(v) {
    const list: { f: number; n: [number, number, number]; kind: string }[] = [];
    for (let nx = 0; nx <= Math.ceil((2 * v.fmax * v.Lx) / v.c); nx++)
      for (let ny = 0; ny <= Math.ceil((2 * v.fmax * v.Ly) / v.c); ny++)
        for (let nz = 0; nz <= Math.ceil((2 * v.fmax * v.Lz) / v.c); nz++) {
          if (nx === 0 && ny === 0 && nz === 0) continue;
          const f = (v.c / 2) * Math.sqrt((nx / v.Lx) ** 2 + (ny / v.Ly) ** 2 + (nz / v.Lz) ** 2);
          if (f > v.fmax) continue;
          const nonzero = [nx, ny, nz].filter((x) => x > 0).length;
          list.push({ f, n: [nx, ny, nz], kind: nonzero === 1 ? 'aksiaalinen' : nonzero === 2 ? 'tangentiaalinen' : 'viisto' });
        }
    list.sort((a, b) => a.f - b.f);
    const shown = list.slice(0, v.n);
    const kindEn = (k: string) => (k === 'aksiaalinen' ? 'axial' : k === 'tangentiaalinen' ? 'tangential' : 'oblique');
    return {
      outputs: [{ label: L('Matalin mooditaajuus', 'Lowest mode frequency'), value: list[0]?.f ?? 0, unit: 'Hz', digits: 1, primary: true }],
      blocks: [
        {
          type: 'table',
          caption: L('Moodit taajuusjärjestyksessä', 'Modes in frequency order'),
          head: [L('Moodi (nx, ny, nz)', 'Mode (nx, ny, nz)'), L('Taajuus', 'Frequency'), L('Tyyppi', 'Type')],
          rows: shown.map((m) => [`(${m.n.join(', ')})`, { text: m.f, digits: 1 }, L(m.kind, kindEn(m.kind))]),
          numeric: [1],
        },
      ],
      notes: [L('Alle 200 Hz moodit ovat erillisiä; korkeammilla taajuuksilla mooditiheys kasvaa ja huone käyttäytyy tilastollisesti.', 'Below 200 Hz the modes are separate; at higher frequencies the mode density grows and the room behaves statistically.')],
    };
  },
  info: [{ type: 'formula', formula: 'f = (c/2) · √[(nx/Lx)² + (ny/Ly)² + (nz/Lz)²],  nx, ny, nz = 0, 1, 2, … (ei kaikki nollia)', where: [['c', L('äännen nopeus', 'speed of sound')], ['Lx, Ly, Lz', L('huoneen mitat', 'room dimensions')], ['nx, ny, nz', L('moodin järjestysluvut', 'mode order numbers')]] }],
  related: ['jalkikaiunta-aika', 'aanitaso-etaisyydella'],
};

const reverb: CalcEntry = {
  kind: 'calc',
  id: 'jalkikaiunta-aika',
  title: L('Jälkikaiunta-aika (RT60)', 'Reverberation time (RT60)'),
  summary: L('Sabinen ja Eyringin kaavat huoneen jälkikaiunta-ajalle', 'Sabine and Eyring formulas for the room reverberation time'),
  keywords: ['rt60', 'jälkikaiunta', 'sabine', 'eyring', 'akustiikka', 'absorptio', 'huone', 'reverberation', 'absorption coefficient', 'room acoustics'],
  sources: [L('ISO 3382-1 (jälkikaiunta-ajan mittaus)', 'ISO 3382-1 (measurement of reverberation time)'), L('Sabinen ja Eyringin kaavat, akustiikan oppikirjat', 'Sabine and Eyring formulas, acoustics textbooks')],
  inputs: [
    { id: 'V', label: L('Huoneen tilavuus V', 'Room volume V'), type: 'number', unit: 'm³', default: 60, min: 0.1, required: true },
    { id: 'S', label: L('Pintojen kokonaisala S', 'Total surface area S'), type: 'number', unit: 'm²', default: 70, min: 0.1, required: true },
    { id: 'alpha', label: L('Keskimääräinen absorptiokerroin α', 'Average absorption coefficient α'), type: 'number', default: 0.2, min: 0.001, max: 1 },
    {
      id: 'model',
      label: L('Malli', 'Model'),
      type: 'select',
      choices: [
        { value: 'sabine', label: L('Sabine (T = 0,161·V/A)', 'Sabine (T = 0.161·V/A)') },
        { value: 'eyring', label: L('Eyring (T = 0,161·V / (−S·ln(1−α)))', 'Eyring (T = 0.161·V / (−S·ln(1−α)))') },
      ],
    },
  ],
  compute(v) {
    const a = v.S * v.alpha;
    const t = v.model === 'eyring' ? (0.161 * v.V) / (-v.S * Math.log(1 - v.alpha)) : (0.161 * v.V) / a;
    return {
      outputs: [
        { label: L('Absorptioala A = S·α', 'Absorption area A = S·α'), value: a, unit: 'm²', digits: 1 },
        { label: L('Jälkikaiunta-aika T60', 'Reverberation time T60'), value: t, unit: 's', digits: 2, primary: true },
      ],
      notes: [L('Sabine pätee pienillä absorptioilla (α ≲ 0,2); Eyring tarkempi suuremmilla. Mittaus: ISO 3382-1.', 'Sabine applies at low absorption (α ≲ 0.2); Eyring is more accurate at higher absorption. Measurement: ISO 3382-1.')],
    };
  },
  info: [
    { type: 'formula', formula: 'T = 0,161 · V / A,  A = Σ Sᵢ·αᵢ\nEyring:  T = 0,161 · V / (−S · ln(1 − α))', where: [['V', L('tilavuus (m³)', 'volume (m³)')], ['A', L('absorptioala (m² sabine)', 'absorption area (m² sabine)')], ['S, α', L('pinta-ala ja absorptiokerroin', 'surface area and absorption coefficient')]] },
  ],
  related: ['huonemoodit', 'aanitaso-etaisyydella'],
};

const distance: CalcEntry = {
  kind: 'calc',
  id: 'aanitaso-etaisyydella',
  title: L('Äänitaso etäisyyden mukaan', 'Sound level vs distance'),
  summary: L('Pistemäisen lähteen äänitason vaimeneminen etäisyyden kasvaessa vapaassa kentässä', 'Attenuation of a point source’s sound level with distance in a free field'),
  keywords: ['äänitaso', 'dB', 'etäisyys', 'vaimeneminen', 'SPL', 'pistemäinen lähde', 'vapaa kenttä', 'sound level', 'distance', 'attenuation', 'point source', 'inverse square'],
  sources: [L('ISO 9613-2 (äänten vaimeneminen ulkona)', 'ISO 9613-2 (attenuation of sound during propagation outdoors)'), L('Akustiikan oppikirjat', 'Acoustics textbooks')],
  inputs: [
    { id: 'L1', label: L('Äänitaso L₁', 'Sound level L₁'), type: 'number', unit: 'dB', default: 90, required: true },
    { id: 'r1', label: L('Etäisyys r₁', 'Distance r₁'), type: 'number', unit: 'm', default: 1, min: 0.01, required: true },
    { id: 'r2', label: L('Etäisyys r₂', 'Distance r₂'), type: 'number', unit: 'm', default: 10, min: 0.01, required: true },
  ],
  compute(v) {
    const l2 = v.L1 - 20 * Math.log10(v.r2 / v.r1);
    return {
      outputs: [
        { label: L('Äänitaso etäisyydellä r₂', 'Sound level at r₂'), value: l2, unit: 'dB', digits: 1, primary: true },
        { label: L('Vaimeneminen', 'Attenuation'), value: 20 * Math.log10(v.r2 / v.r1), unit: 'dB', digits: 1 },
      ],
      notes: [L('Etäisyyden kaksinkertaistuessa äänitaso laskee 6 dB (pistemäinen lähde vapaassa kentässä). Heijastavissa tiloissa vaimeneminen on pienempi.', 'Doubling the distance lowers the level by 6 dB (point source in a free field). In reflective rooms the attenuation is less.')],
    };
  },
  info: [{ type: 'formula', formula: 'L₂ = L₁ − 20 · log₁₀(r₂ / r₁)', where: [['L₁, L₂', L('äänitasot (dB)', 'sound levels (dB)')], ['r₁, r₂', L('etäisyydet lähteestä', 'distances from the source')]] }],
  related: ['desibelien-summaus', 'jalkikaiunta-aika', 'kaiutinkaapeli'],
};

const sumDb: CalcEntry = {
  kind: 'calc',
  id: 'desibelien-summaus',
  title: L('Desibelien summa', 'Adding decibels'),
  summary: L('Usean äänilähteen yhteistaso dB-arvoista (energian summa)', 'Combined level of several sound sources from their dB values (energy sum)'),
  keywords: ['desibelit', 'summa', 'yhteistaso', 'dB', 'äänitaso', 'useita lähteitä', 'decibels', 'sum', 'combined level', 'sound power', 'logaritmi'],
  sources: [L('Akustiikan oppikirjat', 'Acoustics textbooks'), 'IEC 61672 (äänitasomittarit)'],
  inputs: [{ id: 'list', label: L('Äänitasot (dB, pilkulla eroteltuna)', 'Sound levels (dB, comma-separated)'), type: 'text', default: '85, 85, 80', wide: true, required: true }],
  compute(v) {
    const parts = String(v.list).split(/[;\s]+|,(?=\s)|,$/).map((p) => p.trim()).filter(Boolean);
    const levels = parts.map((p) => Number(p.replace(',', '.')));
    if (!levels.length || levels.some((x) => Number.isNaN(x))) throw new CalcError(L('Anna dB-arvot numeroina, esim. ”85, 85, 80”.', 'Enter the dB values as numbers, e.g. “85, 85, 80”.'));
    const total = 10 * Math.log10(levels.reduce((a, l) => a + Math.pow(10, l / 10), 0));
    const max = Math.max(...levels);
    return {
      outputs: [
        { label: L('Yhteistaso', 'Combined level'), value: total, unit: 'dB', digits: 1, primary: true },
        { label: L('Lähteitä', 'Number of sources'), value: levels.length, unit: 'kpl', digits: 0 },
        { label: L('Ero suurimpaan', 'Difference to the loudest'), value: total - max, unit: 'dB', digits: 2 },
      ],
      notes: [L('Kaksi yhtä suurta lähdettä: +3 dB. Kymmenen yhtä suurta: +10 dB.', 'Two equal sources: +3 dB. Ten equal sources: +10 dB.')],
    };
  },
  info: [{ type: 'formula', formula: 'L_tot = 10 · log₁₀(Σ 10^(Lᵢ/10))', where: [['Lᵢ', L('yksittäiset äänitasot (dB)', 'individual sound levels (dB)')]] }],
  related: ['aanitaso-etaisyydella', 'huonemoodit'],
};

const cable: CalcEntry = {
  kind: 'calc',
  id: 'kaiutinkaapeli',
  title: L('Kaiutinkaapelin häviö', 'Speaker cable loss'),
  summary: L('Kaiutinkaapelin resistanssi ja tehohäviö kaiuttimelle (meno-paluu)', 'Speaker cable resistance and power loss to the speaker (out and back)'),
  keywords: ['kaiutinkaapeli', 'kaapeli', 'resistanssi', 'häviö', 'dB', 'kaiutin', 'vahvistin', 'mm²', 'speaker cable', 'loss', 'copper', 'impedanssi'],
  sources: [L('Kuparin ominaisresistanssi 1,72·10⁻⁸ Ω·m (IEC 60228)', 'Copper resistivity 1.72·10⁻⁸ Ω·m (IEC 60228)'), L('IEC 60268-5 (äänentoistolaitteet)', 'IEC 60268-5 (sound system equipment)')],
  inputs: [
    { id: 'L', label: L('Kaapelin pituus (yksisuuntainen)', 'Cable length (one way)'), type: 'number', unit: 'm', default: 10, min: 0, required: true },
    { id: 'A', label: L('Poikkipinta-ala', 'Cross-section'), type: 'number', unit: 'mm²', default: 2.5, min: 0.01, required: true },
    { id: 'R', label: L('Kaiuttimen impedanssi', 'Speaker impedance'), type: 'number', unit: 'Ω', default: 8, min: 0.1, required: true },
  ],
  compute(v) {
    const rho = 1.72e-8; // Ω·m
    const rLoop = (2 * v.L * rho) / (v.A * 1e-6);
    const lossFrac = rLoop / (v.R + rLoop);
    const lossDb = 10 * Math.log10((v.R + rLoop) / v.R);
    return {
      outputs: [
        { label: L('Kaapelin resistanssi (meno+paluu)', 'Cable resistance (out+back)'), value: rLoop, unit: 'Ω', digits: 3, primary: true },
        { label: L('Tehohäviö kaiuttimelle', 'Power lost in the cable'), value: lossFrac * 100, unit: '%', digits: 2, primary: true },
        { label: L('Häviö', 'Loss'), value: lossDb, unit: 'dB', digits: 2 },
      ],
      notes: [L('Nyrkkisääntö: kaapelin resistanssi alle 5 % kaiuttimen impedanssista (alle 0,4 Ω 8 Ω kaiuttimella). Kuparin ominaisresistanssi 1,72·10⁻⁸ Ω·m.', 'Rule of thumb: keep cable resistance below 5 % of the speaker impedance (below 0.4 Ω for an 8 Ω speaker). Copper resistivity 1.72·10⁻⁸ Ω·m.')],
    };
  },
  info: [{ type: 'formula', formula: 'R_kaapeli = 2 · L · ρ / A\nhäviö = R_kaapeli / (R_kaiutin + R_kaapeli)\nhäviö(dB) = 10 · log₁₀((R_kaiutin + R_kaapeli) / R_kaiutin)', where: [['ρ', L('kuparin ominaisresistanssi 1,72·10⁻⁸ Ω·m', 'copper resistivity 1.72·10⁻⁸ Ω·m')], ['L', L('pituus yksisuuntainen', 'one-way length')], ['A', L('poikkipinta-ala', 'cross-section')]] }],
  related: ['desibelien-summaus', 'aanitaso-etaisyydella'],
};

export const aani: Section = {
  id: 'aani',
  title: L('Ääni ja huoneet', 'Sound and rooms'),
  entries: [modes, reverb, distance, sumDb, cable],
};
