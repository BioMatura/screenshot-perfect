# Biolca

Prywatny zeszyt do biologii rozszerzonej. Widoki React, TypeScript, Tailwind i TanStack Router działają w przeglądarce. Aplikacja nie wymaga kont, serwera aplikacyjnego, kluczy ani usług AI.

## Uruchomienie

Użyj Node.js 24 i wykonaj `npm install`, a potem `npm run dev`. Polecenie `npm run build` tworzy statyczny katalog `dist`. Umieść jego zawartość w katalogu głównym hostingu HTTPS. Nawigacja używa fragmentu adresu po znaku #. Starsze pliki szablonu TanStack Start nie uczestniczą w kompilacji aplikacji. Testy uruchom przez `npm test`, a typy sprawdź po kompilacji poleceniem `npx tsc --noEmit`.

Na iPhonie otwórz stronę w Safari, wybierz Udostępnij i Dodaj do ekranu początkowego. Po pierwszym uruchomieniu online sprawdź w ustawieniach, czy wersja produkcyjna jest gotowa do pracy offline. Po pobraniu aktualizacji odśwież stronę startową. Jeśli widzisz starszą wersję, otwórz online /start.html na tym samym urządzeniu i w tej samej przeglądarce. Usunięcie danych witryny może usunąć również materiały, dlatego pobieraj kopie zapasowe.

Adres kanoniczny, metadane udostępniania i dane strukturalne w `index.html` oraz `public/robots.txt` i `public/sitemap.xml` wskazują na biomatura.vercel.app. Zmień je po przejściu na własną domenę.

## Nauka

1. Otwórz lekcję demonstracyjną albo wybierz **Importuj materiały**. Pobierz przykład JSON i dokumentację z tej samej sekcji. Podział na moduły i części według @biopola_matura. Korzystaj z własnych notatek, [podstawy programowej](https://dziennikustaw.gov.pl/D2024000101901.pdf#page=248) i [informatora CKE](https://bip.cke.gov.pl/attachments/download/9998).
2. Wklej JSON lub wybierz plik. Do aktualizacji używaj stałych ID lekcji i ćwiczeń. Dołączanie zachowa pominięte ćwiczenia. Zastąpienie usunie pominięte elementy wraz z ich wynikami.
3. Zaznaczaj opanowane wymagania i samodzielnie oznaczaj ukończone lekcje. Usuń demo, jeśli nie chcesz go w wynikach. Seria obejmuje dni z rozwiązanymi ćwiczeniami. Ocena zadania otwartego zapisuje punkty, wpisany tekst pozostaje tylko na ekranie ćwiczenia.
4. Regularnie pobieraj kopię w sekcji importu. Dane są lokalne dla bieżącego adresu i profilu przeglądarki. Przy zmianie urządzenia lub przejściu do aplikacji z ekranu początkowego użyj kopii. Przywracanie zastępuje cały stan. Plik zawiera Twoje dane, przechowuj go prywatnie.

## Dźwięk zegara

[Loopable Ticking Clock, OwlStorm](https://freesound.org/people/OwlStorm/sounds/212181/) · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Dwa odgłosy z nagrania zegara ściennego skrócono do 80 ms, złagodzono ich brzmienie i zapisano w mono 24 kHz. Aplikacja odtwarza je naprzemiennie lokalnie.
