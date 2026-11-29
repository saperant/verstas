/** Statics: supports, force resultants, incline friction, ropes and pulleys, centroids. */
import type { CalcEntry, RefEntry, Section } from '../../kit/types';
import { num } from '../../kit/format';
import { L } from '../../kit/text';

const G_N = 9.80665;
const S = 'stroke="currentColor" stroke-width="2" fill="none"';

const supports: RefEntry = {
  kind: 'ref',
  id: 'tukityypit',
  title: L('Tukityypit ja tasapainoyhtälöt', 'Support types and equilibrium'),
  summary: L('Rullatuki, nivel, jäykkä kiinnitys – tukireaktiot ja vapaakappalekuva', 'Roller, pin, fixed support – reactions and free-body diagrams'),
  keywords: ['tuki', 'tukireaktio', 'nivel', 'rullatuki', 'jäykkä kiinnitys', 'vapaakappalekuva', 'tasapaino', 'support', 'reaction', 'pin', 'roller', 'fixed', 'free body diagram', 'equilibrium', 'statiikka', 'statics'],
  blocks: [
    {
      type: 'symbols',
      items: [
        {
          svg: `<path d="M24 14 L14 30 H34 Z" ${S}/><circle cx="18" cy="34" r="3" ${S}/><circle cx="30" cy="34" r="3" ${S}/><line x1="8" y1="40" x2="40" y2="40" ${S}/>`,
          name: L('Liikkuva nivel (rullatuki)', 'Roller support'),
          note: L('1 reaktio: kohtisuoraan tukipintaa vastaan', '1 reaction: normal to the surface'),
        },
        {
          svg: `<path d="M24 14 L14 32 H34 Z" ${S}/><line x1="8" y1="32" x2="40" y2="32" ${S}/><path d="M12 32 l-4 6 M20 32 l-4 6 M28 32 l-4 6 M36 32 l-4 6" stroke="currentColor" stroke-width="1.5"/>`,
          name: L('Kiinteä nivel', 'Pinned support'),
          note: L('2 reaktiota: vaaka- ja pystyvoima, ei momenttia', '2 reactions: horizontal and vertical force, no moment'),
        },
        {
          svg: `<line x1="14" y1="8" x2="14" y2="40" ${S}/><line x1="14" y1="24" x2="42" y2="24" ${S}/><path d="M14 10 l-6 6 M14 18 l-6 6 M14 26 l-6 6 M14 34 l-6 6" stroke="currentColor" stroke-width="1.5"/>`,
          name: L('Jäykkä kiinnitys (upotus)', 'Fixed support (built-in)'),
          note: L('3 reaktiota: kaksi voimaa ja momentti', '3 reactions: two forces and a moment'),
        },
        {
          svg: `<line x1="10" y1="34" x2="38" y2="34" ${S}/><line x1="24" y1="8" x2="24" y2="28" ${S}/><rect x="16" y="28" width="16" height="6" ${S}/><path d="M12 34 l-4 6 M20 34 l-4 6 M28 34 l-4 6 M36 34 l-4 6" stroke="currentColor" stroke-width="1.5"/>`,
          name: L('Liukuva jäykkä tuki', 'Sliding fixed support'),
          note: L('2 reaktiota: voima ja momentti, siirtyminen sallittu yhteen suuntaan', '2 reactions: force and moment, free to slide one way'),
        },
        {
          svg: `<line x1="24" y1="6" x2="24" y2="40" ${S} stroke-dasharray="3 3"/><line x1="10" y1="6" x2="38" y2="6" ${S}/><path d="M12 6 l-4 -4 M20 6 l-4 -4 M28 6 l-4 -4 M36 6 l-4 -4" stroke="currentColor" stroke-width="1.5"/>`,
          name: L('Köysi tai sauva', 'Cable or link'),
          note: L('1 reaktio köyden tai sauvan suuntaan (köysi vain veto)', '1 reaction along the cable or link (cable: tension only)'),
        },
      ],
    },
    { type: 'heading', text: L('Tasapainoehdot tasossa', 'Plane equilibrium') },
    { type: 'formula', formula: 'ΣFx = 0,  ΣFy = 0,  ΣM_A = 0' },
    {
      type: 'list',
      ordered: true,
      items: [
        L('Irrota kappale tuistaan ja piirrä vapaakappalekuva: kaikki kuormat ja tukireaktiot nuolina.', 'Free the body from its supports and draw the free-body diagram: all loads and reactions as arrows.'),
        L('Valitse momenttipiste niin, että mahdollisimman moni tuntematon kulkee sen kautta.', 'Pick the moment point so that as many unknowns as possible pass through it.'),
        L('Ratkaise tuntemattomat; negatiivinen tulos tarkoittaa, että oletettu suunta oli väärä.', 'Solve the unknowns; a negative result means the assumed direction was wrong.'),
        L('Tarkista tulos kolmannella yhtälöllä tai toisella momenttipisteellä.', 'Check the result with the remaining equation or another moment point.'),
      ],
    },
    { type: 'paragraph', text: L('Tasorakenne on staattisesti määrätty, kun tuntemattomia tukireaktioita on kolme ja ne eivät ole yhdensuuntaisia eivätkä kulje saman pisteen kautta. Jos tuntemattomia on enemmän, rakenne on staattisesti määräämätön ja tarvitaan muodonmuutosehtoja.', 'A plane structure is statically determinate when it has three unknown reactions that are neither all parallel nor concurrent. With more unknowns it is statically indeterminate and needs deformation conditions.') },
  ],
  sources: [L('Statiikan oppikirjat (esim. Meriam & Kraige, Engineering Mechanics: Statics)', 'Statics textbooks (e.g. Meriam & Kraige, Engineering Mechanics: Statics)')],
  related: ['voimien-resultantti', 'palkkilaskuri'],
};

