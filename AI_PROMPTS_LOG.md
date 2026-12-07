# Dziennik pracy z agentem AI (Spec-Driven Development)

Ten plik dokumentuje, jak pracowałem z agentem AI (Claude Code / Cursor): najpierw specyfikacja, potem małe zadania z kontekstem, przegląd kodu, wyłapanie błędów i testy.

## Krok 1: Typy i szkielet silnika na podstawie specyfikacji
- **Kontekst podany agentowi:** `SPECIFICATION.md` (sekcje 1–3).
- **Zadanie:** Utwórz `src/types.ts` oraz szkielet `src/approvalEngine.ts` z klasą `OrderValidationError` i funkcja `evaluateOrderApproval`.
- **Weryfikacja:** Sprawdziłem typy i nazwy pól pod kątem spójności ze specyfikacją.

## Krok 2: Wykryty błąd w logice `MANAGER` i budżetu (Code Review)
- **Co wygenerował agent:** W pierwszej wersji agent traktował rolę `MANAGER` tak, jakby zawsze zwracała `APPROVED` dla kwot mieszczących się w budżecie, ignorując `singleOrderLimitCents` managera z punktu 2 i scenariusza 4 specyfikacji. Ponadto przy `allowBudgetOverride: true` dla `BUYER` nie sprawdzał, czy nadpisanie budżetu jest zarezerwowane dla `MANAGER`.
- **Moja poprawka:** Poprawiłem logikę w `src/approvalEngine.ts` tak, aby `MANAGER` również podlegał `singleOrderLimitCents` (powyżej limitu trafia do `PENDING_MANAGER_APPROVAL` z `EXCEEDS_MANAGER_LIMIT`), a `allowBudgetOverride` działało wyłącznie dla roli `MANAGER` do `managerOverrideCapCents`.

## Krok 3: Testy brzegowe i walidacja liczb całkowitych
- **Zadanie:** Dopisz testy jednostkowe w `src/approvalEngine.test.ts` pokrywające wszystkie 6 scenariuszy ze specyfikacji oraz przypadki ułamkowych kwot (`10.5` grosza) i równości z limitem.
- **Weryfikacja:** Uruchomiłem `npm run typecheck`, `npm test` oraz `npm run build` – wszystkie przechodzą.
