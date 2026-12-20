import { createHmac, timingSafeEqual } from 'node:crypto';

export const DEFAULT_BASE_URL = 'https://api.getlooka.com';
export const VERSION = '0.5.0';

/** Request status; an expired request is read from `expiresAt`. */
export type RequestStatus = 'PENDING' | 'SENT' | 'FAILED' | 'SIGNED' | 'CANCELLED';

export interface CreateSignatureRequest {
  /** Required unless `notify` is `false`. */
  email?: string;
  /** Your own id; creating again with the same value returns the open request. */
  externalRef?: string;
  fullName?: string;
  lockPrefill?: boolean;
  language?: string;
  note?: string;
  metadata?: Record<string, string | number | boolean | null>;
  /** `false`: no email, you hand `signUrl` over yourself (e.g. to your app). */
  notify?: boolean;
  expiresInDays?: number;
  /** 5 to 1440; recommended when the person signs right away in an app. */
  expiresInMinutes?: number;
  returnUrl?: string;
}

export interface SignatureRequest {
  id: string;
  documentId: string;
  email?: string;
  fullName?: string;
  language: string;
  status: RequestStatus;
  externalRef?: string;
  metadata?: Record<string, unknown>;
  /** Personal link: give it to the signer or the mobile SDK, never log it. */
  signUrl?: string;
  embedUrl?: string;
  returnUrl?: string;
  expiresAt: string;
  sentAt?: string;
  signedAt?: string;
  reminderCount: number;
  createdAt: string;
  signatureId?: string;
  lockPrefill: boolean;
  /** `false` when created with a test key (`lk_test_…`). */
  livemode: boolean;
  /** Test mode: no email was sent, the recipient is not a member of your organization. */
  emailSkipped?: boolean;
  /** True when this call created the request, false when it already existed for this `externalRef`. */
  created?: boolean;
}

/** A field of a document; `config` holds its options (choices, optional, multiline). */
export interface DocumentField {
  key: string;
  type: 'name' | 'email' | 'phone' | 'text' | 'calendar' | 'checkbox' | 'signature' | string;
  label: string;
  page: number;
  order: number;
  left: number;
  top: number;
  width: number;
  height: number;
  config?: Record<string, unknown>;
}

export interface ConsentDocument {
  id: string;
  name: string;
  description?: string;
  language?: string;
  /** Only a deployed document can be signed. */
  deployed: boolean;
  deployedAt?: string;
  createdAt: string;
  updatedAt?: string;
  signatureCount: number;
  signUrl?: string;
  invitedOnly: boolean;
  folderId?: string;
  /** What signers see, when it differs from `name`. */
  publicTitle?: string;
  tags: string[];
  /** Returned by `documents.get` only. */
  fields?: DocumentField[];
}

/** One answer of a signature. */
export interface SignatureValue {
  key: string;
  type: string;
  label: string;
  value: string;
}

export interface Signature {
  id: string;
  documentId: string;
  fullName: string;
  email?: string;
  submittedAt: string;
  /** Fingerprints of the document as signed and of the answers. */
  documentHash: string;
  valuesHash: string;
  externalRef?: string;
  metadata?: Record<string, unknown>;
  /** Returned by `signatures.get` only. */
  values?: SignatureValue[];
  /** `false` for test mode. */
  livemode: boolean;
}

export type CaseStatus = 'IN_PROGRESS' | 'COMPLETED' | 'REFUSED' | 'CANCELLED';

export type CaseStepStatus = 'WAITING' | 'INVITED' | 'SIGNED' | 'REFUSED' | 'SKIPPED';

/** Roles and steps of a document signed by several people; `rule` `ANY`: one signer of the step is enough. */
export interface SigningWorkflow {
  /** The public link of the document starts a case. */
  openStart: boolean;
  steps: { rule: 'ALL' | 'ANY'; roles: { key: string; name: string; email?: string }[] }[];
}

export interface CreateSigningCase {
  /** Email of each role chosen at launch, by role key. */
  people?: Record<string, string>;
  /** Your own id; creating again with the same value returns the case, unless refused or cancelled. */
  externalRef?: string;
  language?: string;
  note?: string;
  metadata?: Record<string, string | number | boolean | null>;
  /** `false`: no invitation or reminder email, you hand each `signUrl` over yourself. */
  notify?: boolean;
}

export interface SigningCaseStep {
  /** Position of the step, from 1. */
  step: number;
  role: string;
  roleName: string;
  email?: string;
  fullName?: string;
  status: CaseStepStatus;
  invitedAt?: string;
  closedAt?: string;
  /** Why the signer refused. */
  reason?: string;
  /** Personal link, only while this person is expected: never log it. */
  signUrl?: string;
  embedUrl?: string;
  remindedAt?: string;
  reminderCount: number;
  error?: string;
}

