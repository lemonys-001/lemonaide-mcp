import { useCallback, useEffect, useState } from "react";
import { api, type McpConnection, type Me } from "../lib/api";
import { supabase } from "../lib/supabase";
import { Badge, Button, EmptyState, ErrorBanner, Input, Spinner, timeAgo } from "../components/ui";

export function SettingsPage({ me, onMeChanged, onDeleted }: { me: Me | null; onMeChanged: (me: Me) => void; onDeleted: () => void }) {
  const [connections, setConnections] = useState<McpConnection[] | null>(null);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [renaming, setRenaming] = useState(false);

  const load = useCallback(async () => {
    try {
      setConnections(await api.listConnections());
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setConnections([]);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function revoke(grantId: string, clientName: string | null) {
    if (!window.confirm(`Disconnect ${clientName ?? "this client"}? It will lose access immediately.`)) return;
    try {
      await api.revokeConnection(grantId);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  async function rename() {
    const username = newUsername.trim().toLowerCase();
    if (!username || !me || username === me.username) return;
    setRenaming(true);
    setError("");
    try {
      const res = await api.renameMe(username);
      const fresh = await api.me();
      onMeChanged({ ...fresh, username: res.username });
      setNewUsername("");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setRenaming(false);
    }
  }

  async function deleteAccount() {
    if (!me) return;
    const answer = window.prompt(
      `This permanently deletes your account, all projects, deployments and MCP connections. Type your username "${me.username}" to confirm:`,
    );
    if (answer !== me.username) return;
    setDeleting(true);
    setError("");
    try {
      await api.deleteAccount();
      await supabase().auth.signOut();
      try { localStorage.clear(); } catch { /* private mode */ }
      onDeleted();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setDeleting(false);
    }
  }

  return (
    <section>
      <header className="page-head">
        <div>
          <h1>Settings</h1>
          <p className="muted">Account, connected MCP clients, and session controls.</p>
        </div>
        <button
          className="linkish small"
          onClick={async () => {
            await supabase().auth.signOut();
            window.location.hash = "#/";
            window.location.reload();
          }}
        >
          Sign out
        </button>
      </header>

      <ErrorBanner message={error} onDismiss={() => setError("")} />

      <div className="stack narrow">
        <div className="card">
          <div className="panel-head">
            <strong>Account</strong>
          </div>
          {me ? (
            <div className="account-grid">
              <div>
                <span className="muted small">Username</span>
                <div>
                  <strong>{me.username}</strong>
                </div>
                <div className="row gap" style={{ marginTop: 8 }}>
                  <Input
                    value={newUsername}
                    onChange={(v) => setNewUsername(v)}
                    placeholder="new-username"
                    name="username"
                    autoComplete="username"
                  />
                  <Button variant="ghost" disabled={renaming || !newUsername.trim()} onClick={rename}>
                    {renaming ? "Saving…" : "Rename"}
                  </Button>
                </div>
                <p className="muted small" style={{ margin: "8px 0 0", maxWidth: "46ch" }}>
                  Renaming moves your published apps to /{newUsername.trim().toLowerCase() || "new-username"}/ and breaks old links.
                </p>
              </div>
              <div>
                <span className="muted small">Display name</span>
                <div>{me.displayName ?? "—"}</div>
              </div>
            </div>
          ) : (
            <Spinner />
          )}
        </div>

        <div className="card">
          <div className="panel-head">
            <strong>MCP connections</strong>
            {connections !== null && connections.length > 0 && <Badge tone="muted">{connections.length}</Badge>}
          </div>
          <p className="muted small">
            Clients you've approved (Claude, OpenCode, …). Revoking one cuts its token access immediately; the client
            must authorize again to reconnect.
          </p>
          {connections === null ? (
            <Spinner />
          ) : connections.length === 0 ? (
            <EmptyState
              title="No MCP clients connected"
              body="Add this server in your MCP client, then approve it here:"
              action={<McpUrl />}
            />
          ) : (
            <ul className="conn-list">
              {connections.map((c) => (
                <li key={c.grantId} className="conn-row">
                  <div>
                    <strong>{c.clientName ?? c.clientId}</strong>
                    <div className="muted small row gap" style={{ flexWrap: "wrap" }}>
                      <span>{c.scopes.join(" ")}</span>
                      <span>authorized {timeAgo(c.createdAt)}</span>
                      {c.lastUsedAt && <span>last used {timeAgo(c.lastUsedAt)}</span>}
                    </div>
                  </div>
                  <Button small variant="danger" onClick={() => void revoke(c.grantId, c.clientName)}>
                    Revoke
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card danger-zone">
          <div className="panel-head">
            <strong>Delete account</strong>
          </div>
          <p className="muted small">
            Permanently removes your account, every project, deployment, and MCP connection. There is no undo.
          </p>
          <Button variant="danger" disabled={!me || deleting} onClick={() => void deleteAccount()}>
            {deleting ? "Deleting…" : "Delete my account"}
          </Button>
        </div>
      </div>
    </section>
  );
}

function McpUrl() {
  const url = `${window.location.origin}/mcp`;
  const [copied, setCopied] = useState(false);
  return (
    <div className="row gap" style={{ flexWrap: "wrap" }}>
      <code className="route-plate">{url}</code>
      <Button
        small
        variant="ghost"
        onClick={() => {
          void navigator.clipboard
            ?.writeText(url)
            .then(() => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1600);
            })
            .catch(() => undefined);
        }}
      >
        {copied ? "Copied" : "Copy"}
      </Button>
    </div>
  );
}
