/** Protection: breakers and fuses, automatic disconnection, short-circuit current, RCDs, overload. */
import { CalcError } from '../../kit/types';
import type { CalcEntry, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import { MCB_TRIP, METAL_CHOICES, SIZE_CHOICES, SQRT3, dec, rho } from './util';
import type { Metal } from './util';

const breakers: RefEntry = {
  kind: 'ref',
  id: 'johdonsuojakatkaisijat',
  title: L('Johdonsuojakatkaisijat ja gG-sulakkeet', 'Circuit breakers and gG fuses'),
  summary: L('B-, C- ja D-käyrien laukaisualueet sekä sulakkeiden sovitut virrat', 'B, C and D trip ranges and conventional currents of fuses'),
  keywords: ['johdonsuojakatkaisija', 'katkaisija', 'MCB', 'B-käyrä', 'C-käyrä', 'D-käyrä', 'sulake', 'gG', 'laukaisukäyrä', 'circuit breaker', 'trip curve', 'fuse', 'IEC 60898', 'IEC 60269'],
  blocks: [
    { type: 'heading', text: L('Johdonsuojakatkaisijat (SFS-EN 60898-1)', 'Miniature circuit breakers (EN 60898-1)') },
    {
      type: 'table',
      head: [L('Tyyppi', 'Type'), L('Hetkellislaukaisu', 'Instantaneous trip'), L('Tyypillinen käyttö', 'Typical use')],
      rows: [
        ['B', '3 … 5 × In', L('Asuntojen ja toimistojen ryhmät, pitkät johdot, resistiiviset kuormat', 'Final circuits in dwellings and offices, long cables, resistive loads')],
        ['C', '5 … 10 × In', L('Moottorit, muuntajat, loistevalaistus ja muut kuormat, joilla on käynnistysvirtapiikki', 'Motors, transformers, fluorescent lighting and other loads with inrush current')],
        ['D', '10 … 20 × In', L('Suuret käynnistysvirrat (muuntajat, hitsauskoneet)', 'High inrush currents (transformers, welding machines)')],
      ],
    },
    {
      type: 'definitions',
      items: [
        [L('Sovittu toimimattomuusvirta', 'Conventional non-tripping current'), L('1,13 × In: ei laukaise 1 tunnissa (In ≤ 63 A).', '1.13 × In: does not trip within 1 hour (In ≤ 63 A).')],
        [L('Sovittu toimintavirta I₂', 'Conventional tripping current I₂'), L('1,45 × In: laukaisee 1 tunnin kuluessa.', '1.45 × In: trips within 1 hour.')],
        [L('Hetkellislaukaisu', 'Instantaneous trip'), L('Alarajalla katkaisija ei vielä saa laukaista hetkellisesti, ylärajalla sen on laukaistava alle 0,1 s:ssa. Poiskytkennän tarkistuksessa käytetään ylärajaa.', 'At the lower limit the breaker must not yet trip instantly; at the upper limit it must trip within 0.1 s. The upper limit is used when checking disconnection.')],
      ],
    },
    { type: 'heading', text: L('gG-sulakkeet (SFS-EN 60269-1)', 'gG fuses (EN 60269-1)') },
    {
      type: 'table',
      head: ['In (A)', L('Sovittu aika', 'Conventional time'), L('Toimimattomuusvirta Inf', 'Non-fusing current Inf'), L('Toimintavirta If (= I₂)', 'Fusing current If (= I₂)')],
      rows: [
        ['In ≤ 4', '1 h', dec('1,5 In'), dec('2,1 In')],
        ['4 < In < 16', '1 h', dec('1,5 In'), dec('1,9 In')],
        ['16 ≤ In ≤ 63', '1 h', dec('1,25 In'), dec('1,6 In')],
        ['63 < In ≤ 160', '2 h', dec('1,25 In'), dec('1,6 In')],
        ['160 < In ≤ 400', '3 h', dec('1,25 In'), dec('1,6 In')],
        ['400 < In', '4 h', dec('1,25 In'), dec('1,6 In')],
      ],
    },
    {
      type: 'note',
      text: L('Sulakkeen toiminta-aika tietyllä vikavirralla (esim. 0,4 s tai 5 s) luetaan valmistajan aika-virtakäyrästä.', 'The operating time of a fuse at a given fault current (e.g. 0.4 s or 5 s) is read from the manufacturer’s time-current curve.'),
    },
  ],
  sources: ['SFS-EN 60898-1 / IEC 60898-1', 'SFS-EN 60269-1 / IEC 60269-1, Table 2'],
  related: ['poiskytkenta', 'ylikuormitussuojaus', 'sulakekoot', 'selektiivisyys'],
};

const disconnection: CalcEntry = {
  kind: 'calc',
  id: 'poiskytkenta',
  title: L('Syötön automaattinen poiskytkentä', 'Automatic disconnection of supply'),
  summary: L('Vikasilmukan impedanssi, yksivaiheinen oikosulkuvirta Ik1 ja suojalaitteen toiminnan tarkistus', 'Fault loop impedance, single-phase fault current Ik1 and check of the protective device'),
  keywords: ['poiskytkentä', 'vikasilmukka', 'silmukkaimpedanssi', 'Zs', 'Ik1', 'oikosulkuvirta', 'vikavirta', 'loop impedance', 'earth fault loop', 'disconnection time', '0,4 s', 'SFS 6000-4-41', '411'],
  inputs: [
    { id: 'U0', label: L('Vaihejännite U0', 'Phase voltage U0'), type: 'number', unit: 'V', default: 230, min: 1 },
    { id: 'Zv', label: L('Syötön silmukkaimpedanssi lähtöpisteessä', 'Loop impedance of the supply at the origin'), type: 'number', unit: 'Ω', default: 0.3, min: 0, help: L('Mitattu tai verkonhaltijalta saatu silmukkaimpedanssi keskuksessa, josta johto lähtee.', 'Measured, or from the network operator, at the board where the cable starts.') },
    { id: 'len', label: L('Johdon pituus', 'Cable length'), type: 'number', unit: 'm', default: 30, min: 0 },
    { id: 'S', label: L('Vaihejohtimen poikkipinta', 'Line conductor cross-section'), type: 'select', choices: SIZE_CHOICES, default: '2.5' },
    { id: 'Spe', label: L('Suojajohtimen poikkipinta', 'Protective conductor cross-section'), type: 'select', choices: [{ value: 'same', label: L('Sama kuin vaihejohdin', 'Same as line conductor') }, ...SIZE_CHOICES] },
    { id: 'metal', label: L('Johdinmateriaali', 'Conductor'), type: 'select', choices: METAL_CHOICES },
    { id: 'temp', label: L('Johtimen lämpötila', 'Conductor temperature'), type: 'number', unit: '°C', default: 70, min: -40, max: 250, help: L('Varmalla puolella: johdin voi olla vikahetkellä käyttölämpötilassaan.', 'On the safe side: the conductor may be at its operating temperature when the fault occurs.') },
    {
      id: 'device',
      label: L('Suojalaite', 'Protective device'),
      type: 'select',
      choices: [
        { value: 'B', label: L('Johdonsuojakatkaisija B', 'Circuit breaker B') },
        { value: 'C', label: L('Johdonsuojakatkaisija C', 'Circuit breaker C') },
        { value: 'D', label: L('Johdonsuojakatkaisija D', 'Circuit breaker D') },
        { value: 'Ia', label: L('Muu (anna toimintavirta Ia)', 'Other (enter operating current Ia)') },
      ],
    },
    { id: 'In', label: L('Nimellisvirta In', 'Rated current In'), type: 'number', unit: 'A', default: 16, min: 0.1, visible: (v) => v.device !== 'Ia' },
    { id: 'Ia', label: L('Toimintavirta Ia vaaditussa ajassa', 'Operating current Ia within the required time'), type: 'number', unit: 'A', required: true, min: 0, visible: (v) => v.device === 'Ia', help: L('Esim. gG-sulakkeen 0,4 s:n tai 5 s:n virta valmistajan käyrästä.', 'E.g. the 0.4 s or 5 s current of a gG fuse from the manufacturer’s curve.') },
  ],
  compute(v) {
    const S = Number(v.S);
    const Spe = v.Spe === 'same' ? S : Number(v.Spe);
    const r = rho(v.metal as Metal, v.temp);
    const Rl = (r * v.len) / S;
    const Rpe = (r * v.len) / Spe;
    const Zs = v.Zv + Rl + Rpe;
    if (Zs === 0) throw new CalcError(L('Silmukkaimpedanssi on nolla.', 'The loop impedance is zero.'));
    const Ia = v.device === 'Ia' ? v.Ia : MCB_TRIP[v.device][1] * v.In;
    const Ik = v.U0 / Zs;
    const ZsMax = v.U0 / Ia;
    const ok = Zs <= ZsMax;
    return {
      outputs: [
        { label: L('Vikasilmukan impedanssi Zs', 'Fault loop impedance Zs'), value: Zs, unit: 'Ω', digits: 3, primary: true },
        { label: L('Vikavirta Ik1', 'Fault current Ik1'), value: Ik, unit: 'A', digits: 0, primary: true },
        { label: L('Suurin sallittu Zs', 'Maximum permitted Zs'), value: ZsMax, unit: 'Ω', digits: 3 },
        { label: L('Toimintavirta Ia', 'Operating current Ia'), value: Ia, unit: 'A', digits: 1 },
        { label: L('Tulos', 'Result'), value: ok ? L('Ehto Zs ≤ U0 / Ia täyttyy', 'Zs ≤ U0 / Ia is met') : L('Ehto EI täyty', 'Condition NOT met'), primary: true },
        { label: L('Johtimien resistanssi (L + PE)', 'Conductor resistance (L + PE)'), value: Rl + Rpe, unit: 'Ω', digits: 3 },
      ],
      warnings: ok ? [] : [L('Suojalaite ei toimi vaaditussa ajassa. Suurenna poikkipintaa, lyhennä johtoa, pienennä suojalaitetta tai käytä vikavirtasuojaa (lisäsuojaus ei korvaa tätä ehtoa ilman erillistä tarkastelua).', 'The device does not operate within the required time. Increase the cross-section, shorten the cable, use a smaller device, or an RCD (requires separate consideration).')],
      notes: [L('Impedanssit lasketaan aritmeettisesti yhteen ja johdon reaktanssi jätetään pois (pienillä poikkipinnoilla vähäinen). Tulos on arvio; tarkista mittaamalla käyttöönottotarkastuksessa.', 'The impedances are added arithmetically and the cable reactance is neglected (small for small cross-sections). The result is an estimate; verify by measurement at commissioning.')],
    };
  },
  info: [
    { type: 'formula', formula: 'Zs · Ia ≤ U0', caption: L('TN-järjestelmä, SFS 6000-4-41 (411.4.4)', 'TN system, IEC 60364-4-41 (411.4.4)'), where: [['Zs', L('vikasilmukan impedanssi (syöttö + vaihejohdin + suojajohdin)', 'fault loop impedance (source + line conductor + protective conductor)')], ['Ia', L('virta, jolla suojalaite toimii vaaditussa ajassa', 'current causing operation of the device within the required time')], ['U0', L('nimellinen vaihejännite maata vasten', 'nominal phase-to-earth voltage')]] },
    { type: 'formula', formula: 'Zs = Zv + ρ · L / S_L + ρ · L / S_PE    Ik1 = U0 / Zs' },
    { type: 'formula', formula: 'Ia = 5 · In (B)    10 · In (C)    20 · In (D)', caption: L('Johdonsuojakatkaisijat: hetkellislaukaisun yläraja (alle 0,1 s)', 'Circuit breakers: upper limit of instantaneous trip (under 0.1 s)') },
    {
      type: 'table',
      caption: L('Suurimmat poiskytkentäajat ryhmäjohdoille ≤ 32 A (SFS 6000-4-41, taulukko 41.1)', 'Maximum disconnection times for final circuits ≤ 32 A (IEC 60364-4-41, Table 41.1)'),
      head: ['U0', 'TN, AC', 'TT, AC'],
      rows: [
        ['50 V < U0 ≤ 120 V', dec('0,8 s'), dec('0,3 s')],
        ['120 V < U0 ≤ 230 V', dec('0,4 s'), dec('0,2 s')],
        ['230 V < U0 ≤ 400 V', dec('0,2 s'), dec('0,07 s')],
        ['U0 > 400 V', dec('0,1 s'), dec('0,04 s')],
      ],
      note: L('Jakelujohdoille ja yli 32 A:n ryhmille TN-järjestelmässä enintään 5 s, TT-järjestelmässä 1 s.', 'Distribution circuits and final circuits over 32 A: up to 5 s in TN systems, 1 s in TT systems.'),
    },
  ],
  sources: ['SFS 6000-4-41 / IEC 60364-4-41, 411.3.2, 411.4.4, Table 41.1', 'SFS-EN 60898-1'],
  related: ['johdonsuojakatkaisijat', 'oikosulkuvirta-muuntaja', 'jannitteenalenema', 'vikavirtasuojat'],
};

const transformer: CalcEntry = {
  kind: 'calc',
  id: 'oikosulkuvirta-muuntaja',
  title: L('Muuntajan oikosulkuvirta', 'Transformer short-circuit current'),
  summary: L('Kolmivaiheinen oikosulkuvirta Ik3 muuntajan tehosta ja oikosulkuimpedanssista', 'Three-phase short-circuit current Ik3 from transformer rating and impedance voltage'),
  keywords: ['oikosulkuvirta', 'Ik3', 'muuntaja', 'uk', 'oikosulkujännite', 'kVA', 'short-circuit current', 'transformer', 'impedance voltage', 'fault level'],
  inputs: [
    { id: 'S', label: L('Muuntajan nimellisteho', 'Transformer rating'), type: 'number', unit: 'kVA', default: 500, min: 0 },
    { id: 'U', label: L('Toisiojännite (pääjännite)', 'Secondary line voltage'), type: 'number', unit: 'V', default: 400, min: 1 },
    { id: 'uk', label: L('Suhteellinen oikosulkujännite uk', 'Impedance voltage uk'), type: 'number', unit: '%', default: 4, min: 0.1, max: 50, help: L('Tyypillisesti 4–6 %; katso arvokilvestä.', 'Typically 4–6 %; see the rating plate.') },
  ],
  compute(v) {
    const In = (v.S * 1000) / (SQRT3 * v.U);
    const Ik3 = (In * 100) / v.uk;
    const Zk = (v.uk / 100) * ((v.U * v.U) / (v.S * 1000));
    return {
      outputs: [
        { label: L('Oikosulkuvirta Ik3', 'Short-circuit current Ik3'), value: Ik3 / 1000, unit: 'kA', digits: 2, primary: true },
        { label: L('Nimellisvirta In', 'Rated current In'), value: In, unit: 'A', digits: 1 },
        { label: L('Muuntajan oikosulkuimpedanssi Zk', 'Transformer impedance Zk'), value: Zk * 1000, unit: 'mΩ', digits: 2 },
      ],
      notes: [L('Yläraja-arvio: syöttävän verkon impedanssi oletetaan nollaksi. Kaapeleiden impedanssit pienentävät virtaa kauempana. Laitteiden oikosulkukestoisuus ja katkaisukyky on oltava vähintään laskettu arvo.', 'Upper estimate: the upstream network impedance is taken as zero. Cable impedances reduce the current further away. Equipment short-circuit withstand and breaking capacity must be at least this value.')],
    };
  },
  info: [
    { type: 'formula', formula: 'In = S / (√3 · U)    Ik3 ≈ In · 100 % / uk', where: [['S', L('muuntajan nimellisteho (VA)', 'transformer rating (VA)')], ['U', L('toisiopuolen pääjännite (V)', 'secondary line voltage (V)')], ['uk', L('suhteellinen oikosulkujännite (%)', 'impedance voltage (%)')]] },
    { type: 'formula', formula: 'Zk = uk · U² / S' },
    { type: 'note', text: L('IEC 60909 -menetelmässä käytetään lisäksi jännitekerrointa c (pienjännitteellä tyypillisesti 1,05 tai 1,10 maksimivirralle).', 'The IEC 60909 method also applies a voltage factor c (at low voltage typically 1.05 or 1.10 for maximum currents).') },
  ],
  sources: ['IEC 60909-0 Short-circuit currents in three-phase AC systems', 'IEC 60076-5'],
  related: ['poiskytkenta', 'johdonsuojakatkaisijat'],
};

const rcd: RefEntry = {
  kind: 'ref',
  id: 'vikavirtasuojat',
  title: L('Vikavirtasuojat', 'Residual current devices (RCD)'),
  summary: L('Tyypit AC, A, F ja B sekä 30 mA:n lisäsuojauksen vaatimukset', 'Types AC, A, F and B and where 30 mA additional protection is required'),
  keywords: ['vikavirtasuoja', 'vikavirtakytkin', 'RCD', 'RCCB', 'RCBO', 'jäännösvirta', '30 mA', 'tyyppi A', 'tyyppi B', 'residual current', 'earth leakage', 'GFCI', 'IEC 61008', 'IEC 61009', 'IEC 62423'],
  blocks: [
    {
      type: 'table',
      head: [L('Tyyppi', 'Type'), L('Havaitsee', 'Detects'), L('Käyttö', 'Use')],
      rows: [
        ['AC', L('Sinimuotoisen vaihtovikavirran', 'Sinusoidal AC residual current'), L('Vain puhtaasti resistiiviset ja vastaavat kuormat; monissa maissa ei enää suositella', 'Only purely resistive and similar loads; no longer recommended in many countries')],
        ['A', L('Kuten AC sekä sykkivän tasavikavirran (enintään 6 mA tasakomponentti)', 'As AC plus pulsating DC residual current (up to 6 mA smooth DC)'), L('Yleinen valinta asuntoihin ja useimmille ryhmille', 'The usual choice for dwellings and most circuits')],
        ['F', L('Kuten A sekä sekataajuiset vikavirrat (yksivaiheiset taajuusmuuttajat), enintään 10 mA tasakomponentti', 'As A plus mixed-frequency currents (single-phase inverters), up to 10 mA smooth DC'), L('Yksivaiheiset taajuusmuuttajat: lämpöpumput, pesukoneet', 'Single-phase variable-speed drives: heat pumps, washing machines')],
        ['B', L('Kuten F sekä tasainen tasavikavirta ja korkeataajuiset virrat', 'As F plus smooth DC residual current and high frequencies'), L('Kolmivaiheiset taajuusmuuttajat, sähköauton latauslaitteet (ellei laitteessa ole 6 mA DC -valvontaa), aurinkosähkö', 'Three-phase drives, EV chargers (unless the charger has 6 mA DC detection), PV')],
      ],
    },
    { type: 'heading', text: L('Missä 30 mA:n vikavirtasuoja vaaditaan', 'Where a 30 mA RCD is required') },
    {
      type: 'list',
      items: [
        L('Enintään 32 A:n pistorasiat, joita tavalliset henkilöt käyttävät yleiseen käyttöön (SFS 6000-4-41, 411.3.3).', 'Socket outlets up to 32 A for general use by ordinary persons (IEC 60364-4-41, 411.3.3).'),
        L('Enintään 32 A:n ulkona käytettävät siirrettävät laitteet.', 'Mobile equipment up to 32 A used outdoors.'),
        L('Asuntojen valaistusryhmät (IEC 60364-4-41:2005/A1:2017 ja sen mukainen SFS 6000 -painos).', 'Lighting circuits in dwellings (IEC 60364-4-41:2005/A1:2017 and the corresponding SFS 6000 edition).'),
        L('Kylpyhuoneiden ja suihkutilojen kaikki ryhmät (SFS 6000-7-701).', 'All circuits of bathrooms and shower rooms (SFS 6000-7-701).'),
        L('Sähköajoneuvojen latauspisteet: kullekin oma vikavirtasuoja (SFS 6000-7-722).', 'EV charging points: a separate RCD for each (IEC 60364-7-722).'),
        L('Muut erikoistilat (mm. rakennustyömaat, leirintäalueet, uima-altaat) osien 7 mukaan.', 'Other special locations (construction sites, camping sites, swimming pools etc.) per the Part 7 sections.'),
      ],
    },
    {
      type: 'note',
      text: L('Poikkeukset ja tarkat ehdot riippuvat SFS 6000:n voimassa olevasta painoksesta. 30 mA:n suoja on lisäsuojaus; se ei korvaa vikasuojausta. Testaa testipainikkeella säännöllisesti.', 'Exceptions and exact conditions depend on the SFS 6000 edition in force. A 30 mA RCD is additional protection; it does not replace fault protection. Test with the test button regularly.'),
    },
  ],
  sources: ['SFS 6000-4-41, 411.3.3, 415.1', 'SFS 6000-7-701, SFS 6000-7-722', 'SFS-EN 61008-1, SFS-EN 61009-1, SFS-EN 62423 (type F, B)'],
  related: ['poiskytkenta', 'kylpyhuone-vyohykkeet', 'latausaika'],
};

const overload: CalcEntry = {
  kind: 'calc',
  id: 'ylikuormitussuojaus',
  title: L('Ylikuormitussuojauksen ehdot', 'Overload protection conditions'),
  summary: L('Tarkistaa ehdot IB ≤ In ≤ Iz ja I₂ ≤ 1,45 Iz', 'Checks IB ≤ In ≤ Iz and I₂ ≤ 1.45 Iz'),
  keywords: ['ylikuormitus', 'ylikuormitussuoja', 'IB', 'In', 'Iz', 'I2', '1,45', 'overload', 'SFS 6000-4-43', '433'],
  inputs: [
    { id: 'IB', label: L('Mitoitusvirta IB', 'Design current IB'), type: 'number', unit: 'A', default: 13, min: 0 },
    { id: 'In', label: L('Suojalaitteen nimellisvirta In', 'Device rating In'), type: 'number', unit: 'A', default: 16, min: 0.1 },
    { id: 'Iz', label: L('Johtimen kuormitettavuus Iz (korjattu)', 'Cable capacity Iz (corrected)'), type: 'number', unit: 'A', default: 19.5, min: 0 },
    {
      id: 'device',
      label: L('Suojalaite', 'Protective device'),
      type: 'select',
      choices: [
        { value: 'mcb', label: L('Johdonsuojakatkaisija (I₂ = 1,45 In)', 'Circuit breaker (I₂ = 1.45 In)') },
        { value: 'gg', label: L('gG-sulake', 'gG fuse') },
        { value: 'custom', label: L('Muu (anna I₂)', 'Other (enter I₂)') },
      ],
    },
    { id: 'I2', label: L('Varma toimintavirta I₂', 'Conventional operating current I₂'), type: 'number', unit: 'A', required: true, min: 0, visible: (v) => v.device === 'custom' },
  ],
  compute(v) {
    const I2 = v.device === 'mcb' ? 1.45 * v.In : v.device === 'gg' ? (v.In >= 16 ? 1.6 : v.In > 4 ? 1.9 : 2.1) * v.In : v.I2;
    const c1 = v.IB <= v.In;
    const c2 = v.In <= v.Iz;
    const c3 = I2 <= 1.45 * v.Iz;
    const yes = L('täyttyy', 'met');
    const no = L('EI täyty', 'NOT met');
    return {
      outputs: [
        { label: L('Kaikki ehdot', 'All conditions'), value: c1 && c2 && c3 ? yes : no, primary: true },
        { label: 'IB ≤ In', value: c1 ? yes : no },
        { label: 'In ≤ Iz', value: c2 ? yes : no },
        { label: dec('I₂ ≤ 1,45 · Iz'), value: c3 ? yes : no },
        { label: 'I₂', value: I2, unit: 'A', digits: 1 },
        { label: dec('1,45 · Iz'), value: 1.45 * v.Iz, unit: 'A', digits: 1 },
      ],
      notes: v.device === 'gg' ? [L('gG-sulakkeella I₂ = 1,6 In (In ≥ 16 A), joten käytännössä vaaditaan Iz ≥ 1,1 In.', 'With a gG fuse I₂ = 1.6 In (In ≥ 16 A), so in practice Iz ≥ 1.1 In is required.')] : [],
    };
  },
  info: [
    { type: 'formula', formula: 'IB ≤ In ≤ Iz', where: [['IB', L('virtapiirin mitoitusvirta', 'design current')], ['In', L('suojalaitteen nimellisvirta', 'rated current of the device')], ['Iz', L('johtimen kuormitettavuus korjauskertoimineen', 'current-carrying capacity including correction factors')]] },
    { type: 'formula', formula: 'I₂ ≤ 1,45 · Iz', where: [['I₂', L('virta, jolla suojalaite varmasti toimii sovitussa ajassa', 'current ensuring effective operation of the device within the conventional time')]] },
  ],
  sources: ['SFS 6000-4-43 / IEC 60364-4-43, 433.1', 'SFS-EN 60898-1, SFS-EN 60269-1'],
  related: ['kaapelin-mitoitus', 'johdonsuojakatkaisijat'],
};

const selectivity: RefEntry = {
  kind: 'ref',
  id: 'selektiivisyys',
  title: L('Selektiivisyys', 'Selectivity (discrimination)'),
  summary: L('Suojalaitteiden porrastus niin, että vain vikaa lähinnä oleva laite toimii', 'Grading devices so that only the one nearest the fault operates'),
  keywords: ['selektiivisyys', 'porrastus', 'sulakeporrastus', 'selectivity', 'discrimination', 'grading', 'cascading'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Suojaus on selektiivinen, kun vian sattuessa toimii vain vikapaikkaa lähinnä oleva suojalaite ja muu asennus jää käyttöön. Selektiivisyys voi olla täydellinen (kaikilla vikavirroilla) tai osittainen (tiettyyn virtaan asti).',
        'Protection is selective when only the device nearest the fault operates and the rest of the installation stays in service. Selectivity may be total (at all fault currents) or partial (up to a given current).',
      ),
    },
    {
      type: 'list',
      items: [
        L('gG-sulakkeet keskenään: nyrkkisääntönä nimellisvirtojen suhde vähintään 1,6 (esim. 16 A → 25 A) antaa selektiivisyyden; tarkka arvo valmistajan I²t-taulukoista.', 'gG fuses with each other: as a rule of thumb a rating ratio of at least 1.6 (e.g. 16 A → 25 A) gives selectivity; exact values from the manufacturer’s I²t tables.'),
        L('Johdonsuojakatkaisija sulakkeen jälkeen: ylikuormitusalueella helppo, oikosulkualueella selektiivisyys on yleensä vain osittainen – katso valmistajan selektiivisyystaulukot.', 'MCB downstream of a fuse: easy in the overload range; in the short-circuit range selectivity is usually only partial – see the manufacturer’s selectivity tables.'),
        L('Kaksi johdonsuojakatkaisijaa peräkkäin: hetkellislaukaisun vuoksi oikosulkuselektiivisyys on yleensä heikko ilman erikseen selektiivisiä (esim. aikaviiveellisiä) laitteita.', 'Two MCBs in series: because of instantaneous tripping, short-circuit selectivity is usually poor without devices designed for it (e.g. time-delayed).'),
        L('Vikavirtasuojat: porrasta laukaisuvirralla ja -ajalla (esim. S-tyyppi 100…300 mA syötössä, 30 mA ryhmissä).', 'RCDs: grade by rated current and time (e.g. type S 100…300 mA upstream, 30 mA on final circuits).'),
      ],
    },
  ],
  sources: ['SFS 6000-5-53 (536)', 'IEC 60947-2 Annex A', 'SFS-EN 60269-1'],
  related: ['johdonsuojakatkaisijat', 'sulakekoot'],
};