const forceIds = [1, 2, 3, 4];
const resultant: CalcEntry = {
  kind: 'calc',
  id: 'voimien-resultantti',
  title: L('Voimien resultantti ja komponentit', 'Resultant and components of forces'),
  summary: L('Enintään neljän tasovoiman komponentit, resultantti ja sen suunta', 'Components, resultant and direction of up to four plane forces'),
  keywords: ['resultantti', 'voima', 'komponentti', 'vektori', 'voimien yhdistäminen', 'jako komponentteihin', 'resultant', 'force', 'components', 'vector', 'resolution of forces'],
  inputs: forceIds.flatMap((i) => [
    { id: `F${i}`, label: L(`Voima F${i}`, `Force F${i}`), type: 'number' as const, unit: 'kN', default: i === 1 ? 10 : i === 2 ? 5 : 0 },
    { id: `a${i}`, label: L(`Kulma α${i}`, `Angle α${i}`), type: 'number' as const, unit: '°', default: i === 2 ? 90 : 0, help: i === 1 ? L('x-akselista vastapäivään', 'counter-clockwise from the x axis') : undefined },
  ]),
  compute(v) {
    let Rx = 0;
    let Ry = 0;
    const rows = forceIds
      .filter((i) => v[`F${i}`] !== 0)
      .map((i) => {
        const a = (v[`a${i}`] * Math.PI) / 180;
        const fx = v[`F${i}`] * Math.cos(a);
        const fy = v[`F${i}`] * Math.sin(a);
        Rx += fx;
        Ry += fy;
        return [`F${i}`, { text: v[`F${i}`], digits: 3 }, { text: fx, digits: 3 }, { text: fy, digits: 3 }];
      });
    const R = Math.hypot(Rx, Ry);
    const ang = (Math.atan2(Ry, Rx) * 180) / Math.PI;
    return {
      outputs: [
        { label: 'R', value: R, unit: 'kN', primary: true },
        { label: L('Suunta x-akselista', 'Direction from x axis'), value: R > 0 ? ang : 0, unit: '°', digits: 2, primary: true },
        { label: 'Rx = ΣFx', value: Rx, unit: 'kN' },
        { label: 'Ry = ΣFy', value: Ry, unit: 'kN' },
        { label: L('Tasapainottava voima', 'Equilibrant'), value: R > 0 ? `${num(R)} kN @ ${num((ang + 180 + 360) % 360, 1)}°` : '–' },
      ],
      blocks: rows.length ? [{ type: 'table', head: ['', 'F kN', 'Fx kN', 'Fy kN'], rows }] : [],
    };
  },
  info: [
    { type: 'formula', formula: 'Fx = F·cos α,  Fy = F·sin α' },
    { type: 'formula', formula: 'R = √(ΣFx² + ΣFy²),  tan α_R = ΣFy / ΣFx' },
  ],
  sources: [L('Statiikan oppikirjat', 'Statics textbooks')],
  related: ['tukityypit', 'kalteva-taso'],
};

