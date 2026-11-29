/** Fundamental constants, Earth and solar system data, gravity by latitude. */
import type { CalcEntry, RefEntry, Section } from '../../kit/types';
import { L } from '../../kit/text';
import { rad } from './util';

const CODATA = L('CODATA 2018: E. Tiesinga ym., Rev. Mod. Phys. 93, 025010 (2021); NIST physics.nist.gov/constants', 'CODATA 2018: E. Tiesinga et al., Rev. Mod. Phys. 93, 025010 (2021); NIST physics.nist.gov/constants');
const EXACT = L('tarkka', 'exact');

const constants: RefEntry = {
  kind: 'ref',
  id: 'luonnonvakiot',
  title: L('Luonnonvakiot (CODATA 2018)', 'Fundamental constants (CODATA 2018)'),
  summary: L('Valon nopeus, Planckin vakio, alkeisvaraus, Boltzmannin ja Avogadron vakio, G, hiukkasten massat…', 'Speed of light, Planck constant, elementary charge, Boltzmann and Avogadro constants, G, particle masses…'),
  keywords: ['vakio', 'constant', 'CODATA', 'valon nopeus', 'speed of light', 'Planck', 'Boltzmann', 'Avogadro', 'gravitaatiovakio', 'gravitational constant', 'alkeisvaraus', 'elementary charge', 'elektronin massa', 'electron mass', 'protoni', 'proton', 'neutroni', 'neutron', 'kaasuvakio', 'gas constant', 'Faraday', 'Stefan-Boltzmann', 'Wien', 'Rydberg', 'hienorakennevakio', 'fine-structure', 'permittiivisyys', 'permittivity', 'permeabiliteetti', 'permeability'],
  blocks: [
    {
      type: 'paragraph',
      text: L(
        'Merkintä ”tarkka” tarkoittaa, että arvo on kiinnitetty SI-järjestelmän määritelmässä (2019) tai johdettu tarkoista vakioista. Muiden arvojen suluissa on standardiepävarmuus viimeisissä numeroissa.',
        '“Exact” means that the value is fixed by the definition of the SI (2019) or derived from exact constants. For the other values the standard uncertainty in the last digits is given in parentheses.',
      ),
    },
    {
      type: 'table',
      caption: L('Määrittelevät ja niistä johdetut vakiot', 'Defining constants and constants derived from them'),
      head: [L('Vakio', 'Constant'), L('Tunnus', 'Symbol'), L('Arvo', 'Value'), L('Yksikkö', 'Unit'), '']
      ,
      rows: [
        [L('valon nopeus tyhjiössä', 'speed of light in vacuum'), 'c', '299 792 458', 'm/s', EXACT],
        [L('Planckin vakio', 'Planck constant'), 'h', '6,626 070 15 × 10⁻³⁴', 'J·s', EXACT],
        [L('redusoitu Planckin vakio', 'reduced Planck constant'), 'ħ = h/2π', '1,054 571 817… × 10⁻³⁴', 'J·s', EXACT],
        [L('alkeisvaraus', 'elementary charge'), 'e', '1,602 176 634 × 10⁻¹⁹', 'C', EXACT],
        [L('Boltzmannin vakio', 'Boltzmann constant'), 'k, k_B', '1,380 649 × 10⁻²³', 'J/K', EXACT],
        [L('Avogadron vakio', 'Avogadro constant'), 'N_A', '6,022 140 76 × 10²³', '1/mol', EXACT],
        [L('moolinen kaasuvakio', 'molar gas constant'), 'R = N_A k', '8,314 462 618…', 'J/(mol·K)', EXACT],
        [L('Faradayn vakio', 'Faraday constant'), 'F = N_A e', '96 485,332 12…', 'C/mol', EXACT],
        [L('Stefanin–Boltzmannin vakio', 'Stefan–Boltzmann constant'), 'σ', '5,670 374 419… × 10⁻⁸', 'W/(m²·K⁴)', EXACT],
        [L('Wienin siirtymälain vakio', 'Wien displacement constant'), 'b', '2,897 771 955… × 10⁻³', 'm·K', EXACT],
        [L('ideaalikaasun moolitilavuus (273,15 K; 101,325 kPa)', 'molar volume of ideal gas (273.15 K, 101.325 kPa)'), 'V_m', '22,413 969 54… × 10⁻³', 'm³/mol', EXACT],
        [L('Josephsonin vakio', 'Josephson constant'), 'K_J = 2e/h', '483 597,848 4… × 10⁹', 'Hz/V', EXACT],
        [L('von Klitzingin vakio', 'von Klitzing constant'), 'R_K = h/e²', '25 812,807 45…', 'Ω', EXACT],
        [L('magneettivuon kvantti', 'magnetic flux quantum'), 'Φ₀ = h/2e', '2,067 833 848… × 10⁻¹⁵', 'Wb', EXACT],
        [L('elektronivoltti', 'electronvolt'), 'eV', '1,602 176 634 × 10⁻¹⁹', 'J', EXACT],
        [L('normaaliputoamiskiihtyvyys (sovittu)', 'standard acceleration of gravity (conventional)'), 'g_n', '9,806 65', 'm/s²', EXACT],
        [L('normaali-ilmakehän paine (sovittu)', 'standard atmosphere (conventional)'), 'atm', '101 325', 'Pa', EXACT],
      ],
    },
    {
      type: 'table',
      caption: L('Mitatut vakiot', 'Measured constants'),
      head: [L('Vakio', 'Constant'), L('Tunnus', 'Symbol'), L('Arvo', 'Value'), L('Yksikkö', 'Unit')],
      rows: [
        [L('gravitaatiovakio', 'Newtonian constant of gravitation'), 'G', '6,674 30(15) × 10⁻¹¹', 'm³/(kg·s²)'],
        [L('tyhjiön permeabiliteetti', 'vacuum magnetic permeability'), 'μ₀', '1,256 637 062 12(19) × 10⁻⁶', 'N/A²'],
        [L('tyhjiön permittiivisyys', 'vacuum electric permittivity'), 'ε₀', '8,854 187 8128(13) × 10⁻¹²', 'F/m'],
        [L('Coulombin vakio', 'Coulomb constant'), 'k_e = 1/(4πε₀)', '8,987 551 7923(14) × 10⁹', 'N·m²/C²'],
        [L('tyhjiön aaltoimpedanssi', 'characteristic impedance of vacuum'), 'Z₀', '376,730 313 668(57)', 'Ω'],
        [L('hienorakennevakio', 'fine-structure constant'), 'α', '7,297 352 5693(11) × 10⁻³', '1'],
        [L('hienorakennevakion käänteisluku', 'inverse fine-structure constant'), '1/α', '137,035 999 084(21)', '1'],
        [L('Rydbergin vakio', 'Rydberg constant'), 'R_∞', '10 973 731,568 160(21)', '1/m'],
        [L('Bohrin säde', 'Bohr radius'), 'a₀', '5,291 772 109 03(80) × 10⁻¹¹', 'm'],
        [L('Bohrin magnetoni', 'Bohr magneton'), 'μ_B', '9,274 010 0783(28) × 10⁻²⁴', 'J/T'],
        [L('elektronin massa', 'electron mass'), 'm_e', '9,109 383 7015(28) × 10⁻³¹', 'kg'],
        [L('elektronin lepoenergia', 'electron rest energy'), 'm_e c²', '0,510 998 950 00(15)', 'MeV'],
        [L('protonin massa', 'proton mass'), 'm_p', '1,672 621 923 69(51) × 10⁻²⁷', 'kg'],
        [L('protonin lepoenergia', 'proton rest energy'), 'm_p c²', '938,272 088 16(29)', 'MeV'],
        [L('neutronin massa', 'neutron mass'), 'm_n', '1,674 927 498 04(95) × 10⁻²⁷', 'kg'],
        [L('atomimassayksikkö', 'atomic mass constant'), 'm_u = 1 u', '1,660 539 066 60(50) × 10⁻²⁷', 'kg'],
        [L('atomimassayksikön energiavastine', 'atomic mass unit energy equivalent'), 'm_u c²', '931,494 102 42(28)', 'MeV'],
        [L('protonin ja elektronin massasuhde', 'proton–electron mass ratio'), 'm_p/m_e', '1836,152 673 43(11)', '1'],
        [L('elektronin Compton-aallonpituus', 'electron Compton wavelength'), 'λ_C', '2,426 310 238 67(73) × 10⁻¹²', 'm'],
        [L('klassinen elektronin säde', 'classical electron radius'), 'r_e', '2,817 940 3262(13) × 10⁻¹⁵', 'm'],
      ],
    },
  ],
  sources: [CODATA, L('BIPM: SI-esite, 9. painos', 'BIPM: SI Brochure, 9th edition')],
  related: ['si-perusyksikot', 'maa-ja-aurinkokunta'],
};

