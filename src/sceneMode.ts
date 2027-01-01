export type SceneMode = "static" | "interactive" | "unavailable";
export function hasWebGL2(doc: Pick<Document, "createElement">): boolean {
  let gl: WebGL2RenderingContext | null = null;
  try {
    gl = doc.createElement("canvas").getContext("webgl2");
    return !!gl;
  } catch {
    return false;
  } finally {
    try { gl?.getExtension("WEBGL_lose_context")?.loseContext(); } catch { /* probe only */ }
  }
}
export function sceneMode(reduced: boolean, manual: boolean, supported: boolean, failed: boolean): SceneMode {
  if (failed) return "unavailable";
  if (reduced || manual) return "static";
  return supported ? "interactive" : "unavailable";
}
