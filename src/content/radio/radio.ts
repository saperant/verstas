/** Ham-radio calculators: antenna length, link budget, Fresnel zone, coax loss. */
import { L } from '../../kit/text';
import { CalcEntry, RefEntry, Section } from '../../kit/types';

const C = 299792458;

const antenna: CalcEntry = {
  kind: 'calc',
  id: 'antennin-pituus',
  title: L('Antennin pituus taajuudella', 'Antenna length at a frequency'),
  summary: L('Aallonpituus ja antennin kokonaispituus λ/4, λ/2, 5/8λ tai λ, nopeuskertoimella', 'Wavelength and total antenna length λ/4, λ/2, 5/8λ or λ, with velocity factor'),
  keywords: ['antenni', 'aallonpituus', 'dipoli', 'λ/2', 'λ/4', 'ground plane', 'nopeuskerroin', 'velocity factor', 'antenna', 'wavelength', 'dipole', 'ham', 'amatööri', 'MHz'],
  sources: [L('ARRL Antenna Book (antennien mitoituskaavat)', 'ARRL Antenna Book (antenna design formulas)'), L('ITU-R P.533 (HF-aaltojen eteneminen)', 'ITU-R P.533 (HF propagation)')],
  inputs: [
    { id: 'f', label: L('Taajuus f', 'Frequency f'), type: 'number', unit: 'MHz', default: 14.1, min: 0.001, required: true },
    {
      id: 'type',
      label: L('Antennityyppi', 'Antenna type'),
      type: 'select',
      choices: [
        { value: '0.25', label: L('λ/4 (neljännesaallon monopoli / maadoitusplan)', 'λ/4 (quarter-wave monopole / ground plane)') },
        { value: '0.5', label: L('λ/2 (puoliaaltodipoli)', 'λ/2 (half-wave dipole)') },
        { value: '0.625', label: L('5/8 λ (5/8-aallon monopoli)', '5/8 λ (5/8-wave monopole)') },
        { value: '1', label: L('λ (kokoaaltodipoli / silmukka)', 'λ (full-wave dipole / loop)') },
      ],
    },
    { id: 'vf', label: L('Nopeuskerroin vf', 'Velocity factor vf'), type: 'number', default: 0.95, min: 0.5, max: 1, help: L('Paljas lanka ilmassa ≈ 0,95; eristetty lanka ≈ 0,90–0,95; koaksiaalikaapeli katkaistu antenniksi: katso kaapelin vf', 'Bare wire in air ≈ 0.95; insulated wire ≈ 0.90–0.95; coax used as antenna: see the cable’s vf') },
  ],
  compute(v) {
    const lambda = C / (v.f * 1e6);
    const len = Number(v.type) * lambda * v.vf;
    return {
      outputs: [
        { label: L('Aallonpituus λ', 'Wavelength λ'), value: lambda, unit: 'm', digits: 2, primary: true },
        { label: L('Antennin kokonaispituus', 'Total antenna length'), value: len, unit: 'm', digits: 2, primary: true },
        { label: L('Puolikkaan pituus (dipolin toinen puoli)', 'Length of one leg (dipole)'), value: len / 2, unit: 'm', digits: 2 },
      ],
    };
  },
  info: [{ type: 'formula', formula: 'λ = c / f\nL = k · λ · vf,  k = ¼, ½, ⅝ tai 1', where: [['c', L('valon nopeus 299 792 458 m/s', 'speed of light 299 792 458 m/s')], ['vf', L('nopeuskerroin (vapaa lanka ilmassa ≈ 0,95)', 'velocity factor (bare wire in air ≈ 0.95)')]] }],
  related: ['linkkibudjetti', 'fresnel-alue', 'kaapelihavio', 'elektroniikka/aallonpituus'],
};

