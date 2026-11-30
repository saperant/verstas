# TODO

Tiedossa olevat puutteet ja jatkokehitys. Kaikessa: PWA- ja offline-toiminta
(service worker, esivälimuisti, asennettavuus) ei saa rikkoutua – tarkista
`npm run build && npm run preview` ja lentokonetila jokaisen rakennemuutoksen jälkeen.

## Sovellus ja runko

- [ ] **Paketin koko**: pääpaketti on 1,47 MB (519 kB gzip). Lataa aihealueet
      erillisinä paloina (dynaaminen `import()`), mutta niin, että kaikki palat
      ovat edelleen workboxin esivälimuistissa (`globPatterns` kattaa `*.js`) ja
      haku toimii offline (hakuindeksi erikseen tai kaikki palat ladataan taustalla).
- [ ] **Kuvake ja ulkoasu**: `public/icon.svg`, PWA-kuvakkeet ja teemaväri ovat
      yhä woodcalcin puuaiheisia. Uusi kuvake Verstaalle.
- [ ] **Nimi**: "Verstas" on työnimi (`src/ui/app.ts` `APP_NAME`, manifesti,
      `index.html`, `package.json`).
- [ ] **Desimaalit tekstisoluissa**: osa sisällöstä tekee suomen/englannin
      desimaalimerkin käsin (`dec()`-apufunktiot domainien `util.ts`:ssä,
      `lvi/common.ts` `size()`). Yhteinen apufunktio `src/kit/format.ts`:iin ja
      vanhat käyttöön.
- [ ] **Kaavat ja yksiköt**: `formula`-lohko ja `unit` hyväksyvät nyt `L(…)`:n,
      mutta sisältöä kirjoitettiin ennen tätä: kaavojen luvuissa on desimaalipilkku
      myös englanniksi, ja "kpl/pcs"-tyyppisiä yksiköitä on siirretty otsikoihin tai
      huomautuksiin. Käy läpi ja korjaa.
- [ ] **Tekstit SVG-kuvissa** eivät ole käännettäviä (kuvissa numerot, selitys
      kuvatekstissä). Harkitse `figure`-lohkoon käännettäviä tekstejä.
- [ ] **Monirivinen syöte**: U-arvo, tilastot, matriisit jne. käyttävät yhtä
      tekstikenttää. Taulukkomuotoinen syöte (rivejä voi lisätä) olisi selkeämpi.
- [ ] **Lausekkeet numerokenttiin**: `matematiikka/util.ts`:n turvallinen
      lausekejäsennin (pi, sqrt, 2*3…) yleiseksi numerokenttien ominaisuudeksi.
- [ ] **Profiilivalinnat**: yhteinen apufunktio teräsprofiilin valinnalle
      (`teraprofiili`, `nurjahdus-ec3` toteuttavat omansa).
- [ ] **Puhelintestaus**: testaa oikealla Android- ja iOS-laitteella
      (asennus, offline, päivitysilmoitus, näppäimistöt, pieni näyttö).
- [ ] **Tulostus/vienti**: laskurin tuloksen tulostus tai PDF/teksti-vienti.
- [ ] **Jaettavat linkit**: laskurin syötteet URL:iin, jotta laskun voi jakaa.
- [ ] Haun parannus: synonyymit, kirjoitusvirheiden sieto, osumien korostus.
- [ ] Testikattavuus: `tests/content.test.ts` vaatii nyt, että jokaisessa
      taulukollisessa merkinnässä on lähdeviitteet (`sources`), jokaisessa
      laskurissa kaava (`info`-lohko) ja että laskurien oletustulokset ovat
      äärellisiä. Domain-testit (`tests/content-<domain>.test.ts`) tarkistavat
      laskurit tunnetuilla arvoilla – uusia laskureita lisättäessä myös niille
      kirjoitetaan tunnetut-arvot-testit.

## Sisältö: pois jätetyt (epävarmat) arvot

### Kemia ja materiaalit
- [ ] Pb:n ja osan lantanoideista Pauling-elektronegatiivisuus; Am→.
- [ ] Alkuaineiden tiheydet: B, C, P, Tc, Po, useimmat aktinoidit.
- [ ] Kiehumispisteet: Y, Zr, W, Os, Ir, Au ym.
- [ ] Atomipainot Lr (Z = 103) →; moolimassalaskuri hylkää nämä.
- [ ] Cr₂O₇²⁻-potentiaali, HNO₂ pKa, Al(OH)₃/Zn(OH)₂/CaF₂/sulfidien Ksp,
      NaNO₃-liukoisuus, Ca(OH)₂- ja CO₂-liukoisuuspisteitä.
- [ ] EN 338: fc,90,k ≥ C27, luokat C20/C45/C50; liimapuun GLc-luokat.
- [ ] S420/S460 tarkat paksuusportaat; 30CrNiMo8, 25CrMo4; kupariseosten
      lujuudet; PVC:n ominaislämpö.

