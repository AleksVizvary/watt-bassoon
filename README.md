# Watt Bassoon

Aplikacja do sprawdzania miksu energetycznego Wielkiej Brytanii, wyszukiwania najczystszego terminu ładowania i rezerwowania ładowarek.

**[Otwórz aplikację](https://watt-bassoon.onrender.com/)**

![Tryb ciemny](docs/presentation-dark-mode.png)

<details>
<summary>Tryb jasny</summary>

![Tryb jasny](docs/presentation-light-mode.png)

</details>

## Co można zrobić w aplikacji

1. Porównać miks energetyczny na dziś, jutro i pojutrze. Dzień z najwyższym udziałem czystej energii jest wyróżniony.
2. Wybrać długość ładowania od 1 do 6 godzin i znaleźć najczystsze okno w ciągu najbliższych 48 godzin.
3. Wybrać ładowarkę i sprawdzić jej dostępność.
4. Zaznaczyć kolejne półgodzinne kafelki, obejmujące od 1 do 6 pełnych godzin, i zapisać rezerwację. Termin można wybrać samodzielnie — nie musi pokrywać się z najczystszym oknem.
5. Otworzyć **Moje rezerwacje**, aby zobaczyć swoje terminy lub je anulować.

Godziny są wyświetlane w strefie `Europe/London`. Niepełne dni prognozy są oznaczone.

Poza wymaganiami zadania aplikacja ma responsywny układ i jasny lub ciemny motyw, wybierany zgodnie z ustawieniem systemu.

## Jak rozpoznawany jest użytkownik

Aplikacja nie wymaga logowania. Przy pierwszym wejściu przeglądarka generuje UUID i zapisuje go w `localStorage`. Identyfikator jest przesyłany przy tworzeniu, pobieraniu i anulowaniu rezerwacji.

Pozostaje zapisany po odświeżeniu strony i ponownym uruchomieniu przeglądarki, aż do wyczyszczenia danych witryny. Inna przeglądarka, profil lub urządzenie korzysta z osobnego identyfikatora. Wyczyszczenie danych nie usuwa rezerwacji z bazy, ale odbiera do nich dostęp z tej przeglądarki.

To prosty sposób przypisania rezerwacji do użytkownika bez zakładania konta. Nie zastępuje pełnego systemu uwierzytelniania.

## Technologie

- **Frontend:** React, TypeScript, Vite, Bootstrap i własne style CSS.
- **Backend:** Node.js 26, TypeScript, wbudowany serwer HTTP i biblioteka `pg`.
- **Baza danych:** PostgreSQL na Neon.
- **Wdrożenie:** Render Static Site i Web Service.
- **Testy:** Vitest, React Testing Library i wbudowany moduł testowy Node.js.
- **Dane energetyczne:** [Carbon Intensity API](https://carbonintensity.org.uk/).

## Struktura repozytorium

| Ścieżka | Zawartość |
| --- | --- |
| `frontend/src/components/` | Miks energii, planowanie ładowania, kalendarz, podsumowanie i okno rezerwacji |
| `frontend/src/pages/` | Dashboard i stan współdzielony przez komponenty |
| `frontend/src/api/` | Żądania do backendu |
| `frontend/src/utilities/` | Przeliczanie dat, obsługa kafelków, identyfikator użytkownika i komunikaty błędów |
| `frontend/src/types/` | Wspólne typy danych frontendu |
| `frontend/src/styles/` | Style aplikacji |
| `frontend/tests/` | Testy frontendu |
| `backend/src/` | Endpointy HTTP, obliczenia energetyczne i obsługa rezerwacji |
| `backend/db/` | Połączenie z bazą i skrypt inicjalizujący |
| `backend/tests/` | Testy backendu i odczytu bazy |
| `docs/` | Opisy błędów, diagramy, makieta i zrzuty ekranu |
| Główny `package.json` | Prettier oraz komendy uruchamiania i budowania frontendu |

Frontend i backend są niezależnymi pakietami npm. Każdy ma własny `package.json` i `package-lock.json`, dzięki czemu można je osobno instalować i wdrażać.

## Uruchomienie lokalne

Wymagane są Node.js 26, npm oraz baza PostgreSQL obsługująca połączenia SSL.

W głównym katalogu repozytorium:

```bash
npm ci
npm --prefix backend ci
npm --prefix frontend ci

cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Uzupełnij dane połączenia z bazą w `backend/.env`. Przykładowa konfiguracja frontendu wskazuje backend pod adresem `http://localhost:3000`. Pliki `.env` nie powinny trafiać do Gita.

Dla nowej bazy wykonaj skrypt `backend/db/init.sql`. Tworzy on tabele, ograniczenia i trzy przykładowe ładowarki.

Uruchom backend:

```bash
TZ=Europe/London node --env-file=backend/.env backend/src/server.ts
```

W drugim terminalu uruchom frontend:

```bash
npm --prefix frontend run dev
```

Otwórz adres podany przez Vite, zwykle `http://localhost:5173`.

## Najważniejsze decyzje w kodzie

- **Miks energetyczny:** średnie są liczone z dostępnych, poprawnych przedziałów półgodzinnych. Czysta energia obejmuje źródła `biomass`, `nuclear`, `hydro`, `wind` i `solar`.
- **Okno ładowania:** algorytm porównuje kolejne przedziały i wybiera okno z najwyższym średnim udziałem czystej energii. Uwzględnia przejście przez północ, pomija przeszłe i niepełne przedziały.
- **Rezerwacje:** backend sprawdza ładowarkę, identyfikator właściciela, przyszły początek i długość rezerwacji. PostgreSQL dodatkowo ogranicza czas do 1–6 pełnych godzin i blokuje nakładające się terminy tej samej ładowarki, również przy równoczesnych żądaniach.
- **Błędy:** użytkownik otrzymuje komunikat, a szczegóły trafiają do konsoli. Zachowanie aplikacji opisano w [scenariuszach błędów](docs/error-scenarios.md).

### Model danych

```mermaid
erDiagram
    charger ||--o{ reservation : ma
    charger {
        integer id PK
        text name
        text location
    }
    reservation {
        integer id PK
        integer charger_id FK
        text owner_token
        timestamptz start_time
        timestamptz end_time
    }
```

### Pobieranie własnych rezerwacji

![Przepływ pobierania rezerwacji](docs/diagrams/reservation-data-flow-diagram.png)

Backend filtruje rezerwacje po `owner_token`. Anulowanie wymaga podania ID rezerwacji i pasującego identyfikatora właściciela.

## Testy

W projekcie są **27 testów frontendu, 22 testy backendu i jeden test odczytu rzeczywistej bazy danych**.

- **Frontend:** wybór ładowarki, dostępność i ciągłość zaznaczenia w kalendarzu, wyszukiwanie okna, identyfikator użytkownika, lista rezerwacji i anulowanie.
- **Backend:** obliczanie okna, przejście przez północ, brakujące przedziały, niepoprawne żądania, właściciel rezerwacji, konflikty i CORS.
- **Baza danych:** odczyt ładowarek z PostgreSQL.

Największy nacisk położono na obliczenia i reguły rezerwacji. Błędy w tych miejscach mogłyby wskazać niewłaściwy termin lub dopuścić niepoprawny zapis.

Sprawdzenie typów i uruchomienie testów z głównego katalogu:

```bash
npm --prefix frontend run check
npm --prefix backend run check

npm --prefix frontend test
npm --prefix backend test

node --env-file=backend/.env --test backend/tests/database.test.ts
```

Jeden test backendu korzysta z rzeczywistego API energetycznego i wymaga dostępu do internetu. Test bazy wymaga poprawnych danych połączenia.

Zbudowanie frontendu:

```bash
npm run build
```

## Wdrożenie

Frontend i backend działają na Renderze, a baza PostgreSQL jest hostowana na Neon. Obie aplikacje korzystają z brancha `main`.

Adresy usług i dane połączenia z bazą są ustawiane przez zmienne środowiskowe. Ten sam kod można uruchomić lokalnie z konfiguracją w plikach `.env`.

## API

```text
GET    /api/chargers
GET    /api/energy-mix
GET    /api/cleanest-window?hours=3
GET    /api/reservations?chargerId=1
POST   /api/reservations
GET    /api/my-reservations
DELETE /api/my-reservations?id=1
```

Zapis rezerwacji wymaga pól `chargerId`, `ownerToken`, `start` i `end`. Daty muszą zawierać oznaczenie strefy czasowej. Pobieranie i anulowanie własnych rezerwacji korzysta z nagłówka `X-Owner-Token`.