const incline: CalcEntry = {
  kind: 'calc',
  id: 'kalteva-taso',
  title: L('Kalteva taso ja kitka', 'Inclined plane and friction'),
  summary: L('Normaalivoima, kitkavoima ja tarvittava työntövoima kaltevalla tasolla', 'Normal force, friction and the force needed on an incline'),
  keywords: ['kalteva taso', 'kitka', 'kitkakerroin', 'lepokitka', 'liukukitka', 'itsepidättävyys', 'incline', 'inclined plane', 'friction', 'coefficient of friction', 'ramp', 'self-locking'],
  inputs: [
    { id: 'm', label: L('Massa m', 'Mass m'), type: 'number', unit: 'kg', default: 100, min: 0 },
    { id: 'alpha', label: L('Kaltevuuskulma α', 'Incline angle α'), type: 'number', unit: '°', default: 20, min: 0, max: 90 },
    { id: 'mu', label: L('Kitkakerroin μ', 'Coefficient of friction μ'), type: 'number', default: 0.3, min: 0, help: L('Lepokitka liikkeelle lähtöön, liukukitka liikkeessä', 'Static for breakaway, kinetic when moving') },
  ],
  compute(v) {
    const a = (v.alpha * Math.PI) / 180;
    const Gf = v.m * G_N;
    const N = Gf * Math.cos(a);
    const down = Gf * Math.sin(a);
    const fr = v.mu * N;
    const rho = (Math.atan(v.mu) * 180) / Math.PI;
    return {
      outputs: [
        { label: L('Paino G = m·g', 'Weight G = m·g'), value: Gf, unit: 'N', si: true },
        { label: L('Normaalivoima N = G·cos α', 'Normal force N = G·cos α'), value: N, unit: 'N', si: true },
        { label: L('Tason suuntainen komponentti G·sin α', 'Downslope component G·sin α'), value: down, unit: 'N', si: true },
        { label: L('Suurin kitkavoima μ·N', 'Maximum friction μ·N'), value: fr, unit: 'N', si: true },
        { label: L('Voima ylös vetämiseen (tason suuntaan)', 'Force to pull up (parallel to slope)'), value: down + fr, unit: 'N', si: true, primary: true },
        { label: L('Voima paikallaan pitämiseen', 'Force to hold in place'), value: Math.max(0, down - fr), unit: 'N', si: true, primary: true },
        { label: L('Voima alas työntämiseen', 'Force to push down'), value: Math.max(0, fr - down), unit: 'N', si: true },
        { label: L('Kitkakulma ρ = arctan μ', 'Friction angle ρ = arctan μ'), value: rho, unit: '°', digits: 1 },
        { label: L('Pysyykö paikallaan itsestään?', 'Does it stay by itself?'), value: v.alpha <= rho ? L('Kyllä (α ≤ ρ)', 'Yes (α ≤ ρ)') : L('Ei (α > ρ)', 'No (α > ρ)') },
      ],
    };
  },
  info: [
    { type: 'formula', formula: 'N = m·g·cos α,  F_μ ≤ μ·N', where: [['g', '9,80665 m/s²']] },
    { type: 'formula', formula: 'F_ylös = m·g·(sin α + μ·cos α),  F_pito = m·g·(sin α − μ·cos α)', caption: L('Tason suuntainen voima', 'Force parallel to the slope') },
    { type: 'note', text: L('Kitkakerroin riippuu pintojen materiaaleista, puhtaudesta, voitelusta ja kosteudesta ja vaihtelee lähteestä toiseen paljon. Käytä mitattua tai valmistajan arvoa ja varmuusmarginaalia.', 'The coefficient of friction depends on the materials, cleanliness, lubrication and moisture of the surfaces and varies widely between sources. Use a measured or manufacturer’s value with a margin.') },
  ],
  sources: [L('Statiikan oppikirjat', 'Statics textbooks')],
  related: ['koysikitka', 'voimien-resultantti', 'rakentaminen/kaltevuus'],
};

