// Jedyna wbudowana treść biologiczna: lekcja demonstracyjna. Ten sam obiekt jest przykładowym
// plikiem JSON do pobrania, więc przykład zawsze zgadza się z zaimplementowanym formatem.
import { ckeGuide, curriculum, planCredit } from "./plan";
import { SCHEMA_VERSION, type ImportFile } from "./types";

export const DEMO_FILE: ImportFile = {
  schemaVersion: SCHEMA_VERSION,
  lessons: [
    {
      id: "demo-transport-blonowy",
      moduleNumber: 0,
      moduleTitle: "Lekcja demonstracyjna",
      topic: "Transport przez błonę komórkową",
      order: 1,
      demo: true,
      requirements: [
        { id: "w1", text: "Opisuję budowę błony komórkowej zgodnie z modelem płynnej mozaiki." },
        {
          id: "w2",
          text: "Rozróżniam rodzaje transportu przez błony: dyfuzję prostą, dyfuzję ułatwioną, transport aktywny, endocytozę i egzocytozę.",
        },
        {
          id: "w3",
          text: "Wyjaśniam zjawisko osmozy i przewiduję zachowanie komórek w roztworach o różnym stężeniu.",
        },
      ],
      notes: [
        {
          heading: "Budowa błony komórkowej",
          body: "Błona komórkowa to dwuwarstwa fosfolipidów, w której zanurzone są białka. Hydrofilowe główki fosfolipidów skierowane są na zewnątrz, a hydrofobowe ogony do środka dwuwarstwy.",
          definitions: [
            {
              term: "Model płynnej mozaiki",
              definition:
                "Opis błony jako płynnej dwuwarstwy lipidowej, w której białka i lipidy mogą przemieszczać się w płaszczyźnie błony.",
            },
            {
              term: "Glikokaliks",
              definition:
                "Warstwa reszt cukrowych glikoprotein i glikolipidów po zewnętrznej stronie błony komórek zwierzęcych.",
            },
          ],
          keyPoints: [
            "Błona jest selektywnie przepuszczalna.",
            "Cholesterol stabilizuje płynność błon komórek zwierzęcych.",
          ],
        },
        {
          heading: "Transport bierny i aktywny",
          body: "Porównaj ruch cząsteczek obojętnych.\nTransport bierny | Transport aktywny\nZgodnie z gradientem stężeń | Wbrew gradientowi stężeń\nBez nakładu energii | Potrzebna energia, np. z ATP",
          examples: [
            "Dyfuzja prosta: tlen i dwutlenek węgla.",
            "Dyfuzja ułatwiona: glukoza przez białka nośnikowe, jony przez kanały jonowe.",
            "Transport aktywny: pompa sodowo-potasowa.",
          ],
          keyPoints: [
            "Pompa sodowo-potasowa usuwa z komórki 3 jony Na⁺ i wprowadza do niej 2 jony K⁺.",
          ],
        },
        {
          heading: "Osmoza",
          body: "Osmoza to przepływ netto wody przez błonę półprzepuszczalną z obszaru o wyższym potencjale wody do obszaru o niższym potencjale wody.",
          definitions: [
            {
              term: "Roztwór hipotoniczny",
              definition:
                "Roztwór o niższym stężeniu substancji osmotycznie czynnych niż wnętrze komórki.",
            },
            {
              term: "Roztwór hipertoniczny",
              definition:
                "Roztwór o wyższym stężeniu substancji osmotycznie czynnych niż wnętrze komórki.",
            },
          ],
          keyPoints: [
            "Komórka zwierzęca w roztworze hipotonicznym pęcznieje i może pęknąć.",
            "Komórka roślinna w roztworze hipertonicznym ulega plazmolizie.",
          ],
        },
      ],
      flashcards: [
        {
          id: "f1",
          requirementId: "w1",
          front: "Na czym polega model płynnej mozaiki?",
          back: "Błona to płynna dwuwarstwa fosfolipidów, w której białka i lipidy mogą się przemieszczać w płaszczyźnie błony.",
        },
        {
          id: "f2",
          requirementId: "w3",
          front: "Czym jest roztwór hipotoniczny?",
          back: "Na zewnątrz stężenie substancji osmotycznie czynnych jest **niższe** niż w komórce.\nWyższy potencjał wody na zewnątrz → Napływ wody do komórki",
        },
        {
          id: "f3",
          requirementId: "w3",
          front: "Co to jest turgor?",
          back: "Stan jędrności komórki roślinnej wynikający z nacisku protoplastu na ścianę komórkową.",
        },
        {
          id: "f4",
          requirementId: "w2",
          front: "Czym różni się transport aktywny od dyfuzji ułatwionej?",
          back: "Transport aktywny zachodzi wbrew gradientowi stężeń i wymaga energii; dyfuzja ułatwiona zachodzi zgodnie z gradientem i energii nie wymaga.",
        },
      ],
      quiz: [
        {
          id: "q1",
          requirementId: "w2",
          type: "single",
          question:
            "W którym procesie białko transportujące bezpośrednio wykorzystuje energię hydrolizy ATP?",
          options: [
            "Dyfuzja prosta",
            "Dyfuzja ułatwiona",
            "Osmoza",
            "Praca pompy sodowo-potasowej",
          ],
          correct: [3],
          explanation:
            "Pompa sodowo-potasowa zużywa ATP bezpośrednio (transport aktywny pierwotny). Transport aktywny wtórny korzysta z energii gradientu elektrochemicznego innej substancji.",
        },
        {
          id: "q2",
          requirementId: "w3",
          type: "single",
          question: "Komórkę roślinną umieszczono w roztworze hipertonicznym. Co zaobserwujemy?",
          options: ["Pęknięcie komórki", "Plazmolizę", "Wzrost turgoru", "Brak zmian"],
          correct: [1],
          explanation:
            "Woda wypływa z komórki do roztworu o wyższym stężeniu, protoplast kurczy się i odstaje od ściany komórkowej – to plazmoliza.",
        },
        {
          id: "q3",
          requirementId: "w2",
          type: "multiple",
          question:
            "Które cząsteczki przenikają przez dwuwarstwę lipidową na drodze dyfuzji prostej?",
          options: ["Tlen (O₂)", "Dwutlenek węgla (CO₂)", "Jony sodu (Na⁺)", "Glukoza"],
          correct: [0, 1],
          explanation:
            "Małe, niepolarne cząsteczki gazów przenikają bezpośrednio przez dwuwarstwę. Jony i glukoza potrzebują białek transportujących.",
        },
      ],
      trueFalse: [
        {
          id: "pf1",
          requirementId: "w2",
          statement:
            "Dyfuzja ułatwiona zachodzi zgodnie z gradientem stężeń i nie wymaga nakładu energii.",
          answer: true,
          explanation:
            "To rodzaj transportu biernego – wymaga białek kanałowych lub nośnikowych, ale nie energii.",
        },
        {
          id: "pf2",
          requirementId: "w2",
          statement:
            "Pompa sodowo-potasowa transportuje 3 jony K⁺ na zewnątrz komórki i 2 jony Na⁺ do jej wnętrza.",
          answer: false,
          explanation: "Jest odwrotnie: pompa usuwa z komórki 3 jony Na⁺ i wprowadza 2 jony K⁺.",
        },
        {
          id: "pf3",
          requirementId: "w1",
          statement: "Cholesterol jest składnikiem błon komórkowych zwierząt.",
          answer: true,
          explanation: "Cholesterol wbudowany między fosfolipidy stabilizuje płynność błony.",
        },
      ],
      matching: [
        {
          id: "d1",
          requirementId: "w2",
          title: "Połącz rodzaj transportu z jego opisem",
          pairs: [
            {
              left: "Dyfuzja prosta",
              right: "Przenikanie małych, niepolarnych cząsteczek bezpośrednio przez dwuwarstwę",
            },
            {
              left: "Dyfuzja ułatwiona",
              right: "Transport zgodny z gradientem z udziałem białek błonowych",
            },
            {
              left: "Transport aktywny",
              right: "Transport wbrew gradientowi stężeń z nakładem energii",
            },
            {
              left: "Endocytoza",
              right: "Pobieranie substancji w pęcherzykach tworzonych z błony",
            },
          ],
          explanation:
            "Kryteria podziału to kierunek względem gradientu stężeń, udział białek i nakład energii.",
        },
      ],
      memory: [
        {
          id: "m1",
          requirementId: "w3",
          title: "Pojęcia związane z transportem wody i wydzielaniem",
          pairs: [
            { term: "Osmoza", definition: "Dyfuzja wody przez błonę półprzepuszczalną" },
            { term: "Plazmoliza", definition: "Odstawanie protoplastu od ściany komórkowej" },
            { term: "Akwaporyny", definition: "Białka kanałowe ułatwiające transport wody" },
            {
              term: "Egzocytoza",
              definition: "Wydzielanie substancji przez fuzję pęcherzyka z błoną",
            },
          ],
        },
      ],
      ordering: [
        {
          id: "k1",
          requirementId: "w2",
          title: "Ułóż etapy działania pompy sodowo-potasowej",
          steps: [
            "3 jony Na⁺ przyłączają się do pompy od strony cytoplazmy",
            "ATP przekazuje pompie resztę fosforanową",
            "Pompa zmienia kształt i uwalnia jony Na⁺ na zewnątrz komórki",
            "2 jony K⁺ przyłączają się do pompy od strony zewnętrznej",
            "Reszta fosforanowa odłącza się od pompy",
            "Pompa wraca do kształtu wyjściowego i uwalnia jony K⁺ do cytoplazmy",
          ],
          explanation:
            "Fosforylacja pompy powoduje zmianę jej konformacji i wyrzut Na⁺, a defosforylacja – powrót do stanu wyjściowego i wprowadzenie K⁺.",
        },
      ],
      examTasks: [
        {
          id: "z1",
          requirementId: "w3",
          prompt:
            "Erytrocyty człowieka oraz komórki skórki liścia cebuli umieszczono w wodzie destylowanej. Erytrocyty uległy hemolizie, a komórki cebuli nie pękły. Wyjaśnij przyczynę różnicy w zachowaniu się obu rodzajów komórek.",
          modelAnswer:
            "Woda destylowana jest roztworem hipotonicznym względem wnętrza obu komórek, dlatego woda napływa do nich na drodze osmozy. Erytrocyty pękają, ponieważ otacza je tylko błona komórkowa. Komórki cebuli mają ścianę komórkową, która ogranicza zwiększanie objętości protoplastu i zapobiega pęknięciu.",
          maxPoints: 2,
          criteria: [
            "1 pkt – za wyjaśnienie, że woda napływa do komórek na drodze osmozy, ponieważ woda destylowana jest roztworem hipotonicznym.",
            "1 pkt – za wskazanie, że ściana komórkowa komórek roślinnych przeciwdziała pęknięciu, a erytrocyty jej nie mają.",
          ],
          explanation:
            "W odpowiedzi trzeba połączyć kierunek osmozy z różnicą w budowie komórek. Samo stwierdzenie, że komórka roślinna ma ścianę komórkową, bez odniesienia do napływu wody, nie wystarcza.",
        },
      ],
    },
  ],
};

