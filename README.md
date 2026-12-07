# B2B Order Approval Engine

Moduł w TypeScript obsługujący reguły akceptacji zamówień B2B na podstawie roli użytkownika (`BUYER` / `MANAGER`), limitu zamówienia oraz dostępnego budżetu.

Projekt przygotowany z naciskiem na **Spec-Driven Development** oraz świadomą pracę z agentami AI:
- najpierw opisana specyfikacja (`SPECIFICATION.md`),
- potem implementacja i testy w małych krokach,
- weryfikacja wygenerowanego kodu i poprawa błędów (`AI_PROMPTS_LOG.md`).

## Uruchomienie

```bash
npm install
npm run typecheck
npm test
npm run build
```