export interface SigningCase {
  id: string;
  documentId: string;
  status: CaseStatus;
  currentStep: number;
  language: string;
  externalRef?: string;
  metadata?: Record<string, unknown>;
  notify: boolean;
  createdAt: string;
  closedAt?: string;
  cancelReason?: string;
  /** The final signature, once completed. */
  signatureId?: string;
  livemode: boolean;
  steps: SigningCaseStep[];
  /** True when this call launched the case, false when it already existed for this `externalRef`. */
  created?: boolean;
}

/** `data` of the `signing_case.*` webhooks. */
export interface SigningCaseEventData {
  documentId: string;
  caseId: string;
  externalRef?: string;
  metadata?: Record<string, unknown>;
  status: CaseStatus;
  /** `step_signed` and `refused`: who signed or refused. */
  step?: number;
  role?: string;
  roleName?: string;
  email?: string;
  fullName?: string;
  /** `completed`. */
  signatureId?: string;
  /** `refused` and `cancelled`. */
  reason?: string;
}

export type WebhookEventType = 'signature.completed' | 'investigator.signed' | 'request.expired' | 'ping'
  | 'signing_case.step_signed' | 'signing_case.completed' | 'signing_case.refused' | 'signing_case.cancelled';

export interface WebhookEvent<T = Record<string, unknown>> {
  id: string;
  type: WebhookEventType | string;
  createdAt: string;
  organizationId: string;
  /** `false` for test-mode events (only sent to test addresses). */
  livemode: boolean;
  /** Sample event sent by "Test" in the console. */
  test?: boolean;
  data: T;
}

export interface LookaSignOptions {
  /** API key `lk_live_…` (or `lk_test_…` for test mode): keep it on your server. */
  apiKey: string;
  baseUrl?: string;
  /** Per-call timeout in milliseconds (default 30 s). */
  timeoutMs?: number;
  /** Retries on 429 and 5xx when the call is safe to repeat (default 2). */
  maxRetries?: number;
  fetch?: typeof fetch;
  /** Refused by default: a key in a browser is public. */
  dangerouslyAllowBrowser?: boolean;
}

/** API error: `code` is stable (e.g. `consent.api.expiry_invalid`), `status` is the HTTP status. */
export class LookaSignError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string | null,
    readonly retryAfter: number | null = null,
    readonly body: unknown = null,
  ) {
    super(message);
    this.name = 'LookaSignError';
  }
}

export class LookaSignWebhookError extends Error {
  constructor(message: string, readonly reason: 'missing' | 'malformed' | 'expired' | 'mismatch' | 'invalid_json') {
    super(message);
    this.name = 'LookaSignWebhookError';
  }
}

export class LookaSign {
  readonly documents: Documents;
  readonly signatureRequests: SignatureRequests;
  readonly signatures: Signatures;
  readonly signingCases: SigningCases;
  readonly webhooks = webhooks;
  private readonly baseUrl: string;
  private readonly fetchImpl: typeof fetch;

  constructor(private readonly options: LookaSignOptions) {
    if (!options?.apiKey) throw new Error('LookaSign: apiKey is required');
    if (typeof (globalThis as any).window !== 'undefined' && !options.dangerouslyAllowBrowser) {
      throw new Error('LookaSign: do not use your API key in a browser or an app; call LOOKA Sign from your server');
    }
    this.baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, '');
    const f = options.fetch ?? globalThis.fetch;
    if (!f) throw new Error('LookaSign: fetch is not available (Node 18+ required)');
    this.fetchImpl = f.bind(globalThis);
    this.documents = new Documents(this);
    this.signatureRequests = new SignatureRequests(this);
    this.signatures = new Signatures(this);
    this.signingCases = new SigningCases(this);
  }

  /** @internal */
  async request<T>(method: string, path: string, body?: unknown, retry = method === 'GET',
    binary = false): Promise<{ status: number; data: T }> {
    const maxRetries = retry ? this.options.maxRetries ?? 2 : 0;
    for (let attempt = 0; ; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.options.timeoutMs ?? 30_000);
      let response: Response;
      try {
        response = await this.fetchImpl(this.baseUrl + '/consent/v1' + path, {
          method,
          signal: controller.signal,
          headers: {
            Authorization: `Bearer ${this.options.apiKey}`,
            Accept: binary ? 'application/pdf, application/problem+json' : 'application/json',
            'User-Agent': `looka-sign-node/${VERSION}`,
            ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
          },
          body: body === undefined ? undefined : JSON.stringify(body),
        });
      } catch (error) {
        clearTimeout(timer);
        if (attempt < maxRetries) {
          await sleep(backoff(attempt));
          continue;
        }
        throw new LookaSignError(`LOOKA Sign unreachable: ${(error as Error).message}`, 0, null);
      }
      clearTimeout(timer);
      if (response.ok) {
        if (binary) return { status: response.status, data: Buffer.from(await response.arrayBuffer()) as T };
        const text = await response.text();
        return { status: response.status, data: (text ? JSON.parse(text) : undefined) as T };
      }
      const retryAfter = Number(response.headers.get('Retry-After')) || null;
      if ((response.status === 429 || response.status >= 500) && attempt < maxRetries) {
        await sleep(retryAfter ? retryAfter * 1000 : backoff(attempt));
        continue;
      }
      const problem = await response.json().catch(() => null) as { code?: string; detail?: string; title?: string } | null;
      throw new LookaSignError(problem?.detail ?? problem?.title ?? `HTTP ${response.status}`, response.status,
        problem?.code ?? null, retryAfter, problem);
    }
  }
}

