import {
  FALLBACK_PORTFOLIO_DATA,
  normalizePortfolioData,
} from "@/lib/portfolio";
import type { PortfolioData } from "@/types/portfolio";

const FLASK_API_URL =
  process.env.FLASK_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:5000";

export async function getPortfolioData(): Promise<PortfolioData> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);

    const response = await fetch(`${FLASK_API_URL}/api/portfolio`, {
      cache: "no-store",
      signal: controller.signal,
    });

    clearTimeout(timer);

    if (!response.ok) {
      return FALLBACK_PORTFOLIO_DATA;
    }

    const raw = (await response.json()) as PortfolioData;
    return normalizePortfolioData(raw);
  } catch {
    return FALLBACK_PORTFOLIO_DATA;
  }
}