const sizes: RefEntry = {
  kind: 'ref',
  id: 'sulakekoot',
  title: L('Sulakkeiden ja katkaisijoiden nimellisvirrat', 'Fuse and breaker ratings'),
  summary: L('Yleiset nimellisvirtasarjat', 'Common series of rated currents'),
  keywords: ['sulakekoko', 'nimellisvirta', 'tulppasulake', 'kahvasulake', 'D-sulake', 'NH', 'fuse sizes', 'rated current', 'DIAZED', 'NEOZED'],
  blocks: [
    {
      type: 'table',
      head: [L('Laite', 'Device'), L('Tyypilliset nimellisvirrat (A)', 'Typical ratings (A)')],
      rows: [
        [L('Johdonsuojakatkaisija', 'Circuit breaker (MCB)'), '6, 10, 13, 16, 20, 25, 32, 40, 50, 63'],
        [L('Tulppasulake D (DII, DIII)', 'Screw fuse D (DII, DIII)'), '2, 4, 6, 10, 16, 20, 25 (DII); 35, 50, 63 (DIII)'],
        [L('Tulppasulake D0 (NEOZED)', 'Screw fuse D0 (NEOZED)'), L('2 … 63, esim. 2, 4, 6, 10, 16, 20, 25, 35, 50, 63', '2 … 63, e.g. 2, 4, 6, 10, 16, 20, 25, 35, 50, 63')],
        [L('Kahvasulake NH', 'Blade fuse NH'), '…, 35, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630, …'],
      ],
      note: L('Valikoima vaihtelee valmistajittain ja kokoluokittain.', 'The range varies by manufacturer and fuse size.'),
    },
  ],
  sources: ['SFS-EN 60269-1, -2, -3', 'SFS-EN 60898-1'],
  related: ['johdonsuojakatkaisijat', 'paasulake-teho'],
};