export class Documents {
  constructor(private readonly client: LookaSign) {}

  /** Active documents of your organization, newest first. `tag` and `q` (part of the name) ignore case. */
  list(filter: { q?: string; deployed?: boolean; tag?: string } = {}): Promise<ConsentDocument[]> {
    const query = new URLSearchParams();
    if (filter.q) query.set('q', filter.q);
    if (filter.deployed !== undefined) query.set('deployed', String(filter.deployed));
    if (filter.tag) query.set('tag', filter.tag);
    const q = query.toString();
    return this.client.request<ConsentDocument[]>('GET', `/documents${q ? '?' + q : ''}`).then(r => r.data);
  }

  /** One document with its fields. */
  get(documentId: string): Promise<ConsentDocument> {
    return this.client.request<ConsentDocument>('GET', `/documents/${segment(documentId)}`).then(r => r.data);
  }
}

export class SignatureRequests {
  constructor(private readonly client: LookaSign) {}

  /** Creates a request; with `externalRef` the call is safe to retry and returns the open request. */
  async create(documentId: string, params: CreateSignatureRequest): Promise<SignatureRequest> {
    const { status, data } = await this.client.request<SignatureRequest>('POST',
      `/documents/${segment(documentId)}/signature-requests`, params, !!params.externalRef);
    return { ...data, created: status === 201 };
  }

  get(requestId: string): Promise<SignatureRequest> {
    return this.client.request<SignatureRequest>('GET', `/signature-requests/${segment(requestId)}`).then(r => r.data);
  }

  list(documentId: string, filter: { externalRef?: string; status?: RequestStatus } = {}): Promise<SignatureRequest[]> {
    const query = new URLSearchParams();
    if (filter.externalRef) query.set('externalRef', filter.externalRef);
    if (filter.status) query.set('status', filter.status);
    const q = query.toString();
    return this.client.request<SignatureRequest[]>('GET',
      `/documents/${segment(documentId)}/signature-requests${q ? '?' + q : ''}`).then(r => r.data);
  }

  remind(requestId: string): Promise<SignatureRequest> {
    return this.client.request<SignatureRequest>('POST', `/signature-requests/${segment(requestId)}/remind`).then(r => r.data);
  }

  async cancel(requestId: string): Promise<void> {
    await this.client.request<void>('DELETE', `/signature-requests/${segment(requestId)}`, undefined, true);
  }

  /** True only when LOOKA Sign confirms the signature: trust this, not the result an app reports. */
  async isSigned(requestId: string): Promise<boolean> {
    return (await this.get(requestId)).status === 'SIGNED';
  }
}

/** Signatures received, and their signed PDF. */
export class Signatures {
  constructor(private readonly client: LookaSign) {}

  /** Newest first; `externalRef` keeps those made through a request with that reference. */
  list(documentId: string, filter: { externalRef?: string } = {}): Promise<Signature[]> {
    const query = new URLSearchParams();
    if (filter.externalRef) query.set('externalRef', filter.externalRef);
    const q = query.toString();
    return this.client.request<Signature[]>('GET',
      `/documents/${segment(documentId)}/signatures${q ? '?' + q : ''}`).then(r => r.data);
  }

  /** One signature with its answers. */
  get(signatureId: string): Promise<Signature> {
    return this.client.request<Signature>('GET', `/signatures/${segment(signatureId)}`).then(r => r.data);
  }

  /** The signed PDF with its certificate. Default language: the one of the request. */
  pdf(signatureId: string, options: { language?: 'fr' | 'en' } = {}): Promise<Buffer> {
    const q = options.language ? `?language=${options.language}` : '';
    return this.client.request<Buffer>('GET', `/signatures/${segment(signatureId)}/pdf${q}`, undefined, true, true)
      .then(r => r.data);
  }
}

/** Documents signed by several people in order. The workflow itself is set up in the LOOKA Sign editor. */
export class SigningCases {
  constructor(private readonly client: LookaSign) {}