### Fysiikka
- [ ] Keskimääräinen vuosiannos Suomessa (STUKin uusin arvo).
- [ ] Metallien kiehumispisteet, vesihöyryn lämpökapasiteetti, irrotustyöt.

### Statiikka, koneenosat, koneistus
- [ ] UPN-profiilit (kaltevat laipat).
- [ ] Rullaketjujen murtokuormat, laakerien kantavuusluvut.
- [ ] Numeroporat #61–80.
- [ ] ISO 286: kirjaimet a, b, j, t–zc; K/M/N laajemmat IT-asteet.

### Hitsaus ja LVI
- [ ] Normivirtaamat: urinaalit, huuhteluventtiilit, letkuventtiilit,
      minimivirtaamat (asetus 1047/2017).
- [ ] Asetus 1009/2017: ulkoilmavirrat per henkilö / m².
- [ ] LTO-hyötysuhdevaatimus (1010/2017), asumisterveysasetuksen vesilämpötilat.
- [ ] Sprinkleri- ja sammutusvesi.
- [ ] S420/S460 pienahitsin lujuudessa; esikuumennus menetelmä A;
      volframielektrodien virta-alueet; ISO 5817 -raja-arvot; HTP-arvot.

### Sähkö ja elektroniikka
- [ ] Kaapelin mitoitus: asennustavat E ja F (IEC 60364-5-52 B.52.10–13),
      D1 kahdella kuormitetulla johtimella, alumiini A1/A2/B1;
      ryhmittely maassa (B.52.18–19); SFS 6000:n suomalaiset maaolosuhteet.
- [ ] gG-sulakkeiden 0,4 s / 5 s toimintavirrat (nyt käyttäjä syöttää Ia).
- [ ] Värikoodi: oranssin/keltaisen/harmaan toleranssit, mustan/vihreän/harmaan
      lämpötilakertoimet.
- [ ] Vanhat suomalaiset johdinvärit.
- [ ] EN 12464-1:2021 valaistusvoimakkuudet (nyt 2011).

### Rakentaminen
- [ ] Portaiden nousu-/etenemärajat porrastyypeittäin ja vapaa korkeus
      (asetus 1007/2017).
- [ ] Kaidekorkeuksien tarkat säännöt.
- [ ] Katemateriaalien minimikaltevuudet.
- [ ] Yleisimmät naulakoot taulukkona.
- [ ] Verhousprofiilien (UYL, UYV, UTV, UTS) tarkat mitat.
- [ ] Lumikuorman vyöhykkeet paikkakunnittain.

## Sisältö: tarkistettavat (merkitty tyypillisiksi)

- [ ] Turvallisuuskriittiset laskurit asiantuntijan tarkistettaviksi:
      kaapelin mitoitus (SFS 6000-5-52), poiskytkentäehto, ISO 286 -sovitteet,
      kiristysmomentit (VDI 2230), esikuumennus (EN 1011-2), pienahitsin lujuus,
      lumikuorma, nurjahdus EC3, U-arvo.
- [ ] Tyypilliset arvot: lastuamisarvot ja kc1.1, asennuskorkeudet, menekit
      (tasoite, laasti, liima, vedeneristys), hukkaprosentit, kovuusmuunnokset,
      muovien ominaisuudet, polttoaineiden lämpöarvot, glykolien jäätymispisteet,
      hitsausvirrat ja kaasuvirtaukset, moottorien virrat, aurinkosähkön tuotto.
- [ ] Kuvatut piirrosmerkit (hätävalaisin, palovaroitin, lämmitin, pistorasiat)
      vastaamaan SFS-EN 60617 / suomalaista asennuspiirustuskäytäntöä.

## Sisältö: laajennukset

- [x] Hydrauliikka ja pneumatiikka (sylinteri, putken painehäviö, pumppu,
      paineakku, ilmankulutus) – oma aihealue `hydrauliikka`.
- [x] Automaatio (4–20 mA, Pt100/NTC, pulssivirtaus) ja mittaustekniikka
      (yhdistetty epävarmuus GUM) – oma aihealue `automaatio`.
- [x] Akustiikka rakennuksissa (huonemoodit, RT60, äänitaso, kaiutinkaapeli) –
      oma aihealue `akustiikka`.
- [x] Harrastus/ammattialueita lisää: radioamatöörit, 3D-tulostus, ajoneuvot ja
      pyörät, veneily, puutarha ja metsä, elintarvikkeet sekä yleinen
      vaihtoehtojen vertailutyökalu (`vertaa`).
- [ ] Taulukkokirjan laajuisia aiheita, jotka puuttuvat edelleen: tietoliikenne,
      palotekniikka, maa- ja pohjarakennus, tekninen piirustus (toleranssimerkinnät
      ISO 1101, pinnanmerkinnät).
- [ ] Ristiinlinkitys aihealueiden välillä (esim. kemia/ideaalikaasu ↔
      fysiikka/ideaalikaasu, kemia/vakiot ↔ fysiikka/luonnonvakiot).