const link: CalcEntry = {
  kind: 'calc',
  id: 'linkkibudjetti',
  title: L('Linkkibudjetti', 'Link budget'),
  summary: L('Vastaanotettu teho ja marginaali: vapaa tila, antennivahvistukset ja kaapelihäviöt', 'Received power and margin: free space, antenna gains and cable losses'),
  keywords: ['linkkibudjetti', 'FSPL', 'vapaan tilan vaimeneminen', 'EIRP', 'vastaanotettu teho', 'dBm', 'dBi', 'marginaali', 'link budget', 'free space loss', 'received power', 'margin', 'sensitivity'],
  sources: [L('ITU-R P.525 (vapaan tilan etenemisvaimeneminen)', 'ITU-R P.525 (free-space propagation loss)'), L('Radioamatöörikirjallisuus (linkkibudjetin kaavat)', 'Amateur radio literature (link budget formulas)')],
  inputs: [
    { id: 'ptx', label: L('Lähetysteho P_tx', 'Transmit power P_tx'), type: 'number', unit: 'dBm', default: 10, required: true, help: L('esim. 10 W = 40 dBm, 100 W = 50 dBm', 'e.g. 10 W = 40 dBm, 100 W = 50 dBm') },
    { id: 'f', label: L('Taajuus f', 'Frequency f'), type: 'number', unit: 'MHz', default: 145, min: 0.001, required: true },
    { id: 'd', label: L('Etäisyys d', 'Distance d'), type: 'number', unit: 'km', default: 50, min: 0.001, required: true },
    { id: 'gtx', label: L('Lähetysantennin vahvistus G_tx', 'TX antenna gain G_tx'), type: 'number', unit: 'dBi', default: 6 },
    { id: 'grx', label: L('Vastaanottoantennin vahvistus G_rx', 'RX antenna gain G_rx'), type: 'number', unit: 'dBi', default: 6 },
    { id: 'ltx', label: L('Lähetyspuolen kaapelihäviö L_tx', 'TX side cable loss L_tx'), type: 'number', unit: 'dB', default: 1, min: 0 },
    { id: 'lrx', label: L('Vastaanottopuolen kaapelihäviö L_rx', 'RX side cable loss L_rx'), type: 'number', unit: 'dB', default: 1, min: 0 },
    { id: 'sens', label: L('Vastaanottimen herkkyys', 'Receiver sensitivity'), type: 'number', unit: 'dBm', default: -120 },
  ],
  compute(v) {
    const fspl = 32.44 + 20 * Math.log10(v.d) + 20 * Math.log10(v.f);
    const prx = v.ptx + v.gtx - v.ltx - fspl + v.grx - v.lrx;
    return {
      outputs: [
        { label: L('Vapaan tilan vaimeneminen FSPL', 'Free-space path loss FSPL'), value: fspl, unit: 'dB', digits: 1, primary: true },
        { label: L('Vastaanotettu teho P_rx', 'Received power P_rx'), value: prx, unit: 'dBm', digits: 1, primary: true },
        { label: L('Vastaanotettu teho', 'Received power'), value: Math.pow(10, prx / 10) * 1e-3, unit: 'W', digits: 3 },
        { label: L('Marginaali herkkyyteen', 'Margin to sensitivity'), value: prx - v.sens, unit: 'dB', digits: 1, primary: true },
      ],
      warnings: prx < v.sens ? [L('Vastaanotettu teho on alle herkkyyden – yhteys ei todennäköisesti toimi.', 'Received power is below sensitivity – the link probably will not work.')] : [],
    };
  },
  info: [
    { type: 'formula', formula: 'FSPL(dB) = 32,44 + 20·log₁₀(d_km) + 20·log₁₀(f_MHz)\nP_rx = P_tx + G_tx − L_tx − FSPL + G_rx − L_rx', where: [['FSPL', L('vapaan tilan vaimeneminen (dB)', 'free-space path loss (dB)')], ['P_rx', L('vastaanotettu teho (dBm)', 'received power (dBm)')], ['G', L('antennivahvistus (dBi)', 'antenna gain (dBi)')], ['L', L('kaapelihäviö (dB)', 'cable loss (dB)')]] },
  ],
  related: ['antennin-pituus', 'fresnel-alue', 'kaapelihavio', 'elektroniikka/desibelit'],
};

