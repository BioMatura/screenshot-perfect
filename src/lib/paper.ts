import type { Paper } from "./types";
// Autorskie zadania Biolca. Kolejność jest identyfikatorem w zapisie arkusza nr 1.
export const questions: [string, string, string, string][] = [
  [
    "Badania",
    "Dwie grupy siewek rosły w tej samej temperaturze. Pierwszą podlewano wodą i oświetlano 12 h, drugą podlewano roztworem soli i oświetlano 8 h. Czy różnicę wzrostu można przypisać soli? Uzasadnij i popraw doświadczenie.",
    "Nie. Zmieniono też czas oświetlenia, który może wpływać na wzrost.",
    "Należy wyrównać oświetlenie obu grup i pozostawić jako zmienną tylko zasolenie.",
  ],
  [
    "Badania",
    "Na zdjęciu odcinek skali 10 µm ma 8 mm. Komórka ma na zdjęciu 36 mm. Oblicz jej rzeczywistą długość i powiększenie zdjęcia.",
    "Długość wynosi 36 / 8 × 10 µm = 45 µm.",
    "Powiększenie to 8000 µm / 10 µm = 800 razy.",
  ],
  [
    "Komórka",
    "Masa fragmentu ziemniaka w roztworze sacharozy spadła z 5,0 g do 4,4 g. Oblicz procentowy spadek i wyjaśnij kierunek ruchu wody.",
    "Ubytek to 0,6 / 5 × 100% = 12%.",
    "Woda przepłynęła osmotycznie przez błony do roztworu o niższym potencjale wody.",
  ],
  [
    "Komórka",
    "Porównaj powierzchnię przypadającą na jednostkę objętości dwóch sześciennych komórek o bokach 2 i 6 µm. Która ma korzystniejsze warunki wymiany i dlaczego?",
    "S/V = 6/a, więc odpowiednio 3 i 1 µm⁻¹.",
    "Mniejsza ma trzykrotnie więcej powierzchni wymiany na jednostkę objętości.",
  ],
  [
    "Komórka",
    "Komórka wydziela enzym białkowy. Podaj miejsce jego syntezy i wyjaśnij, jak po przejściu przez aparat Golgiego enzym trafia poza komórkę.",
    "Białko powstaje na rybosomach związanych z szorstką siateczką śródplazmatyczną.",
    "Pęcherzyk wydzielniczy łączy się z błoną komórkową i uwalnia enzym przez egzocytozę.",
  ],
  [
    "Metabolizm",
    "Po ogrzaniu enzymu do 95°C i schłodzeniu aktywność nie wróciła. Po schłodzeniu innej próbki do 4°C i ogrzaniu do 25°C wróciła. Wyjaśnij oba wyniki.",
    "Wysoka temperatura mogła trwale zmienić strukturę przestrzenną centrum aktywnego przez denaturację.",
    "Niska temperatura ograniczyła częstość skutecznych zderzeń bez trwałego uszkodzenia enzymu.",
  ],
  [
    "Metabolizm",
    "W świetle roślina wydziela netto 6 jednostek tlenu na godzinę, a w ciemności zużywa 2. Oblicz produkcję brutto w świetle. Podaj założenie o oddychaniu.",
    "Produkcja brutto to 6 + 2 = 8 jednostek tlenu na godzinę.",
    "Zakładamy jednakowe zużycie tlenu w oddychaniu w świetle i w ciemności oraz pomijamy inne źródła i straty.",
  ],
  [
    "Metabolizm",
    "W chloroplaście protony mogą swobodnie przechodzić przez błonę tylakoidu poza syntazą ATP. Wyjaśnij wpływ na syntezę ATP i cykl Calvina.",
    "Rozproszenie gradientu protonowego ogranicza napęd syntazy ATP i fotofosforylację.",
    "Niedobór ATP ogranicza m.in. regenerację RuBP, więc spowalnia cykl Calvina.",
  ],
  [
    "Metabolizm",
    "Drożdże w warunkach beztlenowych przekształcają aldehyd octowy w etanol. Wyjaśnij, jak ten etap umożliwia dalsze uzyskiwanie ATP.",
    "Redukcja aldehydu wiąże się z utlenieniem NADH do NAD⁺.",
    "Odtworzony NAD⁺ pozwala kontynuować glikolizę, która dostarcza ATP przez fosforylację substratową.",
  ],
  [
    "Różnorodność",
    "Wirus bez rybosomów ma gen kodujący białko kapsydu. Wyjaśnij, dlaczego jego wytworzenie wymaga gospodarza i dlaczego inhibitor syntezy ściany bakteryjnej nie blokuje bezpośrednio tego procesu.",
    "Translacja wirusowego mRNA wymaga rybosomów gospodarza.",
    "Synteza peptydoglikanu to inny proces niż translacja, a wirus nie buduje takiej ściany.",
  ],
  [
    "Różnorodność",
    "W poroście glon i grzyb tworzą wspólną plechę. Wskaż po jednym przykładzie korzyści każdego partnera wynikającej z ich sposobu odżywiania lub budowy.",
    "Grzyb otrzymuje związki organiczne wytworzone przez glon w fotosyntezie.",
    "Strzępki grzyba zatrzymują wodę i dostarczają ją glonowi.",
  ],
  [
    "Rośliny",
    "W czasie suszy roślina zamyka aparaty szparkowe. Wyjaśnij jedną korzyść i jeden koszt tej reakcji.",
    "Zmniejszenie dyfuzji pary wodnej z liścia ogranicza utratę wody.",
    "Słabsza dyfuzja CO₂ do liścia ogranicza fotosyntezę.",
  ],
  [
    "Rośliny",
    "Usunięto pierścień kory z łykiem, zachowując drewno pnia. Wyjaśnij gromadzenie cukrów nad raną i możliwość dalszego dopływu wody do liści.",
    "Przerwano transport asymilatów łykiem z liści do korzeni.",
    "Ciągłość drewna pozwala na dalszy transport wody z korzeni.",
  ],
  [
    "Rośliny",
    "Porównaj rolę wody zewnętrznej w zapłodnieniu paproci i sosny. Odnieś się do transportu gamet męskich.",
    "Ruchliwe plemniki paproci potrzebują warstwy wody, aby dopłynąć do rodni.",
    "U sosny komórki plemnikowe docierają do komórki jajowej dzięki łagiewce pyłkowej.",
  ],
  [
    "Zwierzęta",
    "Wyjaśnij, jak przeciwbieżny przepływ krwi i wody w skrzelach ryby sprzyja pobieraniu tlenu.",
    "Krew płynie przeciwnie do wody i na kolejnych odcinkach styka się z wodą o wyższym ciśnieniu parcjalnym tlenu niż we krwi.",
    "Utrzymanie gradientu umożliwia dyfuzję tlenu do krwi na całej długości powierzchni wymiany.",
  ],
  [
    "Człowiek",
    "Po biegu tętno wzrosło z 60 do 150/min, a objętość wyrzutowa z 70 do 100 ml. Oblicz obie pojemności minutowe serca w litrach na minutę.",
    "W spoczynku 60 × 70 ml = 4,2 l/min.",
    "Po biegu 150 × 100 ml = 15 l/min.",
  ],
  [
    "Człowiek",
    "Po odwodnieniu zwiększa się wydzielanie ADH. Wyjaśnij wpływ na kanaliki zbiorcze oraz objętość i stężenie moczu.",
    "ADH zwiększa liczbę akwaporyn w błonie od strony światła kanalika i zwiększa wchłanianie zwrotne wody.",
    "Powstaje mniej moczu o większym stężeniu substancji rozpuszczonych.",
  ],
  [
    "Człowiek",
    "W synapsie pobudzającej zablokowano napięciozależne kanały wapniowe zakończenia presynaptycznego. Wyjaśnij wpływ na uwalnianie neuroprzekaźnika i pobudzenie kolejnej komórki.",
    "Brak napływu jonów wapnia ogranicza fuzję pęcherzyków z błoną i wydzielanie przekaźnika.",
    "Mniej przekaźnika aktywuje receptory, więc maleje depolaryzacja komórki postsynaptycznej.",
  ],
  [
    "Człowiek",
    "Po ponownym kontakcie z tym samym antygenem poziom swoistych przeciwciał wzrósł szybciej. Podaj przyczynę i nazwij komórki wydzielające przeciwciała.",
    "Po pierwszym kontakcie pozostały swoiste limfocyty B pamięci, które szybko podejmują odpowiedź.",
    "Komórkami wydzielającymi przeciwciała są plazmocyty.",
  ],
  [
    "Człowiek",
    "Kosmki jelitowe uległy spłaszczeniu, mimo że enzymy trawienne działają prawidłowo. Wyjaśnij, dlaczego może wystąpić niedobór składników odżywczych.",
    "Spłaszczenie kosmków zmniejsza powierzchnię wchłaniania.",
    "Mniej produktów trawienia przechodzi w jednostce czasu do krwi lub limfy, mimo sprawnego rozkładu pokarmu.",
  ],
  [
    "Genetyka",
    "Nić matrycowa DNA ma sekwencję 3′–TAC GGA ACT–5′. Zapisz mRNA z końcami i podaj liczbę aminokwasów, jeżeli AUG rozpoczyna translację, a UGA ją kończy.",
    "mRNA ma sekwencję 5′–AUG CCU UGA–3′.",
    "Powstaną dwa aminokwasy w łańcuchu, ponieważ kodon stop nie koduje aminokwasu.",
  ],
  [
    "Genetyka",
    "W dwuniciowym DNA jest 2400 nukleotydów, z czego 30% to adenina. Ile jest nukleotydów z guaniną i ile par zasad zawiera cząsteczka?",
    "A i T stanowią po 30%, zatem G stanowi 20%, czyli 480 nukleotydów.",
    "Dwa nukleotydy tworzą parę, więc jest 1200 par zasad.",
  ],
  [
    "Genetyka",
    "Dwoje zdrowych nosicieli jednej choroby autosomalnej recesywnej ma zdrowe dziecko. Zapisz możliwe genotypy potomstwa i oblicz prawdopodobieństwo, że to dziecko jest nosicielem.",
    "Aa × Aa daje AA, Aa, Aa, aa w stosunku 1:2:1 dla trzech genotypów.",
    "Po wykluczeniu chorego aa wśród zdrowych nosiciele stanowią 2/3.",
  ],
  [
    "Genetyka",
    "W krzyżówce testowej AaBb × aabb uzyskano 420 AaBb, 430 aabb, 70 Aabb i 80 aaBb. Określ układ alleli u podwójnej heterozygoty i częstość rekombinacji.",
    "Najliczniejsze klasy rodzicielskie wskazują na układ AB/ab.",
    "Rekombinanty to 70 + 80 osobników na 1000, czyli 15%.",
  ],
  [
    "Genetyka",
    "Komórka 2n = 8 zakończyła replikację. Podaj liczbę chromosomów i chromatyd w metafazie mitozy oraz w jednej komórce po pierwszym podziale mejotycznym przed mejozą II.",
    "W metafazie mitozy jest 8 chromosomów i 16 chromatyd.",
    "Po mejozie I jest 4 chromosomy i 8 chromatyd, bo rozdzieliły się chromosomy homologiczne.",
  ],
  [
    "Ewolucja",
    "Przed zabiegiem część owadów miała dziedziczną odporność na środek owadobójczy. Wyjaśnij, jak wielokrotne zabiegi zmieniają częstość allelu odporności.",
    "Odporne osobniki częściej przeżywają zabieg i wydają potomstwo.",
    "Przekazują allel odporności potomkom, zwiększając jego częstość w kolejnych pokoleniach.",
  ],
  [
    "Ewolucja",
    "W populacji w równowadze Hardy’ego i Weinberga fenotyp recesywny występuje u 9% osobników. Oblicz częstość allelu recesywnego i heterozygot.",
    "q² = 0,09, więc q = 0,3.",
    "p = 0,7 i 2pq = 0,42, czyli 42%.",
  ],
  [
    "Ekologia",
    "Producenci zgromadzili w biomasie 12 000 kJ. Na każdy kolejny poziom przechodzi 10% energii. Oblicz energię dostępną dla konsumentów II rzędu i wyjaśnij jedną przyczynę strat.",
    "12 000 × 0,1 × 0,1 = 120 kJ.",
    "Część energii jest rozpraszana jako ciepło w wyniku procesów metabolicznych.",
  ],
  [
    "Ekologia",
    "Do jeziora spłynęły nawozy. Po zakwicie glonów nocą spadło stężenie tlenu. Wyjaśnij związek między dopływem biogenów, zakwitem i deficytem tlenu.",
    "Związki azotu i fosforu sprzyjają namnażaniu glonów.",
    "Oddychanie glonów i mikroorganizmów rozkładających martwą biomasę zużywa tlen, którego nocą nie uzupełnia fotosynteza.",
  ],
  [
    "Ekologia",
    "Oznakowano i wypuszczono 80 ryb. Po wymieszaniu populacji w drugiej próbie 100 ryb było 20 oznakowanych. Oszacuj liczebność populacji i podaj jedno założenie metody.",
    "80 / N = 20 / 100, więc N ≈ 400 ryb.",
    "Zakładamy np. że oznakowane i nieoznakowane ryby mają jednakową szansę złowienia.",
  ],
];
export function newPaper(now: number): Paper {
  return {
    end: now + 180 * 60000,
    index: 0,
    answers: questions.map(() => ""),
    scores: questions.map(() => -1),
    phase: "writing",
  };
}
export function closePaper(p: Paper): Paper {
  const scores = p.answers.map((a) => (a.trim() ? -1 : 0));
  const index = scores.indexOf(-1);
  return { ...p, scores, index: Math.max(index, 0), phase: index < 0 ? "result" : "grading" };
}
