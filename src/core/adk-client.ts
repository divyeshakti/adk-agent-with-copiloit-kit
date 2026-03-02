/**
 * ADK API Client — thin wrapper around the adk api_server REST endpoints.
 *
 * Default base URL assumes Vite proxy at /api → http://localhost:8000
 */

const DEFAULT_BASE = '/api';

export interface ADKSession {
  id: string;
  app_name?: string;
  appName?: string;
  user_id?: string;
  userId?: string;
  state?: Record<string, unknown>;
  events?: unknown[];
}

export interface ADKApp {
  name: string;
}

// ---------------------------------------------------------------------------
// List available agent apps
// ---------------------------------------------------------------------------

export async function listApps(base = DEFAULT_BASE): Promise<string[]> {
  const res = await fetch(`${base}/list-apps`);
  if (!res.ok) throw new Error(`listApps failed: ${res.status}`);
  const apps: string[] = await res.json();
  // adk api_server <agent> serves a single agent but often returns [] from
  // /list-apps. Probe known agent names by attempting to list sessions.
  if (apps.length === 0) {
    const probes = KNOWN_AGENTS;
    const found: string[] = [];
    await Promise.all(
      probes.map(async (name) => {
        try {
          const r = await fetch(
            `${base}/apps/${name}/users/_probe/sessions`,
          );
          if (r.ok) found.push(name);
        } catch {
          // ignore
        }
      }),
    );
    return found;
  }
  return apps;
}

/**
 * Agent names to probe when /list-apps returns [].
 * Add new agent folder names here as you create them.
 */
const KNOWN_AGENTS = ['content_creator'];

// ---------------------------------------------------------------------------
// Session management
// ---------------------------------------------------------------------------

export async function createSession(
  appName: string,
  userId: string,
  base = DEFAULT_BASE,
): Promise<ADKSession> {
  const res = await fetch(`${base}/apps/${appName}/users/${userId}/sessions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  if (!res.ok) throw new Error(`createSession failed: ${res.status}`);
  return res.json();
}

export async function listSessions(
  appName: string,
  userId: string,
  base = DEFAULT_BASE,
): Promise<ADKSession[]> {
  const res = await fetch(`${base}/apps/${appName}/users/${userId}/sessions`);
  if (!res.ok) throw new Error(`listSessions failed: ${res.status}`);
  return res.json();
}

export async function getSession(
  appName: string,
  userId: string,
  sessionId: string,
  base = DEFAULT_BASE,
): Promise<ADKSession> {
  const res = await fetch(
    `${base}/apps/${appName}/users/${userId}/sessions/${sessionId}`,
  );
  if (!res.ok) throw new Error(`getSession failed: ${res.status}`);
  return res.json();
}

// ---------------------------------------------------------------------------
// Artifacts
// ---------------------------------------------------------------------------

export interface ADKArtifact {
  inlineData: {
    data: string; // base64
    mimeType: string;
  };
}

export async function getArtifact(
  appName: string,
  userId: string,
  sessionId: string,
  artifactName: string,
  base = DEFAULT_BASE,
): Promise<ADKArtifact> {
  const res = await fetch(
    `${base}/apps/${appName}/users/${userId}/sessions/${sessionId}/artifacts/${encodeURIComponent(artifactName)}`,
  );
  if (!res.ok) throw new Error(`getArtifact failed: ${res.status}`);
  return res.json();
}

// ---------------------------------------------------------------------------
// The SSE streaming endpoint URL builder
// ---------------------------------------------------------------------------

export function getRunSSEUrl(base = DEFAULT_BASE): string {
  return `${base}/run_sse`;
}

export function buildRunSSEBody(
  appName: string,
  userId: string,
  sessionId: string,
  text: string,
) {
  return {
    app_name: appName,
    user_id: userId,
    session_id: sessionId,
    new_message: {
      role: 'user' as const,
      parts: [{ text }],
    },
  };
}
