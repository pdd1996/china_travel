// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import i18n from "../i18n";
import { TripContextProvider } from "../context/TripContext";
import RulesPage from "./RulesPage";
import SurvivalPage from "./SurvivalPage";
import ItineraryPage from "./ItineraryPage";
import TransitPage from "./TransitPage";
import EmergencyPage from "./EmergencyPage";
import PulsePage from "./PulsePage";
import FaqPage from "./FaqPage";

beforeEach(() => window.localStorage.clear());
afterEach(async () => {
  cleanup();
  await i18n.changeLanguage("en");
});

function renderPage(ui: ReactNode) {
  return render(
    <MemoryRouter>
      <TripContextProvider>{ui}</TripContextProvider>
    </MemoryRouter>
  );
}

async function renderInChinese(ui: ReactNode) {
  await i18n.changeLanguage("zh-CN");
  renderPage(ui);
}

describe("page chrome i18n (zh-CN)", () => {
  it("renders the rules radar in Chinese", async () => {
    await renderInChinese(<RulesPage />);
    expect(screen.getByRole("heading", { level: 1, name: "合规、过境签证与行李雷达" })).toBeTruthy();
    expect(screen.getByText("你的路线与装备")).toBeTruthy();
    // Phase 3a: rule card copy is translated by record id.
    expect(screen.getByText("护照就是你的车票：带原件，不要只带照片")).toBeTruthy();
    expect(screen.getByText("高铁进站与车站安检（护照就是车票）")).toBeTruthy();
  });

  it("renders the survival toolkit in Chinese", async () => {
    await renderInChinese(<SurvivalPage />);
    expect(screen.getByRole("heading", { level: 1, name: "数字生存工具包与故障排查" })).toBeTruthy();
    expect(screen.getByText("支付宝遇到的是哪类问题？")).toBeTruthy();
    expect(screen.getByText(/走香港\/新加坡出口的漫游配置/)).toBeTruthy();
  });

  it("renders the itinerary planner in Chinese", async () => {
    await renderInChinese(<ItineraryPage />);
    expect(screen.getByRole("heading", { level: 1, name: "行程真实性校验规划器" })).toBeTruthy();
  });

  it("renders the transit playbooks in Chinese", async () => {
    await renderInChinese(<TransitPage />);
    expect(screen.getByRole("heading", { level: 1, name: "枢纽换乘与景区交通 SOP" })).toBeTruthy();
    expect(screen.getByText(/广州白云机场（CAN）/)).toBeTruthy();
    expect(screen.getByText("落地、过边检、取行李——国际到达在白云机场预留 60–90 分钟。")).toBeTruthy();
  });

  it("renders the emergency hub in Chinese", async () => {
    await renderInChinese(<EmergencyPage />);
    expect(
      screen.getByRole("heading", { level: 1, name: "国际医院、离境退税与住宿区域" })
    ).toBeTruthy();
    // Phase 3e: hospital names/notes and bilingual-card copy are localized; the
    // Chinese "show this to a local" text stays up on the card untouched.
    expect(screen.getByText("北京协和医院 国际医疗部")).toBeTruthy();
    expect(screen.getByText("带上护照、支付卡和纸巾/免洗洗手液——公立医院洗手间通常不提供洗手液。")).toBeTruthy();
    expect(screen.getByText("带我去国际医疗部")).toBeTruthy();
    fireEvent.click(screen.getByRole("tab", { name: /住宿/ }));
    expect(screen.getByText("解放碑")).toBeTruthy();
    expect(screen.getByText("首次来渝首选，步行可达洪崖洞与长江索道")).toBeTruthy();
  });

  it("renders the pulse feed in Chinese", async () => {
    await renderInChinese(<PulsePage />);
    expect(screen.getByRole("heading", { level: 1, name: "近期踩坑与规则更新" })).toBeTruthy();
    expect(screen.getByText("北京无人机新规收紧：持有、存放和过境也禁止")).toBeTruthy();
  });

  it("renders the long-tail FAQ in Chinese", async () => {
    await renderInChinese(<FaqPage />);
    expect(screen.getByRole("heading", { level: 1, name: "长尾问答与文化小工具" })).toBeTruthy();
    expect(screen.getByText("在中国买小米手机带回本国用，值得吗？")).toBeTruthy();
  });
});
