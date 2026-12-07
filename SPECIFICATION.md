# Specyfikacja: B2B Order Approval Engine

## 1. Cel biznesowy
W handlu B2B zamówienia często składają pracownicy działów (np. zakupy, utrzymanie ruchu), którzy nie zawsze mają uprawnienia do samodzielnego zatwierdzenia większych wydatków. Silnik ma ocenić zamówienie B2B i zwrócić jednoznaczną decyzję:
- `APPROVED` – zamówienie może iść od razu do realizacji,
- `PENDING_MANAGER_APPROVAL` – zamówienie wymaga akceptacji przełożonego (`MANAGER`),
- `REJECTED` – zamówienie narusza twarde zasady (np. brak środków/limitu lub niepoprawne dane).

## 2. Model danych i reguły
- Kwoty podajemy w groszach/centach (`number`, liczba całkowita >= 0), aby uniknąć błędów zmiennoprzecinkowych.
- Role użytkownika:
  - `BUYER`: może samodzielnie zatwierdzić zamówienie tylko do wysokości swojego limitu jednorazowego (`singleOrderLimit`) ORAZ pod warunkiem, że kwota nie przekracza dostępnego budżetu firmy/działu (`remainingBudget`). Jeśli przekracza `singleOrderLimit`, ale mieści się w `remainingBudget` -> `PENDING_MANAGER_APPROVAL`.
  - `MANAGER`: może samodzielnie zatwierdzić zamówienie do wysokości `singleOrderLimit` (lub `maxApprovalLimit`), pod warunkiem że mieści się w `remainingBudget`.
- Jeśli kwota zamówienia przekracza `remainingBudget` (dla dowolnej roli):
  - jeśli `allowBudgetOverride === true` oraz rola to `MANAGER` i kwota <= `managerOverrideCap` -> `PENDING_MANAGER_APPROVAL` z powodem `BUDGET_OVERRIDE_REQUIRED`,
  - w przeciwnym razie -> `REJECTED` z powodem `INSUFFICIENT_BUDGET`.

## 3. Walidacja wejścia
- `orderTotalCents` musi być liczbą całkowitą > 0. W przeciwnym razie rzuć `OrderValidationError`.
- `remainingBudgetCents` oraz `singleOrderLimitCents` muszą być liczbami całkowitymi >= 0. W przeciwnym razie rzuć `OrderValidationError`.

## 4. Scenariusze testowe (Acceptance Criteria)
1. `BUYER` składa zamówienie poniżej `singleOrderLimitCents` i poniżej `remainingBudgetCents` -> `APPROVED` (`AUTO_APPROVED`).
2. `BUYER` składa zamówienie powyżej `singleOrderLimitCents`, ale w ramach `remainingBudgetCents` -> `PENDING_MANAGER_APPROVAL` (`EXCEEDS_BUYER_LIMIT`).
3. `BUYER` składa zamówienie przekraczające `remainingBudgetCents` -> `REJECTED` (`INSUFFICIENT_BUDGET`).
4. `MANAGER` składa zamówienie powyżej swojego `singleOrderLimitCents`, ale w ramach `remainingBudgetCents` -> `PENDING_MANAGER_APPROVAL` (`EXCEEDS_MANAGER_LIMIT`).
5. `MANAGER` składa zamówienie powyżej `remainingBudgetCents`, gdy `allowBudgetOverride: true` i kwota <= `managerOverrideCapCents` -> `PENDING_MANAGER_APPROVAL` (`BUDGET_OVERRIDE_REQUIRED`).
6. Niepoprawne dane (np. `orderTotalCents: 0` lub ujemny budżet) -> rzuca `OrderValidationError`.
