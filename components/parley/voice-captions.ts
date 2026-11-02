// Live captions in a group's voice chat, written on this device only. The others' voices, as this browser already receives them
// (decrypted, to be played), are mixed into one track that the browser's on-device recognizer listens to (Chrome's
// processLocally, the same one that writes down a received voice note in transcript.ts). Nothing is sent anywhere: no speech
// service hears the call, and the words stay on this screen until the next ones take their place. Where the browser can only
// recognize speech through its service, captions aren't offered at all.
//
// The recognizer hears one mix, so each line is put down to whoever was speaking loudest when its words came: the same
// loudness reading that lights the ring round a speaker in the dock.
import type { Id } from "@/lib/types";
import { onDeviceRecognizer, type SpeechRecognizer } from "./transcript";

export interface CaptionLine {
  id: number;
  // Whoever was speaking when the words came, or null when nobody was clearly speaking.
  who: Id | null;
  text: string;
  // False while the recognizer may still change the words (they show lighter until then).
  final: boolean;
}

interface Voice {
  source: MediaStreamAudioSourceNode;
  analyser: AnalyserNode;
  track: MediaStreamTrack;
  // When this voice was last loud enough to count as speaking, and how loud.
  heardAt: number;
  level: number;
}

// How loud counts as speaking (the dock's ring uses the same), how often it is read, and how long a line stays once done.
const SPEAKING = 0.035;
const READ_MS = 150;
const KEEP_LINES = 2;
const MAX_LINE_CHARS = 220;

export class LiveCaptions {
  private ctx: AudioContext;
  private mix: MediaStreamAudioDestinationNode;
  private voices = new Map<Id, Voice>();
  private rec: SpeechRecognizer | null = null;
  private stopped = false;
  private timer: ReturnType<typeof setInterval>;
  private lines: CaptionLine[] = [];
  private seq = 0;
  // The line the recognizer is still working on, and who it is put down to.
  private open: CaptionLine | null = null;
  private data = new Uint8Array(512);

  // Made inside the tap that turns captions on, so the browser lets the audio run.
  constructor(
    private lang: string,
    private onLines: (lines: CaptionLine[]) => void,
    private onFail: () => void,
  ) {
    this.ctx = new AudioContext();
    void this.ctx.resume().catch(() => {});
    this.mix = this.ctx.createMediaStreamDestination();
    this.timer = setInterval(() => this.listenLevels(), READ_MS);
    this.listen();
  }

  // The others in the call, as their sound arrives. Someone new is added to the mix; someone gone is taken out.
  setStreams(streams: Map<Id, MediaStream | null>) {
    if (this.stopped) return;
    for (const [id, voice] of this.voices) {
      const track = streams.get(id)?.getAudioTracks()[0];
      if (track === voice.track) continue;
      voice.source.disconnect();
      voice.analyser.disconnect();
      this.voices.delete(id);
    }
    for (const [id, stream] of streams) {
      const track = stream?.getAudioTracks()[0];
      if (!track || this.voices.has(id)) continue;
      try {
        const source = this.ctx.createMediaStreamSource(new MediaStream([track]));
        const analyser = this.ctx.createAnalyser();
        analyser.fftSize = 512;
        source.connect(this.mix);
        source.connect(analyser);
        this.voices.set(id, { source, analyser, track, heardAt: 0, level: 0 });
      } catch {
        // A track the browser won't read: that voice goes uncaptioned.
      }
    }
  }

  stop() {
    this.stopped = true;
    clearInterval(this.timer);
    try {
      this.rec?.abort();
    } catch {
      // Already stopped.
    }
    for (const v of this.voices.values()) {
      v.source.disconnect();
      v.analyser.disconnect();
    }
    this.voices.clear();
    this.mix.stream.getTracks().forEach((t) => t.stop());
    void this.ctx.close().catch(() => {});
  }

  private listenLevels() {
    const now = performance.now();
    for (const v of this.voices.values()) {
      v.analyser.getByteTimeDomainData(this.data);
      let sum = 0;
      for (const x of this.data) sum += ((x - 128) / 128) ** 2;
      const level = Math.sqrt(sum / this.data.length);
      if (level > SPEAKING) {
        v.heardAt = now;
        v.level = level;
      }
    }
  }

  // Whoever spoke most recently, the loudest of those heard in the last moment.
  private speaker(): Id | null {
    const now = performance.now();
    let best: Id | null = null;
    let score = 0;
    for (const [id, v] of this.voices) {
      if (now - v.heardAt > 900) continue;
      if (v.level > score) {
        score = v.level;
        best = id;
      }
    }
    return best;
  }

  private publish() {
    const shown = this.open ? [...this.lines, this.open] : this.lines;
    this.onLines(shown.slice(-KEEP_LINES));
  }

  // Starts the recognizer on the mix. It ends by itself after a long silence, and is started again while captions are on.
  private listen() {
    const Ctor = onDeviceRecognizer();
    const track = this.mix.stream.getAudioTracks()[0];
    if (!Ctor || !track || this.stopped) return this.onFail();
    const r = new Ctor();
    this.rec = r;
    r.lang = this.lang;
    r.processLocally = true;
    r.continuous = true;
    r.interimResults = true;
    let refused = false;
    r.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const piece = e.results[i];
        const text = piece[0].transcript.trim().slice(-MAX_LINE_CHARS);
        if (!text) continue;
        const who = this.open?.who ?? this.speaker();
        if (piece.isFinal) {
          this.lines = [...this.lines, { id: this.open?.id ?? ++this.seq, who, text, final: true }].slice(-KEEP_LINES);
          this.open = null;
        } else {
          this.open = { id: this.open?.id ?? ++this.seq, who, text, final: false };
        }
      }
      this.publish();
    };
    r.onerror = (e) => {
      // Silence is no reason to stop; a language the device can't do, or a refusal, is.
      if (e.error && e.error !== "no-speech" && e.error !== "aborted") refused = true;
    };
    r.onend = () => {
      if (this.stopped) return;
      if (refused) return this.onFail();
      this.listen();
    };
    try {
      r.start(track);
    } catch {
      this.onFail();
    }
  }
}
