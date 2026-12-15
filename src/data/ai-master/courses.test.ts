import { describe, expect, it } from "vitest";
import { createStore } from "jotai";
import { getProgramCourses, getRequiredECTS, ProgramMap } from "../programs";
import { compactSettings, decompactSettings } from "@/lib/compression";
import { settingsAtom } from "@/store/settings";
import { planningAtom, planningInfoAtom } from "@/store/planning";
import { customCoursesAtom } from "@/store/customCourses";

describe("AI Master curriculum IX.8", () => {
  for (const program of ProgramMap.slice(2)) {
    it(`${program} accounts for exactly 120 ECTS and preserves sharing`, () => {
      const courses = getProgramCourses(program);
      const required = getRequiredECTS(program);
      const fixed = courses.filter((c) => c.group !== "Elective Track").reduce((sum, c) => sum + c.ects, 0);
      expect(fixed + Object.values(required).reduce((sum, ects) => sum + ects, 0)).toBe(120);
      expect(new Set(courses.map((c) => c.id)).size).toBe(courses.length);
      expect(courses.every((c) => !c.steop)).toBe(true);
      const data = {
        settings: {
          program,
          startingSemester: { year: 2026, type: "WS" as const },
          ignoreGraded: true,
          onboardingCompleted: true,
        },
        grades: [],
        planning: courses.map((c) => ({ name: c.name, plannedSemester: c.recommendedSemester! })),
      };
      expect(decompactSettings(JSON.stringify(compactSettings(data)))).toEqual(data);
      const store = createStore();
      store.set(settingsAtom, data.settings);
      store.set(planningAtom, data.planning);
      const info = store.get(planningInfoAtom);
      expect(JSON.stringify(info)).not.toContain("StEOP");
      expect(info.errors.some((e) => e.message.includes("Master's Examination"))).toBe(true);
    });
  }
  it("checks the chosen focus independently of the overall elective credits", () => {
    const store = createStore();
    store.set(settingsAtom, {
      program: "AI-M-SYM",
      startingSemester: { year: 2026, type: "WS" },
      ignoreGraded: true,
      onboardingCompleted: true,
    });
    store.set(customCoursesAtom, [
      { name: "Focus course", variant: "Mathematical Foundations", type: "KV", ects: 19.5 },
    ]);
    store.set(planningAtom, [{ name: "KV Focus course", plannedSemester: "accredited" }]);
    expect(store.get(planningInfoAtom).recommendations.some((r) => r.message.includes("13.5 ECTS"))).toBe(true);
    store.set(customCoursesAtom, [{ name: "Focus course", variant: "Symbolic AI", type: "KV", ects: 19.5 }]);
    expect(store.get(planningInfoAtom).recommendations.some((r) => r.message.includes("13.5 ECTS"))).toBe(false);
  });
  it("places embedded signal processing in the third semester as shown in annex 2", () => {
    expect(
      getProgramCourses("AI-M-EMB")
        .filter((c) => c.subject.name === "Optimum and Adaptive Signal Processing Systems")
        .map((c) => c.recommendedSemester),
    ).toEqual([3, 3]);
  });
  it("keeps existing Bachelor shared-plan indices stable", () => {
    expect(ProgramMap.slice(0, 2)).toEqual(["AI", "CS"]);
  });
});