export const SAMPLE_JSON = JSON.stringify(DEMO_FILE, null, 2);

const F = "```";

export const FORMAT_DOC = [
  "# Biolca – format importu lekcji (schemaVersion 1)",
  "",
  "Ten dokument opisuje plik JSON, który można zaimportować do aplikacji Biolca.",
  "Dołącz go do własnych notatek w wybranym czacie i poproś o przygotowanie lekcji dokładnie w tym formacie.",
  "",
  "## Zasady ogólne",
  planCredit,
  `Podstawa programowa biologii rozszerzonej: ${curriculum}#page=248`,
  `Informator CKE: ${ckeGuide}`,
  "- Korzystaj z własnych notatek i oficjalnych wymagań. Nie kopiuj oznaczenia demo. Nie używaj :: ani nazw właściwości Object.prototype w identyfikatorach.",
  "",
  '- Plik to jeden obiekt JSON: `{ "schemaVersion": 1, "lessons": [ ... ] }`.',
  "- `lessons` może zawierać jedną albo wiele lekcji.",
  "- Odpowiedź ma zawierać wyłącznie poprawny JSON, bez komentarzy.",
  "- Każda lekcja, każde wymaganie i każde ćwiczenie ma pole `id`. Identyfikatory lekcji muszą być unikalne w całej aplikacji, a identyfikatory wymagań i ćwiczeń – unikalne w obrębie lekcji.",
  "- Nie zmieniaj istniejących `id` przy poprawianiu lekcji: postępy są przypisane do identyfikatorów.",
  "- Żeby dodać nowe fiszki lub ćwiczenia do istniejącej lekcji, przygotuj plik z tym samym `id` lekcji i tylko nowymi elementami (z nowymi `id`), a przy imporcie wybierz „Dołącz nowe materiały”.",
  "- Wszystkie rodzaje ćwiczeń są opcjonalne. Pomiń pole albo podaj pustą listę, jeśli lekcja nie ma danego rodzaju.",
  "- `requirementId` jest opcjonalne w każdym ćwiczeniu i musi wskazywać `id` jednego z wymagań tej samej lekcji.",
  "",
  "## Pola lekcji",
  "",
  "| Pole | Typ | Wymagane | Opis |",
  "| --- | --- | --- | --- |",
  "| `id` | tekst | tak | Stały identyfikator lekcji, np. `m03-t02-mitoza`. |",
  "| `moduleNumber` | liczba lub tekst | tak | Numer modułu BIOPoli. |",
  "| `moduleTitle` | tekst | tak | Nazwa modułu BIOPoli. |",
  "| `topic` | tekst | tak | Nazwa tematu. |",
  "| `order` | liczba | nie | Kolejność tematu w module. Domyślnie kolejność w pliku. |",
  "| `demo` | true/false | nie | Oznaczenie lekcji demonstracyjnej. Zwykle pomijane. |",
  "| `requirements` | lista | nie | Wymagania: `{ id, text }`. |",
  "| `notes` | lista | nie | Sekcje notatek. |",
  "| `flashcards`, `quiz`, `trueFalse`, `matching`, `memory`, `ordering`, `examTasks` | listy | nie | Ćwiczenia opisane niżej. |",
  "",
  "## Notatki (`notes`)",
  "",
  "Każda sekcja: `heading` (wymagane), `body` (tekst), `definitions` (lista `{ term, definition }`), `examples` (lista tekstów), `keyPoints` (lista tekstów – najważniejsze informacje do matury).",
  "",
  "### Opcjonalne formatowanie w notatkach, fiszkach i wyjaśnieniach",
  "",
  "- Wyróżnij pojęcie przez `**pojęcie**`. Nie używaj HTML.",
  "- Schemat w osobnym wierszu, np. `DNA → mRNA → białko`. Używaj krótkich etapów.",
  "- Lista kroków w osobnych wierszach zaczynających się od `1. `, `2. ` lub `- `.",
  "- Porównanie w dwóch kolumnach, np. `Mitoza | Mejoza\\nJeden podział | Dwa podziały`. Zachowaj spacje wokół pionowej kreski. W JSON zapisuj nowy wiersz jako `\\n`.",
  "",
  "## Ćwiczenia",
  "",
  "- **`flashcards`**: `{ id, front, back, requirementId? }`",
  "- **`quiz`**: `{ id, question, type, options, correct, explanation, requirementId? }`",
  '  - `type`: `"single"` (jedna odpowiedź) albo `"multiple"` (kilka odpowiedzi).',
  "  - `options`: co najmniej 2 teksty.",
  "  - `correct`: lista numerów poprawnych odpowiedzi liczonych od 0, np. `[2]` albo `[0, 3]`.",
  "  - `explanation`: wymagane wyjaśnienie.",
  "- **`trueFalse`**: `{ id, statement, answer, explanation, requirementId? }` – `answer` to `true` albo `false`.",
  "- **`matching`**: `{ id, title, pairs, explanation?, requirementId? }` – `pairs` to co najmniej 2 obiekty `{ left, right }`.",
  "- **`memory`**: `{ id, title, pairs, requirementId? }` – `pairs` to co najmniej 2 obiekty `{ term, definition }`. Teksty powinny być krótkie.",
  "- **`ordering`**: `{ id, title, steps, explanation, requirementId? }` – `steps` to co najmniej 2 etapy podane we właściwej kolejności; aplikacja sama je miesza.",
  "- **`examTasks`**: `{ id, prompt, modelAnswer, maxPoints, criteria, explanation, requirementId? }`",
  "  - `maxPoints`: liczba całkowita od 1 do 1000.",
  "  - `criteria`: lista kryteriów przyznawania punktów (co najmniej jedno).",
  "",
  "## Kompletny przykład",
  "",
  `${F}json`,
  SAMPLE_JSON,
  F,
  "",
].join("\n");