const fresnel: CalcEntry = {
  kind: 'calc',
  id: 'fresnel-alue',
  title: L('Fresnel-alueen säde', 'Fresnel zone radius'),
  summary: L('Ensimmäisen Fresnel-alueen säde näköyhteydellä (esteettömyys 60 %)', 'First Fresnel zone radius on a line-of-sight path (60 % clearance)'),
  keywords: ['fresnel', 'fresnel-alue', 'näköyhteys', 'este', '60 %', 'säde', 'Fresnel zone', 'line of sight', 'clearance', 'microwave', 'wifi'],
  sources: [L('ITU-R P.530 (eteneminen näköyhteydellä)', 'ITU-R P.530 (line-of-sight propagation)')],
  inputs: [
    { id: 'f', label: L('Taajuus f', 'Frequency f'), type: 'number', unit: 'MHz', default: 2400, min: 1, required: true },
    { id: 'd1', label: L('Etäisyys lähteestä esteeseen d₁', 'Distance from transmitter to obstacle d₁'), type: 'number', unit: 'km', default: 2, min: 0.001, required: true },
    { id: 'd2', label: L('Etäisyys esteestä vastaanottimeen d₂', 'Distance from obstacle to receiver d₂'), type: 'number', unit: 'km', default: 3, min: 0.001, required: true },
  ],
  compute(v) {
    const lambda = C / (v.f * 1e6);
    const r1 = Math.sqrt((lambda * v.d1 * 1000 * v.d2 * 1000) / ((v.d1 + v.d2) * 1000));
    return {
      outputs: [
        { label: L('Ensimmäisen Fresnel-alueen säde r₁', 'First Fresnel zone radius r₁'), value: r1, unit: 'm', digits: 2, primary: true },
        { label: L('60 %:n esteettömyys', '60 % clearance'), value: 0.6 * r1, unit: 'm', digits: 2 },
      ],
      notes: [L('Käytännössä riittää, että 60 % ensimmäisestä Fresnel-alueesta on vapaa – silloin häviö on alle 1 dB.', 'In practice it is enough that 60 % of the first Fresnel zone is clear – then the loss is under 1 dB.')],
    };
  },
  info: [{ type: 'formula', formula: 'r₁ = √[λ · d₁ · d₂ / (d₁ + d₂)]', where: [['λ', L('aallonpituus', 'wavelength')], ['d₁, d₂', L('etäisyydet esteeseen (sama yksikkö)', 'distances to the obstacle (same unit)')]] }],
  related: ['linkkibudjetti', 'antennin-pituus'],
};

const coaxLoss: CalcEntry = {
  kind: 'calc',
  id: 'kaapelihavio',
  title: L('Koaksiaalikaapelin häviö', 'Coaxial cable loss'),
  summary: L('Kaapelihäviö dB/100 m -arvosta ja pituudesta, SWR:n vaikutus mukana', 'Cable loss from the dB/100 m figure and length, including the effect of SWR'),
  keywords: ['koaksiaali', 'kaapelihäviö', 'SWR', 'dB/100m', 'RG-58', 'RG-213', 'vaimennus', 'coax', 'cable loss', 'attenuation', 'standing wave ratio'],
  sources: [L('Koaksiaalikaapelien valmistajien esitteet (vaimennus dB/100 m taajuuden funktiona, esim. Belden, Messi & Paoloni)', 'Coaxial cable manufacturers’ datasheets (attenuation dB/100 m vs frequency, e.g. Belden, Messi & Paoloni)'), 'IEC 61196-1 (radiotaajuuskaapelit)'],
  inputs: [
    { id: 'db100', label: L('Vaimennus käyttötaajuudella', 'Attenuation at the operating frequency'), type: 'number', unit: 'dB/100 m', default: 6, min: 0, required: true, help: L('Lue kaapelin esitteestä käyttötaajuudelta', 'Read from the cable datasheet at the operating frequency') },
    { id: 'L', label: L('Kaapelin pituus', 'Cable length'), type: 'number', unit: 'm', default: 20, min: 0, required: true },
    { id: 'swr', label: L('SWR (seisovan aallon suhde)', 'VSWR (standing wave ratio)'), type: 'number', default: 1, min: 1, max: 100, help: L('1 = sovitettu; suurempi SWR kasvattaa häviötä', '1 = matched; a higher VSWR increases the loss') },
  ],
  compute(v) {
    const matched = (v.db100 * v.L) / 100;
    const factor = v.swr === 1 ? 1 : (v.swr + 1) / (2 * Math.sqrt(v.swr));
    const withSwr = matched * factor;
    return {
      outputs: [
        { label: L('Häviö sovitetulla kuormalla', 'Loss with matched load'), value: matched, unit: 'dB', digits: 2, primary: true },
        { label: L('Häviö SWR:llä', 'Loss with VSWR'), value: withSwr, unit: 'dB', digits: 2, primary: true },
        { label: L('Lisähäviö SWR:stä', 'Extra loss from VSWR'), value: withSwr - matched, unit: 'dB', digits: 2 },
      ],
      notes: [L('SWR-kerroin (SWR+1)/(2√SWR) on likiarvo pienillä häviöillä. Vaimennus kasvaa karkeasti taajuuden neliöjuurella.', 'The VSWR factor (VSWR+1)/(2√VSWR) is an approximation at low loss. Attenuation grows roughly with the square root of frequency.')],
    };
  },
  info: [
    { type: 'formula', formula: 'häviö = (dB/100 m) · L / 100\nSWR:llä:  häviö ≈ häviö_sovitettu · (SWR + 1) / (2√SWR)', where: [['L', L('pituus (m)', 'length (m)')], ['SWR', L('seisovan aallon suhde', 'standing wave ratio')]] },
  ],
  related: ['linkkibudjetti', 'kaapelit', 'antennin-pituus'],
};

