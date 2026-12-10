export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { validateStartupEnvironment } = await import("./lib/env");
    const result = validateStartupEnvironment();
    if (!result.ok) {
      for (const warning of result.warnings) {
        console.warn(`[startup-env] ${warning}`);
      }
    }
  }
}
