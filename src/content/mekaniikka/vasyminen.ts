/** Fatigue basics: S-N concept and an endurance limit estimate (Marin factors, Goodman line). */
import type { CalcEntry, Output, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import type { Text } from '../../kit/text';

const SURFACES: { value: string; label: Text; a: number; b: number }[] = [
  { value: 'ground', label: L('Hiottu', 'Ground'), a: 1.58, b: -0.085 },
  { value: 'machined', label: L('Koneistettu tai kylmävedetty', 'Machined or cold drawn'), a: 4.51, b: -0.265 },
  { value: 'hot', label: L('Kuumavalssattu', 'Hot rolled'), a: 57.7, b: -0.718 },
  { value: 'forged', label: L('Taottu (pinta käsittelemätön)', 'As forged'), a: 272, b: -0.995 },
];

const LOADS: { value: string; label: Text; k: number }[] = [
  { value: 'bending', label: L('Pyörivä taivutus / taivutus', 'Rotating bending / bending'), k: 1 },
  { value: 'axial', label: L('Veto-puristus', 'Axial'), k: 0.85 },
  { value: 'torsion', label: L('Vääntö (tulos leikkausjännityksenä)', 'Torsion (result as shear stress)'), k: 0.59 },
];

const RELIABILITY: { value: string; label: Text; k: number }[] = [
  { value: '50', label: '50 %', k: 1 },
  { value: '90', label: '90 %', k: 0.897 },
  { value: '95', label: '95 %', k: 0.868 },
  { value: '99', label: '99 %', k: 0.814 },
  { value: '99.9', label: L('99,9 %', '99.9 %'), k: 0.753 },
];

const estimate: CalcEntry = {
  kind: 'calc',
  id: 'kestoraja-arvio',
  title: L('Väsymisrajan arvio (teräs)', 'Endurance limit estimate (steel)'),
  summary: L('Väsymisrajan karkea arvio murtolujuudesta Marinin kertoimilla ja Goodmanin varmuusluku', 'Rough endurance limit from tensile strength with Marin factors, and the Goodman safety factor'),
  keywords: ['väsyminen', 'väsymisraja', 'kestoraja', 'Marin', 'Goodman', 'Wöhler', 'S-N', 'fatigue', 'endurance limit', 'fatigue limit', 'mean stress', 'keskijännitys', 'amplitudi'],
  inputs: [
    { id: 'Rm', label: L('Murtolujuus Rm', 'Tensile strength Rm'), type: 'number', unit: 'MPa', default: 600, min: 100, max: 2500 },
    { id: 'surface', label: L('Pinta', 'Surface'), type: 'select', choices: SURFACES.map(({ value, label }) => ({ value, label })) },
    { id: 'd', label: L('Halkaisija d', 'Diameter d'), type: 'number', unit: 'mm', default: 30, min: 1, max: 254, help: L('Kokokerroin; veto-puristuksessa kb = 1', 'Size factor; kb = 1 for axial load') },
    { id: 'load', label: L('Kuormitus', 'Loading'), type: 'select', choices: LOADS.map(({ value, label }) => ({ value, label })) },
    { id: 'rel', label: L('Luotettavuus', 'Reliability'), type: 'select', choices: RELIABILITY.map(({ value, label }) => ({ value, label })) },
    { id: 'kf', label: L('Lovenvaikutusluku Kf', 'Fatigue notch factor Kf'), type: 'number', default: 1, min: 1, max: 10, group: L('Lovi ja jännitykset', 'Notch and stresses') },
    { id: 'sa', label: L('Jännitysamplitudi σa (nimellinen)', 'Stress amplitude σa (nominal)'), type: 'number', unit: 'MPa', min: 0, group: L('Lovi ja jännitykset', 'Notch and stresses') },
    { id: 'sm', label: L('Keskijännitys σm', 'Mean stress σm'), type: 'number', unit: 'MPa', default: 0, min: 0, group: L('Lovi ja jännitykset', 'Notch and stresses') },
  ],
  compute(v) {
    const s = SURFACES.find((x) => x.value === v.surface)!;
    const load = LOADS.find((x) => x.value === v.load)!;
    const rel = RELIABILITY.find((x) => x.value === v.rel)!;
    const se0 = v.Rm <= 1400 ? 0.5 * v.Rm : 700;
    const ka = Math.min(1, s.a * v.Rm ** s.b);
    const kb = v.load === 'axial' ? 1 : v.d <= 2.79 ? 1 : v.d <= 51 ? 1.24 * v.d ** -0.107 : 1.51 * v.d ** -0.157;
    const se = ka * kb * load.k * rel.k * se0;
    const outputs: Output[] = [
      { label: L('Koesauvan väsymisraja Se′', 'Specimen endurance limit Se′'), value: se0, unit: 'MPa' },
      { label: L('Pintakerroin ka', 'Surface factor ka'), value: ka, digits: 3 },
      { label: L('Kokokerroin kb', 'Size factor kb'), value: kb, digits: 3 },
      { label: L('Kuormituskerroin kc', 'Load factor kc'), value: load.k, digits: 2 },
      { label: L('Luotettavuuskerroin ke', 'Reliability factor ke'), value: rel.k, digits: 3 },
      { label: L('Osan väsymisraja Se', 'Component endurance limit Se'), value: se, unit: 'MPa', digits: 0, primary: true },
    ];
    if (v.sa !== undefined) {
      const sa = v.kf * v.sa;
      const sm = v.kf * v.sm;
      const n = 1 / (sa / se + sm / v.Rm);
      outputs.push({ label: L('Goodman-varmuus n', 'Goodman safety factor n'), value: n, digits: 2, primary: true, note: L('Kf kerrottu sekä amplitudiin että keskijännitykseen', 'Kf applied to both amplitude and mean') });
    }
    return {
      outputs,
      warnings: [L('Karkea arvio alustavaan mitoitukseen (Shigleyn menetelmä, teräkset). Todelliset väsymisominaisuudet riippuvat materiaalista, lämpökäsittelystä, pinnasta, ympäristöstä ja jäännösjännityksistä. Hitsatut rakenteet mitoitetaan eri tavalla (SFS-EN 1993-1-9, IIW).', 'A rough estimate for preliminary design (Shigley’s method, steels). Real fatigue properties depend on material, heat treatment, surface, environment and residual stresses. Welded structures are designed differently (EN 1993-1-9, IIW).')],
    };
  },
  info: [
    { type: 'formula', formula: 'Se′ ≈ 0,5·Rm (Rm ≤ 1400 MPa), muuten 700 MPa', caption: L('Teräksen koesauva, pyörivä taivutus', 'Steel specimen, rotating bending') },
    { type: 'formula', formula: 'Se = ka·kb·kc·ke·Se′,  ka = a·Rm^b', where: [['kb', L('1,24·d^−0,107 (2,79…51 mm), 1,51·d^−0,157 (51…254 mm)', '1.24·d^−0.107 (2.79…51 mm), 1.51·d^−0.157 (51…254 mm)')]] },
    { type: 'formula', formula: '1/n = σa/Se + σm/Rm', caption: L('Goodmanin suora', 'Goodman line') },
  ],
  sources: [L('Budynas & Nisbett: Shigley’s Mechanical Engineering Design, luku 6', 'Budynas & Nisbett: Shigley’s Mechanical Engineering Design, chapter 6')],
  related: ['vasyminen', 'vertailujannitys'],
};

const basics: RefEntry = {
  kind: 'ref',
  id: 'vasyminen',
  title: L('Väsymisen perusteet', 'Fatigue basics'),
  summary: L('Wöhler-käyrä, väsymisraja, keskijännityksen vaikutus ja lovet', 'S-N curve, endurance limit, mean stress effect and notches'),
  keywords: ['väsyminen', 'Wöhler', 'S-N-käyrä', 'väsymisraja', 'kestoraja', 'Basquin', 'Miner', 'kumulatiivinen vaurio', 'fatigue', 'S-N curve', 'Woehler', 'endurance limit', 'Palmgren-Miner', 'notch'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Vaihtuva kuormitus voi murtaa osan jännityksellä, joka on selvästi alle myötörajan. Murtuma alkaa tavallisesti pinnasta, lovesta, naarmusta tai hitsin rajaviivasta, ja särö kasvaa jokaisella kuormanvaihdolla.',
        'Cyclic loading can break a part at stresses well below yield. The crack usually starts at the surface, a notch, a scratch or a weld toe and grows with every load cycle.',
      ),
    },
    {
      type: 'figure',
      viewBox: '0 0 300 170',
      maxWidth: 380,
      caption: L('Wöhler-käyrä (log–log): teräksillä käyrä tasaantuu väsymisrajaan noin 10⁶…10⁷ kierroksen jälkeen; alumiinilla ei ole selvää väsymisrajaa.', 'S-N curve (log–log): for steels it levels off at the endurance limit after about 10⁶…10⁷ cycles; aluminium has no clear endurance limit.'),
      svg:
        '<line x1="40" y1="10" x2="40" y2="140" stroke="currentColor"/><line x1="40" y1="140" x2="290" y2="140" stroke="currentColor"/>' +
        '<path d="M45 30 L190 95 L285 95" fill="none" stroke="currentColor" stroke-width="2"/>' +
        '<path d="M45 40 L285 125" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4"/>' +
        '<text x="12" y="20" font-size="11" fill="currentColor" stroke="none">σa</text><text x="270" y="158" font-size="11" fill="currentColor" stroke="none">log N</text>' +
        '<text x="200" y="88" font-size="10" fill="currentColor" stroke="none">Se</text><text x="190" y="120" font-size="10" fill="currentColor" stroke="none">Al</text>' +
        '<text x="190" y="155" font-size="10" fill="currentColor" stroke="none" text-anchor="middle">10⁶…10⁷</text>',
    },
    {
      type: 'definitions',
      items: [
        [L('Jännitysamplitudi σa', 'Stress amplitude σa'), '(σmax − σmin) / 2'],
        [L('Keskijännitys σm', 'Mean stress σm'), '(σmax + σmin) / 2'],
        [L('Jännityssuhde R', 'Stress ratio R'), L('σmin / σmax (täysin vaihtuva R = −1, tykyttävä R = 0)', 'σmin / σmax (fully reversed R = −1, pulsating R = 0)')],
        [L('Väsymisraja Se', 'Endurance limit Se'), L('amplitudi, jonka alapuolella teräs kestää käytännössä rajattomasti', 'amplitude below which steel lasts practically indefinitely')],
        [L('Lovenvaikutusluku Kf', 'Fatigue notch factor Kf'), L('Kf = 1 + q·(Kt − 1); Kt muotoluku, q lovenherkkyys', 'Kf = 1 + q·(Kt − 1); Kt stress concentration factor, q notch sensitivity')],
      ],
    },
    { type: 'formula', formula: 'σa = σ′f · (2N)^b', caption: L('Basquinin yhtälö (Wöhler-käyrän kalteva osa)', 'Basquin equation (sloping part of the S-N curve)') },
    { type: 'formula', formula: 'D = Σ nᵢ / Nᵢ ≤ 1', caption: L('Palmgrenin–Minerin vauriosumma', 'Palmgren–Miner damage sum'), where: [['nᵢ', L('kierrosten määrä tasolla i', 'cycles at level i')], ['Nᵢ', L('kestoikä tasolla i', 'life at level i')]] },
    {
      type: 'list',
      items: [
        L('Vältä teräviä lovia: käytä pyöristyksiä ja kevennysuria.', 'Avoid sharp notches: use fillets and relief grooves.'),
        L('Sileä pinta, kuulapuhallus, rullaus ja pintakarkaisu parantavat väsymiskestävyyttä (puristusjäännösjännitys).', 'A smooth surface, shot peening, rolling and surface hardening improve fatigue strength (compressive residual stress).'),
        L('Veto-keskijännitys heikentää, puristus parantaa kestävyyttä.', 'Tensile mean stress reduces, compressive mean stress improves fatigue strength.'),
        L('Hitsien väsymiskestävyys ei juuri riipu teräksen lujuudesta – mitoitus SFS-EN 1993-1-9:n detaljiluokilla.', 'The fatigue strength of welds hardly depends on the steel grade – design with the detail categories of EN 1993-1-9.'),
      ],
    },
  ],
  sources: [L('Budynas & Nisbett: Shigley’s Mechanical Engineering Design', 'Budynas & Nisbett: Shigley’s Mechanical Engineering Design'), L('SFS-EN 1993-1-9: Teräsrakenteiden väsyminen', 'EN 1993-1-9: Fatigue of steel structures')],
  related: ['kestoraja-arvio'],
};

export const vasyminen: Section = {
  id: 'vasyminen',
  title: L('Väsyminen', 'Fatigue'),
  entries: [basics, estimate],
};