const cables: RefEntry = {
  kind: 'ref',
  id: 'kaapelit',
  title: L('Koaksiaalikaapelit: nopeuskertoimet', 'Coaxial cables: velocity factors'),
  summary: L('Tyypilliset nopeuskertoimet (vf) ja käyttövinkit kaapelityypeille', 'Typical velocity factors (vf) and usage notes for cable types'),
  keywords: ['koaksiaali', 'nopeuskerroin', 'velocity factor', 'vf', 'RG-58', 'RG-213', 'Aircell', 'Ecoflex', 'LMR', 'vaimennus', 'coax', 'cable', 'attenuation'],
  sources: [L('Kaapelivalmistajien esitteet (Belden, Messi & Paoloni, SSB-Electronic)', 'Cable manufacturers’ datasheets (Belden, Messi & Paoloni, SSB-Electronic)'), 'IEC 61196-1 (radiotaajuuskaapelit)'],
  blocks: [
    {
      type: 'table',
      caption: L('Tyypillisiä nopeuskertoimia (vf)', 'Typical velocity factors (vf)'),
      head: [L('Eriste / kaapelityyppi', 'Dielectric / cable type'), 'vf', L('Käyttö (tyypillinen)', 'Typical use')],
      rows: [
        ['RG-58, RG-213, RG-8 (kiinteä polyeteeni)', 0.66, L('HF, lyhyet vedot', 'HF, short runs')],
        ['RG-6, satelliittikaapeli (kiinteä PE)', 0.66, L('TV/SAT', 'TV/SAT')],
        ['PTFE-eriste (RG-142, RG-316)', 0.69, L('korkeat lämpötilat, pienet häviöt', 'high temperatures, low loss')],
        ['vaahtomuovieriste (Aircell 7 ≈ 0,83; Ecoflex 10 ≈ 0,85; Ecoflex 15 ≈ 0,87; LMR-400 ≈ 0,85)', L('0,80–0,87', '0.80–0.87'), L('VHF/UHF, pidemmät vedot', 'VHF/UHF, longer runs')],
        ['avolinja (450 Ω ”tikapuut”)', L('≈ 0,90–0,95', '≈ 0.90–0.95'), L('HF, pienet häviöt, viritys', 'HF, very low loss, needs tuning')],
      ],
      numeric: [1],
    },
    {
      type: 'list',
      items: [
        L('Vaimennus lukee aina kaapelin esitteestä dB/100 m käyttötaajuudella – älä arvaa. Laskurilla kaapelihavio.', 'Attenuation is always read from the cable datasheet in dB/100 m at the operating frequency – do not guess. Use the cable-loss calculator.'),
        L('Lyhyt ja paksu kaapeli voittaa pitkän ja ohuen: 20 m RG-58 voi hävittää enemmän kuin 40 m RG-213.', 'Short and thick beats long and thin: 20 m of RG-58 can lose more than 40 m of RG-213.'),
        L('Nopeuskerroin vaikuttaa antenniksi katkaistavan kaapelin (”kaapelidipolin”) mitoitukseen.', 'The velocity factor matters when cutting coax used as an antenna (“coax dipole”).'),
      ],
    },
  ],
  related: ['kaapelihavio', 'antennin-pituus', 'linkkibudjetti'],
};

export const laskurit: Section = {
  id: 'laskurit',
  title: L('Laskurit', 'Calculators'),
  entries: [antenna, link, fresnel, coaxLoss],
};

export const viitteet: Section = {
  id: 'viitteet',
  title: L('Viitteet', 'Reference'),
  entries: [cables],
};
