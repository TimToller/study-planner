import { courseGroups as aiGroups } from "./ai/courses";
import { courseGroups as csGroups } from "./cs/courses";
import { dependencies as aiDependencies } from "./ai/dependencies";
import { dependencies as csDependencies } from "./cs/dependencies";
import { getMasterGroups, masterTracks } from "./ai-master/courses";
import { generateRawCourses } from "./courses";
import type { CourseGroup } from "@/types/courses";

// Append only: shared-plan v1 stores these indices.
export const ProgramMap = ["AI", "CS", "AI-M-SIM", "AI-M-EMB", "AI-M-SYM", "AI-M-MATH", "AI-M-LIFE"] as const;
export type Program = (typeof ProgramMap)[number];
export const isMaster = (program: Program) => program !== "AI" && program !== "CS";
export const programLabel = (program: Program) =>
  program === "AI"
    ? "AI Bachelor"
    : program === "CS"
      ? "Computer Science Bachelor"
      : `AI Master: ${masterTracks[program].name}`;
export const getProgramGroups = (program: Program): readonly CourseGroup[] =>
  program === "AI" ? aiGroups : program === "CS" ? csGroups : getMasterGroups(program);
export const getProgramCourses = (program: Program) => generateRawCourses(getProgramGroups(program));
export const getProgramDependencies = (program: Program) =>
  program === "AI" ? aiDependencies : program === "CS" ? csDependencies : [];
export const getRequiredECTS = (program: Program): Record<string, number> => ({
  "Free Elective": isMaster(program) ? 12 : 9,
  "Area of Specialization": program === "AI" || program === "CS" ? 12 : masterTracks[program].specialization,
  ...(isMaster(program) ? { "Elective Track": masterTracks[program as keyof typeof masterTracks].ects } : {}),
});