const earth: RefEntry = {
  kind: 'ref',
  id: 'maa-ja-aurinkokunta',
  title: L('Maa, Kuu, Aurinko ja planeetat', 'Earth, Moon, Sun and planets'),
  summary: L('Säteet, massat, gravitaatioparametrit, etäisyydet ja planeettojen perustiedot', 'Radii, masses, gravitational parameters, distances and basic planet data'),
  keywords: ['maapallo', 'earth', 'kuu', 'moon', 'aurinko', 'sun', 'planeetta', 'planet', 'säde', 'radius', 'massa', 'mass', 'GM', 'WGS84', 'aurinkovakio', 'solar constant', 'tähtitiede', 'astronomy', 'pakonopeus', 'escape velocity'],
  blocks: [
    {
      type: 'table',
      caption: L('Maa', 'Earth'),
      head: [L('Suure', 'Quantity'), L('Arvo', 'Value')],
      rows: [
        [L('ekvaattorisäde (WGS 84)', 'equatorial radius (WGS 84)'), '6 378 137 m'],
        [L('napasäde (WGS 84)', 'polar radius (WGS 84)'), '6 356 752,3 m'],
        [L('keskisäde', 'mean radius'), '6 371,0 km'],
        [L('litistyneisyys (WGS 84)', 'flattening (WGS 84)'), '1/298,257 223 563'],
        [L('gravitaatioparametri GM', 'gravitational parameter GM'), '3,986 004 418 × 10¹⁴ m³/s²'],
        [L('massa', 'mass'), '5,972 × 10²⁴ kg'],
        [L('keskitiheys', 'mean density'), '5513 kg/m³'],
        [L('pyörimisen kulmanopeus', 'angular velocity of rotation'), '7,292 115 × 10⁻⁵ rad/s'],
        [L('tähtivuorokausi', 'sidereal day'), '86 164,09 s'],
        [L('trooppinen vuosi', 'tropical year'), '365,242 19 d'],
        [L('pakonopeus pinnalta', 'escape velocity from the surface'), '11,19 km/s'],
        [L('keskietäisyys Auringosta', 'mean distance from the Sun'), '1 au = 149 597 870 700 m'],
      ],
    },
    {
      type: 'table',
      caption: L('Kuu ja Aurinko', 'Moon and Sun'),
      head: [L('Suure', 'Quantity'), L('Kuu', 'Moon'), L('Aurinko', 'Sun')],
      rows: [
        [L('keskisäde', 'mean radius'), '1737,4 km', '695 700 km'],
        [L('massa', 'mass'), '7,346 × 10²² kg', '1,9885 × 10³⁰ kg'],
        [L('gravitaatioparametri GM', 'gravitational parameter GM'), '4,904 87 × 10¹² m³/s²', '1,327 124 400 × 10²⁰ m³/s²'],
        [L('putoamiskiihtyvyys pinnalla', 'surface gravity'), '1,62 m/s²', '274 m/s²'],
        [L('keskietäisyys Maasta', 'mean distance from Earth'), '384 400 km', '1 au'],
        [L('kiertoaika', 'orbital period'), L('27,32 d (sideerinen)', '27.32 d (sidereal)'), '–'],
        [L('teho (luminositeetti)', 'luminosity'), '–', '3,828 × 10²⁶ W'],
        [L('efektiivinen pintalämpötila', 'effective surface temperature'), '–', '5772 K'],
      ],
      note: L('Aurinkovakio (säteilyteho Maan etäisyydellä ilmakehän ulkopuolella) on noin 1361 W/m².', 'The solar constant (irradiance at Earth’s distance outside the atmosphere) is about 1361 W/m².'),
    },
    {
      type: 'table',
      caption: L('Planeetat (pyöristettyjä arvoja)', 'Planets (rounded values)'),
      head: [L('Planeetta', 'Planet'), L('Keskietäisyys, au', 'Mean distance, au'), L('Kiertoaika, a', 'Orbital period, a'), L('Ekvaattorisäde, km', 'Equatorial radius, km'), L('Massa, Maa = 1', 'Mass, Earth = 1'), L('g pinnalla, m/s²', 'Surface g, m/s²')],
      rows: [
        [L('Merkurius', 'Mercury'), 0.387, 0.241, 2440, 0.0553, 3.7],
        [L('Venus', 'Venus'), 0.723, 0.615, 6052, 0.815, 8.87],
        [L('Maa', 'Earth'), 1.0, 1.0, 6378, 1, 9.81],
        [L('Mars', 'Mars'), 1.524, 1.881, 3396, 0.107, 3.71],
        [L('Jupiter', 'Jupiter'), 5.203, 11.86, 71492, 317.8, 24.8],
        [L('Saturnus', 'Saturn'), 9.54, 29.46, 60268, 95.2, 10.4],
        [L('Uranus', 'Uranus'), 19.19, 84.0, 25559, 14.5, 8.87],
        [L('Neptunus', 'Neptune'), 30.07, 164.8, 24764, 17.1, 11.2],
      ],
      note: L('Kaasuplaneettojen säde ja g on annettu 1 barin painetasolla.', 'For the gas giants radius and g are given at the 1 bar level.'),
    },
  ],
  sources: [
    L('NIMA TR8350.2: World Geodetic System 1984', 'NIMA TR8350.2: World Geodetic System 1984'),
    L('IAU 2015 Resolution B3 (Auringon nimellisarvot)', 'IAU 2015 Resolution B3 (nominal solar values)'),
    L('NASA Planetary Fact Sheets (nssdc.gsfc.nasa.gov)', 'NASA Planetary Fact Sheets (nssdc.gsfc.nasa.gov)'),
  ],
  related: ['putoamiskiihtyvyys', 'kiertorata', 'luonnonvakiot'],
};

