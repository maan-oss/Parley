/* tslint:disable */
/* eslint-disable */

export class GroupIn {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    /**
     * From a session's own key (signed by the session), as its sender shares it.
     */
    static create(session_key: string): GroupIn;
    decrypt(body: string): GroupOpened;
    /**
     * The session's key from `index` on, without what came before it.
     */
    export_session(index: number): string;
    first_known_index(): number;
    /**
     * Reads a kept session: vodozemac's pickle, or one libolm wrote.
     */
    static from_pickle(pickle: string, key: string): GroupIn;
    /**
     * From an exported key (no signature): an answer to Ask again, or a chat backup.
     */
    static import(exported_key: string): GroupIn;
    pickle(key: string): string;
    session_id(): string;
}

/**
 * An opened group message: where it sits in its session, and its text.
 */
export class GroupOpened {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    readonly message_index: number;
    readonly plaintext: string;
}

export class GroupOut {
    free(): void;
    [Symbol.dispose](): void;
    encrypt(plaintext: string): string;
    /**
     * Reads a kept session: vodozemac's pickle, or one libolm wrote.
     */
    static from_pickle(pickle: string, key: string): GroupOut;
    message_index(): number;
    constructor();
    pickle(key: string): string;
    session_id(): string;
    /**
     * The session's key at the index its next message takes.
     */
    session_key(): string;
}

/**
 * What a pre-key message gives when it starts a session: the session, and the text of that first message.
 */
export class InboundResult {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    /**
     * The session. It can be taken once.
     */
    take_session(): OlmSession;
    readonly plaintext: string;
}

/**
 * A fresh ML-KEM-1024 key pair: the public (encapsulation) key and the secret's 64-byte seed, both base64.
 */
export class KemKeyPair {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    readonly public: string;
    readonly secret: string;
}

/**
 * What encapsulating to a public key gives: the ciphertext to send, and the 32-byte secret both sides now share.
 */
export class KemSealed {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    readonly ciphertext: string;
    readonly shared: string;
}

export class OlmAccount {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Starts a session from a pre-key message. The message must name `identity_key` as its sender, and it uses up
     * the one-time key it was sealed to.
     */
    create_inbound(identity_key: string, body: string): InboundResult;
    /**
     * Starts a session with a device, from its identity key and a one-time key claimed for it.
     */
    create_outbound(identity_key: string, one_time_key: string): OlmSession;
    /**
     * The fallback key not yet marked as published: `{"<key id>":"<key>"}`, or `{}`.
     */
    fallback_key(): string;
    /**
     * Reads a kept account: vodozemac's pickle, or one libolm wrote.
     */
    static from_pickle(pickle: string, key: string): OlmAccount;
    generate_fallback_key(): void;
    generate_one_time_keys(count: number): void;
    /**
     * `{"curve25519":"...","ed25519":"..."}`
     */
    identity_keys(): string;
    mark_keys_as_published(): void;
    constructor();
    /**
     * The one-time keys not yet marked as published: `{"<key id>":"<key>", ...}`
     */
    one_time_keys(): string;
    pickle(key: string): string;
    sign(message: string): string;
}

/**
 * A sealed Olm message: its type (0 a pre-key message, 1 a normal one) and its body in base64.
 */
export class OlmSealed {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    readonly body: string;
    readonly type: number;
}

export class OlmSession {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    decrypt(kind: number, body: string): string;
    encrypt(plaintext: string): OlmSealed;
    /**
     * Reads a kept session: vodozemac's pickle, or one libolm wrote.
     */
    static from_pickle(pickle: string, key: string): OlmSession;
    /**
     * Whether a pre-key message belongs to this session (a repeat of the message that started it).
     */
    matches_inbound(body: string): boolean;
    pickle(key: string): string;
    session_id(): string;
}

/**
 * Checks an Ed25519 signature, strictly: a malleable signature or a weak key is refused.
 */
export function ed25519_verify(key: string, message: string, signature: string): void;

export function kem_decapsulate(secret: string, ciphertext: string): string;

export function kem_encapsulate(_public: string): KemSealed;

