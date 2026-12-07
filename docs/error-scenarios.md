# Sytuacje błędów i komunikaty

## Termin ładowarki jest zajęty

**Komunikat:** „Ten termin jest już zajęty.”

Backend zwraca status 409. Rezerwacja nie zostaje utworzona. Wybrany termin pozostaje zaznaczony; kalendarz nie odświeża się automatycznie po konflikcie.

## Nie wybrano ładowarki

W podsumowaniu widnieje „Ładowarka: nie wybrano”.

Kafelki kalendarza i przycisk „Zarezerwuj” są nieaktywne. Nie pojawia się osobny alert.

## Nie wybrano poprawnej długości rezerwacji

**Komunikat:** „Wybierz zakres od 1 do 6 pełnych godzin.”

Przycisk „Zarezerwuj” jest nieaktywny, dopóki wybrany zakres nie obejmuje od 2 do 12 kafelków w parzystej liczbie. Kalendarz pozwala wybierać tylko sąsiadujące kafelki.

## Wybrany termin już minął

Przeszłe kafelki są nieaktywne. Jeśli termin minie już po zaznaczeniu, backend ponownie sprawdza datę i odrzuca zapis ze statusem 400.

Frontend pokazuje wtedy ogólny komunikat o niepotwierdzonej rezerwacji opisany poniżej.

## Nie udało się potwierdzić rezerwacji

**Komunikat:** „Nie udało się potwierdzić rezerwacji. Sprawdź swoje rezerwacje.”

Ten komunikat obejmuje błędy zapisu inne niż konflikt terminu. Jeśli odpowiedź serwera nie dotarła, rezerwacja mogła zostać zapisana. Przed ponowieniem próby należy sprawdzić „Moje rezerwacje”.

## Nie udało się pobrać rezerwacji

**Komunikat:** „Nie udało się pobrać rezerwacji.”

Komunikat pojawia się w alercie i w oknie „Moje rezerwacje”. Błąd pobierania nie jest przedstawiany jako pusta lista. „Brak rezerwacji.” pojawia się tylko po poprawnym pobraniu pustej listy.

## Nie udało się anulować rezerwacji

**Komunikat:** „Nie udało się potwierdzić anulowania. Sprawdź listę.”

Aplikacja ponawia pobranie listy i odświeża kalendarz także po niepotwierdzonym anulowaniu. Przycisk anulowania jest nieaktywny do zakończenia tych operacji.

## Nie udało się pobrać ładowarek lub zajętych terminów

**Komunikaty:** „Nie udało się pobrać ładowarek.” lub „Nie udało się pobrać zajętych terminów.”

Bez listy ładowarek nie można wybrać punktu. Bez poprawnie pobranej dostępności kafelki kalendarza pozostają nieaktywne.

## Dane o energii są niedostępne

**Komunikaty:** „Nie udało się pobrać miksu energii.” lub „Nie udało się znaleźć najczystszego okna.”

Błąd miksu pojawia się również w jego sekcji. Użytkownik nadal może ręcznie wybrać termin, jeśli pobrano ładowarki i ich dostępność.

## Prognoza jest niepełna

**Komunikat:** „Niepełne dane: X/Y przedziałów.”

X oznacza liczbę dostępnych, poprawnych przedziałów, a Y liczbę oczekiwaną dla danego dnia. Średni miks i najczystszy dzień są wyznaczane z dostępnych danych, także dla niepełnych dni. Przy braku danych udział czystej energii ma opis „brak danych”.

Najczystsze okno jest wyznaczane tylko z kompletnych, kolejnych przedziałów w przyszłości. Jeśli takie okno nie istnieje:

**Komunikat:** „Nie znaleziono pełnego okna w dostępnych danych.”

Użytkownik nadal może wybrać własny termin.