const gravity: CalcEntry = {
  kind: 'calc',
  id: 'putoamiskiihtyvyys',
  title: L('Putoamiskiihtyvyys paikan mukaan', 'Gravity by location'),
  summary: L('Normaalipainovoima leveysasteen ja korkeuden funktiona (WGS 84)', 'Normal gravity as a function of latitude and height (WGS 84)'),
  keywords: ['g', 'painovoima', 'gravity', 'putoamiskiihtyvyys', 'leveysaste', 'latitude', 'korkeus', 'altitude', 'Somigliana', 'WGS84', 'normal gravity'],
  inputs: [
    { id: 'lat', label: L('Leveysaste', 'Latitude'), type: 'number', unit: '°', default: 60.17, min: -90, max: 90, help: L('Helsinki 60,17°, Oulu 65,0°, Rovaniemi 66,5°', 'Helsinki 60.17°, Oulu 65.0°, Rovaniemi 66.5°') },
    { id: 'h', label: L('Korkeus merenpinnasta', 'Height above sea level'), type: 'number', unit: 'm', default: 0, min: -500, max: 20000 },
  ],
  compute(v) {
    const s2 = Math.sin(rad(v.lat)) ** 2;
    const g0 = (9.7803253359 * (1 + 0.00193185265241 * s2)) / Math.sqrt(1 - 0.00669437999013 * s2);
    const g = g0 - 3.086e-6 * v.h;
    return {
      outputs: [
        { label: 'g', value: g, unit: 'm/s²', digits: 4, primary: true },
        { label: L('Merenpinnan tasolla', 'At sea level'), value: g0, unit: 'm/s²', digits: 5 },
        { label: L('Ero normaaliarvoon g_n', 'Difference from g_n'), value: ((g - 9.80665) / 9.80665) * 100, unit: '%', digits: 3 },
      ],
    };
  },
  info: [
    {
      type: 'formula',
      formula: 'g₀ = g_e · (1 + k · sin²φ) / √(1 − e² · sin²φ)',
      caption: L('Somiglianan kaava, WGS 84', 'Somigliana formula, WGS 84'),
      where: [
        ['g_e', L('9,780 325 3359 m/s² (ekvaattorilla)', '9.780 325 3359 m/s² (at the equator)')],
        ['k', '0,001 931 852 652 41'],
        ['e²', L('0,006 694 379 990 13 (ellipsoidin epäkeskisyyden neliö)', '0.006 694 379 990 13 (eccentricity squared)')],
        ['φ', L('maantieteellinen leveysaste', 'geodetic latitude')],
      ],
    },
    {
      type: 'formula',
      formula: 'g ≈ g₀ − 3,086 × 10⁻⁶ s⁻² · h',
      caption: L('Vapaa-ilmakorjaus', 'Free-air correction'),
      where: [['h', L('korkeus merenpinnasta, m', 'height above sea level, m')]],
    },
    {
      type: 'note',
      text: L(
        'Tulos on ellipsoidin normaalipainovoima. Todellinen paikallinen arvo poikkeaa siitä maankuoren tiheysvaihteluiden vuoksi tyypillisesti alle 0,01 %. Tarkkoihin punnituksiin käytetään mitattua paikallista arvoa.',
        'The result is the normal gravity of the ellipsoid. The real local value differs because of density variations in the crust, typically by less than 0.01 %. For precise weighing use the measured local value.',
      ),
    },
  ],
  sources: [L('NIMA TR8350.2: World Geodetic System 1984, luku 4', 'NIMA TR8350.2: World Geodetic System 1984, chapter 4')],
  related: ['maa-ja-aurinkokunta', 'standardi-ilmakeha', 'heilurit'],
};

export const vakiot: Section = {
  id: 'vakiot',
  title: L('Vakiot ja tähtitieteelliset tiedot', 'Constants and astronomical data'),
  entries: [constants, earth, gravity],
};
