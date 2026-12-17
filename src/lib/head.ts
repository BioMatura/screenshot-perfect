export const origin = "https://biomatura.vercel.app";
export const pages = {
  "/": [
    "Biolca – biologia rozszerzona do matury 2027",
    "Przygotuj się do matury rozszerzonej z biologii. Korzystaj z fiszek, quizów, zadań maturalnych, powtórek i minutnika skupienia. Ucz się także offline.",
  ],
  "/wymagania": [
    "Wymagania maturalne z biologii – Biolca",
    "Przeglądaj 169 tematów z czterech części podręcznika i sprawdzaj wiedzę krótkimi pytaniami. Zaznacz opanowane zagadnienia i znajdź tematy do powtórki.",
  ],
  "/filmy": [
    "Filmy do matury z biologii – Biolca",
    "Znajdź lekcje wideo i rozwiązania zadań według działów biologii. Przy filmach możesz zapisać własne notatki.",
  ],
  "/skupienie": [
    "Minutnik do nauki – Biolca",
    "Zaplanuj sesję skupienia od 1 do 120 minut. Wybierz drzewko, ustaw czas nauki i dźwięk zegara.",
  ],
  "/lekcje": ["Lekcje – Biolca", "Lekcje i tematy zapisane w tej przeglądarce."],
  "/lekcja": ["Lekcja – Biolca", "Notatki, wymagania i ćwiczenia wybranej lekcji."],
  "/cwiczenia": ["Ćwiczenia – Biolca", "Sesja ćwiczeń z biologii."],
  "/import": ["Import – Biolca", "Import lekcji JSON i kopii zapasowej."],
  "/powtorki": ["Powtórki – Biolca", "Zadania zaplanowane do powtórki i poprawa błędów."],
  "/postepy": ["Postępy – Biolca", "Podsumowanie wyników nauki na tym urządzeniu."],
} as const;
export type Page = keyof typeof pages;
export const publicPaths: Page[] = ["/", "/wymagania", "/filmy", "/skupienie"];
export function pageHead(path: Page) {
  const [title, description] = pages[path];
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { name: "robots", content: publicPaths.includes(path) ? "index,follow" : "noindex" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: origin + path },
      { property: "og:image", content: origin + "/biolca-0.png" },
    ],
    links: [{ rel: "canonical", href: origin + path }],
  };
}
