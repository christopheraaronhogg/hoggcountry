import type { Plugin } from 'vite';

const APP_ONLY_MODULES = ['claw-agent', 'claw-runtime', 'claw-openai-codex'];
const STUB_PREFIX = '\0hogg-static-stub:';

export function stubAppOnlyModules(): Plugin {
  return {
    name: 'hogg-stub-app-only-modules',
    enforce: 'pre',
    async resolveId(source, importer, options) {
      if (!options?.ssr || !importer) return null;
      const resolved = await this.resolve(source, importer, { ...options, skipSelf: true });
      const match = APP_ONLY_MODULES.find((name) => resolved?.id.replace(/\?.*$/u, '').endsWith(`/lib/server/${name}.ts`));
      if (!match) return null;
      return { id: `${STUB_PREFIX}${match}`, syntheticNamedExports: '__stub' };
    },
    load(id) {
      if (!id.startsWith(STUB_PREFIX)) return null;
      const name = id.slice(STUB_PREFIX.length);
      return `const unavailable = () => { throw new Error('${name} is not part of the static website build.'); };
export const __stub = new Proxy({}, { get: () => unavailable });
export default unavailable;`;
    }
  };
}
