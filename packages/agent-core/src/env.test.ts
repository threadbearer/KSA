import { describe, expect, it } from "vitest";
import { parseEnv } from "./env.js";

const validEnv = {
  SUPABASE_URL: "http://127.0.0.1:54321",
  SUPABASE_PUBLISHABLE_KEY: "test-pub-key",
  SUPABASE_SERVICE_ROLE_KEY: "test-service-key",
  GEMINI_API_KEY: "test-gemini-key",
};

describe("parseEnv", () => {
  it("parses valid required environment variables and trims whitespace", () => {
    const parsed = parseEnv({
      ...validEnv,
      GEMINI_API_KEY: "  test-gemini-key  ",
      ANTHROPIC_API_KEY: "",
    });

    expect(parsed.SUPABASE_URL).toBe("http://127.0.0.1:54321");
    expect(parsed.GEMINI_API_KEY).toBe("test-gemini-key");
    expect(parsed.ANTHROPIC_API_KEY).toBeUndefined();
  });

  it("throws a descriptive error when a required key is missing", () => {
    const { GEMINI_API_KEY: _omitted, ...missingGemini } = validEnv;

    expect(() => parseEnv(missingGemini)).toThrowError(
      /Invalid environment configuration:[\s\S]*GEMINI_API_KEY/
    );
  });

  it("throws a descriptive error when a required key is blank whitespace", () => {
    expect(() =>
      parseEnv({
        ...validEnv,
        SUPABASE_SERVICE_ROLE_KEY: "   ",
      })
    ).toThrowError(/SUPABASE_SERVICE_ROLE_KEY must not be empty/);
  });

  it("throws a descriptive error when SUPABASE_URL is not a valid URL", () => {
    expect(() =>
      parseEnv({
        ...validEnv,
        SUPABASE_URL: "not-a-url",
      })
    ).toThrowError(/SUPABASE_URL must be a valid URL/);
  });
});

