import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

/**
 * Lets Node run the app's TypeScript directly: it maps the `@/` alias to
 * `src/` and finds the `.ts` file behind an extensionless import, the way
 * the bundler does for the app. Node strips the types itself.
 */
const SRC = new URL("../src/", import.meta.url);

function toFile(specifier: string, parentURL?: string): URL | null {
  if (specifier.startsWith("@/")) return new URL(specifier.slice(2), SRC);
  // Only the app's own files; packages resolve the normal way.
  if (specifier.startsWith(".") && parentURL?.startsWith(SRC.href)) {
    return new URL(specifier, parentURL);
  }
  return null;
}

function withExtension(file: URL): URL | null {
  const path = fileURLToPath(file);
  for (const candidate of [path, `${path}.ts`, `${path}/index.ts`]) {
    if (/\.[cm]?[jt]s$/.test(candidate) && existsSync(candidate)) {
      return pathToFileURL(candidate);
    }
  }
  return null;
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    const file = toFile(specifier, context.parentURL);
    const found = file && withExtension(file);
    if (!found) return nextResolve(specifier, context);
    // The app's files are ES modules; saying so skips Node's guesswork.
    const format = found.href.endsWith(".ts") ? "module-typescript" : undefined;
    return { url: found.href, format, shortCircuit: true };
  },
});
