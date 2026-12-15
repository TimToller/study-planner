import { generateRawCourses } from "@/data/courses";
import { CourseDefinition, CourseGroup, CourseType } from "@/types/courses";

// Curriculum IX.8, effective 2026-10-01, §§3–8 and annexes 1–4.
// Semester availability follows the annex's winter-start study maps.
const subjects = new Map<string, CourseDefinition["subject"]>();
function course(name: string, type: CourseType, ects: number, semester: number, seasonal = true): CourseDefinition {
  if (!subjects.has(name)) subjects.set(name, { catalog: "AI Master", key: name, name });
  return {
    subject: subjects.get(name)!,
    type,
    ects,
    recommendedSemester: semester,
    ...(seasonal ? { available: semester % 2 ? ("WS" as const) : ("SS" as const) } : {}),
  };
}
const pair = (name: string, semester: number, lecture = 3, exercise = 1.5) => [
  course(name, "VL", lecture, semester),
  course(name, "UE", exercise, semester),
];

export const commonGroups: CourseGroup[] = [
  {
    name: "Machine Learning and Perception",
    courses: [
      ...pair("Computer Vision", 1),
      ...pair("Deep Learning: Basic Techniques", 1),
      ...pair("LSTM & Transformers", 1),
      ...pair("Deep Learning: Architectures and Generative Techniques", 2),
      course("Deep Reinforcement Learning", "KV", 4.5, 2),
      ...pair("Deep Learning: Geometric Techniques", 2),
      ...pair("Machine Learning: Advanced Techniques", 3),
      ...pair("AI and Visualization", 3, 1.5),
      ...pair("Probabilistic Models", 3),
    ],
  },
  {
    name: "AI and Society",
    courses: [
      course("AI and Law I", "VL", 3, 1),
      course("Artificial Intelligence in Society", "KV", 1.5, 1),
      course("Robopsychology", "KV", 3, 2),
      course("Communicating AI", "KV", 1.5, 3),
    ],
  },
  {
    name: "Seminar and Practical Training",
    courses: [
      course("Seminar in AI (Master)", "SE", 3, 3, false),
      course("Practical Work in AI (Master)", "PR", 7.5, 3, false),
    ],
  },
  {
    name: "Master’s Thesis",
    courses: [
      course("Master's Thesis", "TH", 21, 4, false),
      course("Master's Thesis Seminar in AI", "SE", 1.5, 4, false),
    ],
  },
  { name: "Master’s Examination", courses: [course("Master's Examination", "EX", 1.5, 4, false)] },
];
export const masterTracks = {
  "AI-M-SIM": {
    name: "AI for Simulation",
    specialization: 10.5,
    ects: 15,
    courses: [
      course("Numerical Methods in Fluid Mechanics", "VL", 3, 1),
      ...pair("Computational Physics I", 1),
      course("Introduction to particle simulation", "KV", 3, 2),
      course("Scientific Machine Learning", "KV", 4.5, 2),
    ],
  },
  "AI-M-EMB": {
    name: "Embedded Intelligence and Signal Processing",
    specialization: 12,
    ects: 13.5,
    courses: [
      ...pair("Pervasive Computing: Design and Development", 1),
      ...pair("Pervasive Computing: Systems and Environments", 1),
      ...pair("Optimum and Adaptive Signal Processing Systems", 3),
    ],
  },
  "AI-M-SYM": {
    name: "Symbolic AI and Mathematical Foundations — Symbolic AI focus",
    specialization: 6,
    ects: 19.5,
    courses: [],
  },
  "AI-M-MATH": {
    name: "Symbolic AI and Mathematical Foundations — Mathematical Foundations focus",
    specialization: 6,
    ects: 19.5,
    courses: [],
  },
  "AI-M-LIFE": {
    name: "AI and Life Sciences",
    specialization: 6,
    ects: 19.5,
    courses: [
      ...pair("Biological Sequence Analysis", 1, 3, 3),
      ...pair("Artificial Intelligence in Life Sciences", 2, 1.5),
      course("Genome Analysis & Transcriptomics", "KV", 3, 2),
      course("Structural Bioinformatics", "KV", 3, 2),
      ...pair("Deep Learning for Medical Imaging", 3),
    ],
  },
};
export type MasterProgram = keyof typeof masterTracks;
export const getMasterGroups = (program: MasterProgram): CourseGroup[] => [
  ...commonGroups,
  { name: "Elective Track", courses: masterTracks[program].courses },
];
export const getMasterCourses = (program: MasterProgram) => generateRawCourses(getMasterGroups(program));
