import { AdBanner } from "../components/AdBanner";
import { Button } from "../components/ui";

export function HomePage({ onGetStarted }: { onGetStarted: () => void }) {
  return (
    <main className="hero">
      <div className="hero-inner">
        <div className="brand">
          Lemon<em>AI</em>de
        </div>
        <h1>Your agent builds the app. You watch it go live.</h1>
        <p className="muted">
          Create, build, and deploy static web apps from Claude or any MCP client — with build
          logs, deploys, and rollbacks in one panel.
        </p>
        <div className="hero-ctas">
          <Button onClick={onGetStarted}>Get started</Button>
          <Button variant="ghost" onClick={() => (window.location.hash = "#/docs")}>
            Install MCP
          </Button>
        </div>
        <div className="hero-plate">
          <span className="route-plate">
            /me/<strong>my-first-app</strong>
          </span>
          <p className="muted small">One URL per project. The agent does the rest.</p>
        </div>
        <ol className="hero-steps">
          <li>
            <span className="step-num">1</span>
            <div>
              <strong>Install the MCP server</strong>
              <p className="muted">Add one URL in Claude, OpenCode, or any MCP client.</p>
            </div>
          </li>
          <li>
            <span className="step-num">2</span>
            <div>
              <strong>Ask for an app</strong>
              <p className="muted">“Build me a reading list with a dark theme.” Files, builds and deploys follow.</p>
            </div>
          </li>
          <li>
            <span className="step-num">3</span>
            <div>
              <strong>Open the live URL</strong>
              <p className="muted">Publish from the dashboard, roll back any earlier build.</p>
            </div>
          </li>
        </ol>
      </div>
      <AdBanner />
    </main>
  );
}