const capstan: CalcEntry = {
  kind: 'calc',
  id: 'koysikitka',
  title: L('Köysikitka ja taljat', 'Rope friction and pulleys'),
  summary: L('Köysikitka (Eytelwein) pollarin tai rummun ympärillä ja taljan voimasuhde', 'Rope friction around a bollard or drum (capstan equation) and the force ratio of a tackle'),
  keywords: ['köysi', 'köysikitka', 'Eytelwein', 'pollari', 'talja', 'väkipyörä', 'pyörästö', 'capstan', 'rope', 'belt friction', 'pulley', 'block and tackle', 'mechanical advantage'],
  inputs: [
    { id: 'mode', label: L('Laskenta', 'Calculation'), type: 'select', choices: [{ value: 'capstan', label: L('Köysikitka', 'Rope friction') }, { value: 'tackle', label: L('Talja', 'Block and tackle') }] },
    { id: 'T1', label: L('Pitävä voima T1 (löysä puoli)', 'Holding force T1 (slack side)'), type: 'number', unit: 'N', default: 100, min: 0, visible: (v) => v.mode === 'capstan' },
    { id: 'mu', label: L('Kitkakerroin μ', 'Coefficient of friction μ'), type: 'number', default: 0.25, min: 0, visible: (v) => v.mode === 'capstan' },
    { id: 'turns', label: L('Kierroksia', 'Turns'), type: 'number', default: 2, min: 0, visible: (v) => v.mode === 'capstan', help: L('0,5 = 180°', '0.5 = 180°') },
    { id: 'load', label: L('Kuorman massa', 'Load mass'), type: 'number', unit: 'kg', default: 200, min: 0, visible: (v) => v.mode === 'tackle' },
    { id: 'n', label: L('Kantavia köysiosuuksia n', 'Supporting rope parts n'), type: 'number', default: 4, min: 1, max: 20, integer: true, visible: (v) => v.mode === 'tackle' },
    { id: 'eta', label: L('Hyötysuhde pyörää kohden η', 'Efficiency per sheave η'), type: 'number', default: 0.95, min: 0.5, max: 1, visible: (v) => v.mode === 'tackle', help: L('Tyypillisesti 0,9…0,98 laakeroinnista ja köydestä riippuen', 'Typically 0.9…0.98 depending on bearings and rope') },
  ],
  compute(v) {
    if (v.mode === 'capstan') {
      const theta = v.turns * 2 * Math.PI;
      const ratio = Math.exp(v.mu * theta);
      return {
        outputs: [
          { label: L('Pidettävä voima T2 = T1·e^(μθ)', 'Load that can be held T2 = T1·e^(μθ)'), value: v.T1 * ratio, unit: 'N', si: true, primary: true },
          { label: 'T2 / T1', value: ratio, digits: 2 },
          { label: L('Kietoutumiskulma θ', 'Wrap angle θ'), value: (theta * 180) / Math.PI, unit: '°', digits: 0 },
        ],
      };
    }
    const W = v.load * G_N;
    // n parts: rope runs over n sheaves; efficiency of the tackle η_t = (1 − ηⁿ) / (n·(1 − η))
    const etaT = v.eta === 1 ? 1 : (1 - v.eta ** v.n) / (v.n * (1 - v.eta));
    return {
      outputs: [
        { label: L('Vetovoima ilman häviöitä G / n', 'Pull without losses G / n'), value: W / v.n, unit: 'N', si: true },
        { label: L('Vetovoima häviöiden kanssa', 'Pull with losses'), value: W / (v.n * etaT), unit: 'N', si: true, primary: true },
        { label: L('Taljan hyötysuhde', 'Tackle efficiency'), value: etaT * 100, unit: '%', digits: 1 },
        { label: L('Köyttä vedettävä nostometriä kohden', 'Rope pulled per metre of lift'), value: v.n, unit: 'm' },
      ],
      warnings: [L('Nostoissa käytetään vain tarkastettuja, merkittyjä nostovälineitä ja niiden käyttörajoja (WLL).', 'Use only inspected, marked lifting gear for lifts and respect its working load limit (WLL).')],
    };
  },
  info: [
    { type: 'formula', formula: 'T2 = T1 · e^(μ·θ)', caption: L('Köysikitka (Eulerin–Eytelweinin kaava)', 'Capstan (Euler–Eytelwein) equation'), where: [['θ', L('kietoutumiskulma radiaaneina', 'wrap angle in radians')]] },
    { type: 'formula', formula: 'F = G / (n·η_t),  η_t = (1 − ηⁿ) / [n·(1 − η)]', caption: L('Talja, jossa n kantavaa köysiosuutta', 'Tackle with n supporting parts'), where: [['η', L('yhden pyörän hyötysuhde', 'efficiency of one sheave')]] },
    {
      type: 'table',
      head: [L('Järjestely', 'Arrangement'), L('Voimasuhde G/F (ihanteellinen)', 'Force ratio G/F (ideal)')],
      rows: [
        [L('Kiinteä pyörä', 'Fixed pulley'), 1],
        [L('Liikkuva pyörä', 'Movable pulley'), 2],
        [L('Talja, n kantavaa köysiosuutta', 'Tackle, n supporting parts'), 'n'],
        [L('Differentiaalitalja, pyörät R ja r', 'Differential pulley, wheels R and r'), '2R / (R − r)'],
      ],
    },
  ],
  sources: [L('Statiikan oppikirjat', 'Statics textbooks')],
  related: ['kalteva-taso', 'koneenosat/hihnan-pituus'],
};

