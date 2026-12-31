// "Ask your PDFs", off the page's own thread: native/pdf (pdf.wasm) reads a PDF's words and finds where a question is answered.
// Nothing here talks to a server beyond fetching that one file; PDFs and questions come in, words and places go back (lib/pdf-ask.ts).
let code = null;
let e = null;
// A PDF that breaks the reader leaves it in pieces: the next thing asked gets a new one.
const fresh = async () => {
  code ??= fetch(new URL("pdf.wasm", self.location.href)).then(async (r) => {
    if (!r.ok) throw new Error(`pdf.wasm ${r.status}`);
    return WebAssembly.compile(await r.arrayBuffer());
  });
  code.catch(() => (code = null));
  e = (await WebAssembly.instantiate(await code, {})).exports;
};
const put = (bytes) => {
  const p = e.room(bytes.byteLength);
  new Uint8Array(e.memory.buffer, p, bytes.byteLength).set(bytes);
  return p;
};
const say = (n) => new TextDecoder().decode(new Uint8Array(e.memory.buffer, e.out(), n));

let last = Promise.resolve();
self.onmessage = ({ data: m }) => {
  last = last.then(async () => {
    try {
      if (!e) await fresh();
      const bytes = m.file ? new Uint8Array(m.file) : new TextEncoder().encode(JSON.stringify(m.ask));
      const n = m.file ? e.read(put(bytes), bytes.byteLength) : e.ask(put(bytes), bytes.byteLength);
      self.postMessage({ id: m.id, said: JSON.parse(say(n)) });
      // Memory only grows: after a big one it starts again small.
      if (e.memory.buffer.byteLength > 96 * 1024 * 1024) e = null;
    } catch (err) {
      e = null;
      // The reader stopping is the PDF's doing; not having the reader is ours.
      self.postMessage(err instanceof WebAssembly.RuntimeError && m.file ? { id: m.id, said: "broken" } : { id: m.id, error: String(err) });
    }
  });
};
