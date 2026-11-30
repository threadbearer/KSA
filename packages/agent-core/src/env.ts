import { z } from "zod";

const nonEmpty = (name: string) =>
  z.string({ required_error: `${name} is required` }).trim().min(1, `${name} must not be empty`);

const optionalNonEmpty = (name: string) =>
  z
    .string()
    .trim()
    .transform((val) => (val === "" ? undefined : val))
    .optional()
    .describe(name);

export const CoreEnvSchema = z.object({
  SUPABASE_URL: nonEmpty("SUPABASE_URL").url("SUPABASE_URL must be a valid URL"),
  SUPABASE_PUBLISHABLE_KEY: nonEmpty("SUPABASE_PUBLISHABLE_KEY"),
  SUPABASE_SERVICE_ROLE_KEY: nonEmpty("SUPABASE_SERVICE_ROLE_KEY"),
  GEMINI_API_KEY: nonEmpty("GEMINI_API_KEY"),
  ANTHROPIC_API_KEY: optionalNonEmpty("ANTHROPIC_API_KEY"),
  TWILIO_ACCOUNT_SID: optionalNonEmpty("TWILIO_ACCOUNT_SID"),
  TWILIO_AUTH_TOKEN: optionalNonEmpty("TWILIO_AUTH_TOKEN"),
  ORCHESTRATOR_SHARED_SECRET: optionalNonEmpty("ORCHESTRATOR_SHARED_SECRET"),
});

export type CoreEnv = z.infer<typeof CoreEnvSchema>;

/**
 * Validates environment variables at process startup and fails fast with
 * actionable per-key errors instead of falling back to silent defaults.
 */
export function parseEnv(rawEnv: Record<string, string | undefined> = process.env): CoreEnv {
  const result = CoreEnvSchema.safeParse(rawEnv);
  if (result.success) {
    return result.data;
  }

  const details = result.error.issues
    .map((issue) => `  - ${issue.path.join(".") || "env"}: ${issue.message}`)
    .join("\n");

  throw new Error(`Invalid environment configuration:\n${details}`);
}

