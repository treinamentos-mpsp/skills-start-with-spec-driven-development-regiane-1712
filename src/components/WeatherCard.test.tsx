import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { WeatherData } from "../types/weather";
import { WeatherCard } from "./WeatherCard";

const weather: WeatherData = {
  location: {
    id: 1,
    name: "São Paulo",
    latitude: -23.55,
    longitude: -46.63,
    country: "Brasil",
    country_code: "BR",
    admin1: "São Paulo",
  },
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

describe("WeatherCard", () => {
  it("CA2.1-CA2.4: apresenta os dados observáveis do clima atual", () => {
    render(<WeatherCard data={weather} />);

    const card = screen.getByLabelText("Clima atual para São Paulo");
    expect(card).toHaveTextContent("24°C");
    expect(card).toHaveTextContent("Sensação: 25°C");
    expect(card).toHaveTextContent("Principalmente limpo");
    expect(
      within(card).getByRole("img", { name: "Principalmente limpo" }),
    ).toHaveTextContent("🌤️");
    expect(card).toHaveTextContent("Vento: 10 km/h");
    expect(card).toHaveTextContent("Umidade: 62%");
  });

  it("CA5.1-CA5.3: apresenta data, temperaturas e condição WMO para cada dia", () => {
    render(<WeatherCard data={weather} />);

    const forecast = screen.getByRole("region", {
      name: "Previsão de 7 dias para São Paulo",
    });
    const days = within(forecast).getAllByRole("listitem");
    expect(days).toHaveLength(7);

    const expected = [
      ["18/12/2026", "29°C", "20°C", "Céu limpo", "☀️"],
      ["19/12/2026", "28°C", "19°C", "Principalmente limpo", "🌤️"],
      ["20/12/2026", "27°C", "18°C", "Parcialmente nublado", "⛅"],
      ["21/12/2026", "26°C", "17°C", "Encoberto", "☁️"],
      ["22/12/2026", "25°C", "16°C", "Chuva fraca", "🌧️"],
      ["23/12/2026", "24°C", "15°C", "Chuva moderada", "🌧️"],
      ["24/12/2026", "23°C", "14°C", "Tempestade", "⛈️"],
    ];

    expected.forEach(([date, max, min, condition, emoji], index) => {
      const day = days[index];
      expect(day).toHaveTextContent(date);
      expect(day).toHaveTextContent(`Máxima: ${max}`);
      expect(day).toHaveTextContent(`Mínima: ${min}`);
      expect(day).toHaveTextContent(condition);
      expect(
        within(day).getByRole("img", { name: condition }),
      ).toHaveTextContent(emoji);
    });
  });
});
