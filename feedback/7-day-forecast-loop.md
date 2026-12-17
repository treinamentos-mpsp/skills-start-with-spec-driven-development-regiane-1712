# Loop de feedback: previsão de 7 dias

## Feedback relatado

O usuário relatou que `pnpm build` falhou após `WeatherData` ganhar `daily`
obrigatório: as fixtures tipadas em `src/hooks/useWeather.test.ts` e
`src/components/WeatherCard.test.tsx` não fornecem `daily`. A saída do comando
não foi fornecida.

## Impacto e decisão

A falha bloqueia a validação do incremento de previsão diária, incluindo
CA5.1–CA5.3. Não há evidência relatada de falha desses comportamentos em
execução. O replanejamento em `plans/weather-app-plan.md` prevê ajustar as duas
fixtures ao contrato existente, sem mudar a spec, e revalidar o build e os
testes relacionados.

## Artefatos de replanejamento

- `plans/weather-app-plan.md`
- `tasks/weather-app-tasks.md`

## Revalidação

- `pnpm build`: verde; TypeScript e Vite concluíram com sucesso.
- `pnpm test src/hooks/useWeather.test.ts src/components/WeatherCard.test.tsx`:
  verde; 2 arquivos e 4 testes aprovados.

As duas fixtures foram atualizadas. A apresentação da previsão e a validação
completa permanecem para as tasks seguintes.
