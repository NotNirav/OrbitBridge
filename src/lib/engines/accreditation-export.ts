import * as XLSX from "xlsx";
import type {
  DriveApplication,
  PlacementDrive,
  Profile,
  StudentSkill,
  Tenant,
} from "./types";

export interface NaacNirfBranchSummary {
  branch: string;
  totalStudents: number;
  verifiedSkillCoveragePct: number;
  averageCgpa: number;
  shortlistedOrOfferedCount: number;
  avgPackageLpa: number;
}

export interface NaacNirfReportData {
  institutionName: string;
  generatedAt: string;
  totalStudents: number;
  verifiedSkillsCount: number;
  codeDefendedSkillsCount: number;
  overallPlacementReadinessPct: number;
  branchSummaries: NaacNirfBranchSummary[];
}

export function computeNaacNirfMetrics(input: {
  tenant: Tenant;
  students: Profile[];
  studentSkills: StudentSkill[];
  drives: PlacementDrive[];
  applications: DriveApplication[];
}): NaacNirfReportData {
  const onlyStudents = input.students.filter((s) => s.role === "student");
  const branches = Array.from(
    new Set(onlyStudents.map((s) => s.branch ?? "General"))
  );

  const branchSummaries: NaacNirfBranchSummary[] = branches.map((branch) => {
    const group = onlyStudents.filter((s) => (s.branch ?? "General") === branch);
    const groupIds = new Set(group.map((g) => g.id));
    const groupSkills = input.studentSkills.filter((sk) =>
      groupIds.has(sk.studentId)
    );
    const verifiedStudents = new Set(
      groupSkills.filter((sk) => sk.status === "verified").map((sk) => sk.studentId)
    );
    const apps = input.applications.filter(
      (a) =>
        groupIds.has(a.studentId) &&
        (a.status === "shortlisted" ||
          a.status === "interviewing" ||
          a.status === "offered")
    );
    const packages = apps
      .map(
        (a) => input.drives.find((d) => d.id === a.driveId)?.packageLpa ?? 12
      );
    const avgPkg =
      packages.length > 0
        ? Number((packages.reduce((x, y) => x + y, 0) / packages.length).toFixed(2))
        : 0;
    const avgCgpa =
      group.length > 0
        ? Number(
            (
              group.reduce((sum, s) => sum + (s.cgpa ?? 0), 0) / group.length
            ).toFixed(2)
          )
        : 0;

    return {
      branch,
      totalStudents: group.length,
      verifiedSkillCoveragePct:
        group.length > 0
          ? Number(((verifiedStudents.size / group.length) * 100).toFixed(1))
          : 0,
      averageCgpa: avgCgpa,
      shortlistedOrOfferedCount: apps.length,
      avgPackageLpa: avgPkg,
    };
  });

  const verifiedSkillsCount = input.studentSkills.filter(
    (s) => s.status === "verified"
  ).length;
  const codeDefendedSkillsCount = input.studentSkills.filter(
    (s) => s.status === "verified" && s.defended
  ).length;
  const studentsWithVerified = new Set(
    input.studentSkills
      .filter((s) => s.status === "verified")
      .map((s) => s.studentId)
  ).size;

  return {
    institutionName: input.tenant.name,
    generatedAt: new Date().toISOString(),
    totalStudents: onlyStudents.length,
    verifiedSkillsCount,
    codeDefendedSkillsCount,
    overallPlacementReadinessPct:
      onlyStudents.length > 0
        ? Number(((studentsWithVerified / onlyStudents.length) * 100).toFixed(1))
        : 0,
    branchSummaries,
  };
}

export function buildNaacNirfWorkbookBuffer(
  report: NaacNirfReportData,
  students: Profile[],
  studentSkills: StudentSkill[]
): Uint8Array {
  const wb = XLSX.utils.book_new();

  const summarySheet = XLSX.utils.json_to_sheet([
    {
      Institution: report.institutionName,
      GeneratedAt: report.generatedAt,
      TotalStudents: report.totalStudents,
      VerifiedSkillsTotal: report.verifiedSkillsCount,
      CodeDefendedTotal: report.codeDefendedSkillsCount,
      PlacementReadinessPct: report.overallPlacementReadinessPct,
    },
  ]);
  XLSX.utils.book_append_sheet(wb, summarySheet, "NAAC_NIRF_Overview");

  const branchSheet = XLSX.utils.json_to_sheet(report.branchSummaries);
  XLSX.utils.book_append_sheet(wb, branchSheet, "Branch_Outcomes");

  const studentRows = students
    .filter((s) => s.role === "student")
    .map((s) => {
      const sks = studentSkills.filter((k) => k.studentId === s.id);
      const verifiedCount = sks.filter((k) => k.status === "verified").length;
      return {
        StudentID: s.id,
        Name: s.fullName,
        Branch: s.branch ?? "General",
        CGPA: s.cgpa ?? 0,
        Backlogs: s.backlogs ?? 0,
        VerifiedSkills: verifiedCount,
        TargetRole: s.targetRole ?? "",
      };
    });
  const studentSheet = XLSX.utils.json_to_sheet(studentRows);
  XLSX.utils.book_append_sheet(wb, studentSheet, "Student_Skill_Ledger");

  const arrayBuffer = XLSX.write(wb, { type: "array", bookType: "xlsx" }) as ArrayBuffer;
  return new Uint8Array(arrayBuffer);
}
