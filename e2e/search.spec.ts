import { type Page, expect, test } from "@playwright/test";

const location = {
  id: 1,
  name: "São Paulo",
  latitude: -23.55,
  longitude: -46.63,
  country: "Brasil",
  country_code: "BR",
  admin1: "São Paulo",
};

const forecast = {
  current: {
    temperature_2m: 24,
    apparent_temperature: 25,
    weather_code: 1,
    wind_speed_10m: 10,
    relative_humidity_2m: 62,
  },
  daily: {
    time: [
      "2026-12-18",
      "2026-12-19",
      "2026-12-20",
      "2026-12-21",
      "2026-12-22",
      "2026-12-23",
      "2026-12-24",
    ],
    temperature_2m_max: [29, 28, 27, 26, 25, 24, 23],
    temperature_2m_min: [20, 19, 18, 17, 16, 15, 14],
    weather_code: [0, 1, 2, 3, 61, 63, 95],
  },
};

test.beforeEach(async ({ page }) => {
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === "localhost" || url.hostname === "127.0.0.1") {
      return route.continue();
    }
    return route.abort("blockedbyclient");
  });
  await page.route("**/v1/search?**", (route) =>
    route.fulfill({ json: { results: [location] } }),
  );
  await page.route("**/v1/forecast?**", (route) =>
    route.fulfill({ json: forecast }),
  );
  await page.goto("/");
});

async function searchAndSelectCity(page: Page) {
  await page
    .getByRole("searchbox", { name: "Nome da cidade" })
    .fill("São Paulo");
  await page.getByRole("button", { name: "Buscar" }).click();
  await page
    .getByRole("button", { name: "Selecionar São Paulo, Brasil" })
    .click();
}

test("baseline: busca uma cidade e apresenta o clima atual", async ({
  page,
}) => {
  await searchAndSelectCity(page);

  const card = page.getByLabel("Clima atual para São Paulo");
  await expect(card).toBeVisible();
  await expect(card).toContainText("24°C");
  await expect(card).toContainText("Principalmente limpo");
  await expect(card).toContainText("Vento: 10 km/h");
  await expect(card).toContainText("Umidade: 62%");
});

test("CA5.1-CA5.3: apresenta a previsão diária após selecionar uma cidade", async ({
  page,
}) => {
  const region = page.getByRole("region", {
    name: "Previsão de 7 dias para São Paulo",
  });
  await expect(region).toHaveCount(0);

  await searchAndSelectCity(page);

  await expect(page.getByLabel("Clima atual para São Paulo")).toBeVisible();
  await expect(region).toBeVisible();
  const days = region.getByRole("listitem");
  await expect(days).toHaveCount(7);

  const expected = [
    ["18/12/2026", "29°C", "20°C", "Céu limpo", "☀️"],
    ["19/12/2026", "28°C", "19°C", "Principalmente limpo", "🌤️"],
    ["20/12/2026", "27°C", "18°C", "Parcialmente nublado", "⛅"],
    ["21/12/2026", "26°C", "17°C", "Encoberto", "☁️"],
    ["22/12/2026", "25°C", "16°C", "Chuva fraca", "🌧️"],
    ["23/12/2026", "24°C", "15°C", "Chuva moderada", "🌧️"],
    ["24/12/2026", "23°C", "14°C", "Tempestade", "⛈️"],
  ];

  for (const [
    index,
    [date, max, min, condition, emoji],
  ] of expected.entries()) {
    const day = days.nth(index);
    await expect(day).toContainText(date);
    await expect(day).toContainText(`Máxima: ${max}`);
    await expect(day).toContainText(`Mínima: ${min}`);
    await expect(day).toContainText(condition);
    await expect(day.getByRole("img", { name: condition })).toHaveText(emoji);
  }
});

test("CA1.4: apresenta erro quando a busca de cidades falha", async ({
  page,
}) => {
  await page.unroute("**/v1/search?**");
  await page.route("**/v1/search?**", (route) =>
    route.fulfill({ status: 500 }),
  );

  await page
    .getByRole("searchbox", { name: "Nome da cidade" })
    .fill("São Paulo");
  await page.getByRole("button", { name: "Buscar" }).click();

  await expect(page.getByRole("alert")).toHaveText(
    "Erro ao buscar localização: 500",
  );
});

test("CA2.5: apresenta loading enquanto consulta o clima", async ({ page }) => {
  await page.unroute("**/v1/forecast?**");
  let releaseForecast: () => void = () => {};
  const forecastRelease = new Promise<void>((resolve) => {
    releaseForecast = resolve;
  });
  await page.route("**/v1/forecast?**", async (route) => {
    await forecastRelease;
    await route.fulfill({ json: forecast });
  });

  const selection = searchAndSelectCity(page);
  await expect(page.getByText("Carregando clima...")).toBeVisible();
  releaseForecast();
  await selection;
  await expect(page.getByLabel("Clima atual para São Paulo")).toBeVisible();
});

test("CA2.6: apresenta erro quando a consulta do clima falha", async ({
  page,
}) => {
  await page.unroute("**/v1/forecast?**");
  await page.route("**/v1/forecast?**", (route) =>
    route.fulfill({ status: 503 }),
  );

  await searchAndSelectCity(page);

  await expect(page.getByRole("alert")).toHaveText("Erro ao buscar clima: 503");
});
