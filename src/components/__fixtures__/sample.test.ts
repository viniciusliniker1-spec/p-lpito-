import { describe, expect, it } from "vitest";
import { ExegesisResponse, SermonRequest, SermonResponse, StudyRequest, StudyResponse } from "../../../shared/contracts";
import { sampleExegesis, sampleSermon, sampleSermonRequest, sampleStudy, sampleStudyRequest } from "./sample";

describe("fixtures", () => {
  it("validam contra os schemas Zod", () => {
    expect(ExegesisResponse.safeParse(sampleExegesis).success).toBe(true);
    expect(SermonResponse.safeParse(sampleSermon).success).toBe(true);
    expect(StudyResponse.safeParse(sampleStudy).success).toBe(true);
    expect(SermonRequest.safeParse(sampleSermonRequest).success).toBe(true);
    expect(StudyRequest.safeParse(sampleStudyRequest).success).toBe(true);
  });
});