const centroids: RefEntry = {
  kind: 'ref',
  id: 'painopisteet',
  title: L('Pintojen ja kappaleiden painopisteet', 'Centroids of areas and bodies'),
  summary: L('Painopisteen sijainti perusmuodoille ja yhdistetyille kuvioille', 'Centroid positions of basic shapes and composite figures'),
  keywords: ['painopiste', 'pintakeskiö', 'massakeskipiste', 'centroid', 'centre of gravity', 'centre of mass', 'kolmio', 'puoliympyrä', 'sektori'],
  blocks: [
    { type: 'formula', formula: 'y_c = Σ(Aᵢ·yᵢ) / ΣAᵢ,  z_c = Σ(Aᵢ·zᵢ) / ΣAᵢ', caption: L('Yhdistetty kuvio: aukot negatiivisina pinta-aloina', 'Composite figure: holes as negative areas') },
    {
      type: 'table',
      head: [L('Muoto', 'Shape'), L('Pinta-ala / tilavuus', 'Area / volume'), L('Painopisteen etäisyys', 'Centroid distance')],
      rows: [
        [L('Suorakaide b × h', 'Rectangle b × h'), 'b·h', L('h/2 sivusta', 'h/2 from an edge')],
        [L('Kolmio, korkeus h', 'Triangle, height h'), 'b·h/2', L('h/3 kannasta (mediaanien leikkauspiste)', 'h/3 from the base (intersection of medians)')],
        [L('Puoliympyrä r', 'Semicircle r'), 'π·r²/2', L('4r/(3π) ≈ 0,424r halkaisijasta', '4r/(3π) ≈ 0.424r from the diameter')],
        [L('Neljännesympyrä r', 'Quarter circle r'), 'π·r²/4', L('4r/(3π) kummastakin suorasta sivusta', '4r/(3π) from both straight edges')],
        [L('Ympyräsektori, puolikulma α', 'Circular sector, half angle α'), 'α·r²', L('2r·sin α / (3α) keskipisteestä', '2r·sin α / (3α) from the centre')],
        [L('Ympyräkaari (viiva), puolikulma α', 'Circular arc (line), half angle α'), '2α·r', L('r·sin α / α keskipisteestä', 'r·sin α / α from the centre')],
        [L('Puoliympyräkaari', 'Semicircular arc'), 'π·r', L('2r/π keskipisteestä', '2r/π from the centre')],
        [L('Paraabelin alue (puolikas), y = kx², 0…a', 'Parabolic spandrel area under y = kx², 0…a'), 'a·h/3', L('3a/4 kärjestä, 3h/10 kannasta', '3a/4 from the vertex, 3h/10 from the base')],
        [L('Kartio tai pyramidi (umpinainen)', 'Cone or pyramid (solid)'), 'A_pohja·h/3', L('h/4 pohjasta', 'h/4 from the base')],
        [L('Puolipallo (umpinainen)', 'Hemisphere (solid)'), '2π·r³/3', L('3r/8 tasopinnasta', '3r/8 from the flat face')],
        [L('Puolipallokuori (ohut)', 'Hemispherical shell (thin)'), '2π·r²', L('r/2 tasopinnasta', 'r/2 from the flat face')],
        [L('Kartiovaippa (ohut)', 'Conical shell (thin)'), 'π·r·s', L('h/3 pohjasta', 'h/3 from the base')],
      ],
    },
    { type: 'formula', formula: 'A = 2π·ȳ·s,  V = 2π·ȳ·A', caption: L('Pappuksen–Guldinin säännöt: pyörähdyspinta ja -kappale', 'Pappus–Guldinus theorems: surface and solid of revolution'), where: [['ȳ', L('viivan tai pinnan painopisteen etäisyys pyörähdysakselista', 'distance of the centroid of the line or area from the axis')], ['s', L('pyörähtävän viivan pituus', 'length of the rotating line')]] },
  ],
  sources: [L('Statiikan oppikirjat (esim. Meriam & Kraige)', 'Statics textbooks (e.g. Meriam & Kraige)')],
  related: ['poikkileikkaussuureet', 'poikkileikkauskaavat'],
};

export const statiikka: Section = {
  id: 'statiikka',
  title: L('Statiikka', 'Statics'),
  entries: [supports, resultant, incline, capstan, centroids],
};