export function kem_generate(): KemKeyPair;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_groupin_free: (a: number, b: number) => void;
    readonly __wbg_groupopened_free: (a: number, b: number) => void;
    readonly __wbg_groupout_free: (a: number, b: number) => void;
    readonly __wbg_inboundresult_free: (a: number, b: number) => void;
    readonly __wbg_kemkeypair_free: (a: number, b: number) => void;
    readonly __wbg_kemsealed_free: (a: number, b: number) => void;
    readonly __wbg_olmaccount_free: (a: number, b: number) => void;
    readonly __wbg_olmsealed_free: (a: number, b: number) => void;
    readonly __wbg_olmsession_free: (a: number, b: number) => void;
    readonly ed25519_verify: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => void;
    readonly groupin_create: (a: number, b: number, c: number) => void;
    readonly groupin_decrypt: (a: number, b: number, c: number, d: number) => void;
    readonly groupin_export_session: (a: number, b: number, c: number) => void;
    readonly groupin_first_known_index: (a: number) => number;
    readonly groupin_from_pickle: (a: number, b: number, c: number, d: number, e: number) => void;
    readonly groupin_import: (a: number, b: number, c: number) => void;
    readonly groupin_pickle: (a: number, b: number, c: number, d: number) => void;
    readonly groupin_session_id: (a: number, b: number) => void;
    readonly groupopened_message_index: (a: number) => number;
    readonly groupopened_plaintext: (a: number, b: number) => void;
    readonly groupout_encrypt: (a: number, b: number, c: number, d: number) => void;
    readonly groupout_from_pickle: (a: number, b: number, c: number, d: number, e: number) => void;
    readonly groupout_message_index: (a: number) => number;
    readonly groupout_new: () => number;
    readonly groupout_pickle: (a: number, b: number, c: number, d: number) => void;
    readonly groupout_session_id: (a: number, b: number) => void;
    readonly groupout_session_key: (a: number, b: number) => void;
    readonly inboundresult_plaintext: (a: number, b: number) => void;
    readonly inboundresult_take_session: (a: number, b: number) => void;
    readonly kem_decapsulate: (a: number, b: number, c: number, d: number, e: number) => void;
    readonly kem_encapsulate: (a: number, b: number, c: number) => void;
    readonly kem_generate: (a: number) => void;
    readonly kemkeypair_public: (a: number, b: number) => void;
    readonly kemkeypair_secret: (a: number, b: number) => void;
    readonly kemsealed_ciphertext: (a: number, b: number) => void;
    readonly kemsealed_shared: (a: number, b: number) => void;
    readonly olmaccount_create_inbound: (a: number, b: number, c: number, d: number, e: number, f: number) => void;
    readonly olmaccount_create_outbound: (a: number, b: number, c: number, d: number, e: number, f: number) => void;
    readonly olmaccount_fallback_key: (a: number, b: number) => void;
    readonly olmaccount_from_pickle: (a: number, b: number, c: number, d: number, e: number) => void;
    readonly olmaccount_generate_fallback_key: (a: number) => void;
    readonly olmaccount_generate_one_time_keys: (a: number, b: number) => void;
    readonly olmaccount_identity_keys: (a: number, b: number) => void;
    readonly olmaccount_mark_keys_as_published: (a: number) => void;
    readonly olmaccount_new: () => number;
    readonly olmaccount_one_time_keys: (a: number, b: number) => void;
    readonly olmaccount_pickle: (a: number, b: number, c: number, d: number) => void;
    readonly olmaccount_sign: (a: number, b: number, c: number, d: number) => void;
    readonly olmsealed_body: (a: number, b: number) => void;
    readonly olmsealed_kind: (a: number) => number;
    readonly olmsession_decrypt: (a: number, b: number, c: number, d: number, e: number) => void;
    readonly olmsession_encrypt: (a: number, b: number, c: number, d: number) => void;
    readonly olmsession_from_pickle: (a: number, b: number, c: number, d: number, e: number) => void;
    readonly olmsession_matches_inbound: (a: number, b: number, c: number) => number;
    readonly olmsession_pickle: (a: number, b: number, c: number, d: number) => void;
    readonly olmsession_session_id: (a: number, b: number) => void;
    readonly __wbindgen_export: (a: number) => void;
    readonly __wbindgen_export2: () => number;
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __wbindgen_add_to_stack_pointer: (a: number) => number;
    readonly __wbindgen_export3: (a: number, b: number) => number;
    readonly __wbindgen_export4: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_export5: (a: number, b: number, c: number) => void;
    readonly __wbindgen_export6: (a: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