  /** Roles and steps of a document. */
  workflow(documentId: string): Promise<SigningWorkflow> {
    return this.client.request<SigningWorkflow>('GET', `/documents/${segment(documentId)}/workflow`).then(r => r.data);
  }

  /** Launches a case and invites the first step; with `externalRef` the call is safe to retry. */
  async create(documentId: string, params: CreateSigningCase): Promise<SigningCase> {
    const { status, data } = await this.client.request<SigningCase>('POST',
      `/documents/${segment(documentId)}/signing-cases`, params, !!params.externalRef);
    return { ...data, created: status === 201 };
  }

  get(caseId: string): Promise<SigningCase> {
    return this.client.request<SigningCase>('GET', `/signing-cases/${segment(caseId)}`).then(r => r.data);
  }

  list(documentId: string, filter: { externalRef?: string; status?: CaseStatus } = {}): Promise<SigningCase[]> {
    const query = new URLSearchParams();
    if (filter.externalRef) query.set('externalRef', filter.externalRef);
    if (filter.status) query.set('status', filter.status);
    const q = query.toString();
    return this.client.request<SigningCase[]>('GET',
      `/documents/${segment(documentId)}/signing-cases${q ? '?' + q : ''}`).then(r => r.data);
  }

  cancel(caseId: string, options: { reason?: string } = {}): Promise<SigningCase> {
    return this.client.request<SigningCase>('POST', `/signing-cases/${segment(caseId)}/cancel`, options).then(r => r.data);
  }

  /** Emails the same link again; at most one reminder every 10 minutes. */
  remind(caseId: string, role: string): Promise<SigningCase> {
    return this.client.request<SigningCase>('POST', `${step(caseId, role)}/remind`).then(r => r.data);
  }

  /** Another signer for a role that has not signed; the previous link stops working. */
  replace(caseId: string, role: string, email: string): Promise<SigningCase> {
    return this.client.request<SigningCase>('PUT', step(caseId, role), { email }).then(r => r.data);
  }
}

export interface VerifyOptions {
  /** Accepted clock skew in seconds (default 300). */
  toleranceSeconds?: number;
  /** Current time in seconds, for tests. */
  now?: number;
}

export const webhooks = {
  /**
   * Checks `Looka-Signature` against the raw body, exactly as received, and returns the event.
   * Throws `LookaSignWebhookError` when the signature is missing, wrong or too old.
   */
  verify<T = Record<string, unknown>>(rawBody: string | Uint8Array, signatureHeader: string | null | undefined,
    secret: string, options: VerifyOptions = {}): WebhookEvent<T> {
    if (!secret) throw new Error('LookaSign: webhook secret is required');
    if (!signatureHeader) throw new LookaSignWebhookError('Missing Looka-Signature header', 'missing');
    const parts = new Map<string, string[]>();
    for (const item of signatureHeader.split(',')) {
      const [k, v] = item.split('=', 2).map(s => s?.trim());
      if (k && v) parts.set(k, [...(parts.get(k) ?? []), v]);
    }
    const t = Number(parts.get('t')?.[0]);
    const candidates = parts.get('v1') ?? [];
    if (!Number.isInteger(t) || !candidates.length) throw new LookaSignWebhookError('Malformed Looka-Signature header', 'malformed');
    const now = options.now ?? Math.floor(Date.now() / 1000);
    if (Math.abs(now - t) > (options.toleranceSeconds ?? 300)) {
      throw new LookaSignWebhookError('Webhook timestamp outside tolerance', 'expired');
    }
    const body = typeof rawBody === 'string' ? Buffer.from(rawBody, 'utf8') : Buffer.from(rawBody);
    const expected = createHmac('sha256', secret).update(`${t}.`).update(body).digest();
    const ok = candidates.some(c => {
      const given = /^[0-9a-f]{64}$/i.test(c) ? Buffer.from(c, 'hex') : null;
      return !!given && timingSafeEqual(given, expected);
    });
    if (!ok) throw new LookaSignWebhookError('Webhook signature mismatch', 'mismatch');
    try {
      return JSON.parse(body.toString('utf8')) as WebhookEvent<T>;
    } catch {
      throw new LookaSignWebhookError('Webhook body is not JSON', 'invalid_json');
    }
  },

  /** Builds a `Looka-Signature` header, to test your endpoint locally. */
  sign(rawBody: string, secret: string, timestamp = Math.floor(Date.now() / 1000)): string {
    return `t=${timestamp},v1=${createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest('hex')}`;
  },
};

function segment(id: string): string {
  if (!id) throw new Error('LookaSign: id is required');
  return encodeURIComponent(id);
}

function step(caseId: string, role: string): string {
  return `/signing-cases/${segment(caseId)}/steps/${segment(role)}`;
}

function backoff(attempt: number): number {
  return Math.min(8000, 500 * 2 ** attempt) + Math.floor(Math.random() * 250);
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export default LookaSign;