const MAINS = [16, 20, 25, 35, 50, 63, 80, 100, 125, 160, 200, 250];
const mainFuse: RefEntry = {
  kind: 'ref',
  id: 'paasulake-teho',
  title: L('Pääsulake ja liittymäteho', 'Main fuse and connection capacity'),
  summary: L('Pääsulakkeen kokoa vastaava teho 400 V:n kolmivaiheliittymässä', 'Power corresponding to the main fuse size at 400 V three-phase'),
  keywords: ['pääsulake', 'liittymä', 'liittymäteho', 'kW', 'kVA', '3x25', 'main fuse', 'service size', 'connection capacity'],
  blocks: [
    { type: 'formula', formula: 'S = √3 · 400 V · I', where: [['I', L('pääsulakkeen nimellisvirta (A)', 'main fuse rating (A)')]] },
    {
      type: 'table',
      head: [L('Pääsulake', 'Main fuse'), 'S (kVA)', L('Teho vaihetta kohden (kVA, 230 V)', 'Per phase (kVA, 230 V)')],
      rows: MAINS.map((i) => [`3 × ${i} A`, { text: (SQRT3 * 400 * i) / 1000, digits: 1 }, { text: (230 * i) / 1000, digits: 2 }]),
      note: L('Teho on symmetrisen kuorman jatkuva enimmäisteho; resistiivisellä kuormalla kW ≈ kVA. Sulake sallii lyhytaikaisen ylityksen. Pientaloissa tavallinen pääsulake on 3 × 25 A.', 'Continuous maximum for a balanced load; for resistive loads kW ≈ kVA. The fuse tolerates short overloads. 3 × 25 A is a common main fuse for detached houses.'),
    },
  ],
  sources: [L('Laskettu kaavasta', 'Calculated from the formula')],
  related: ['vaihtosahkoteho', 'sulakekoot', 'latausaika'],
};

export const suojaus: Section = {
  id: 'suojaus',
  title: L('Suojaus', 'Protection'),
  entries: [breakers, disconnection, transformer, rcd, overload, selectivity, sizes, mainFuse],
};
