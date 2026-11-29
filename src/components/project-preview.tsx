import {
  ArrowUpRight,
  Check,
  Search,
  MoreHorizontal,
  Plus,
  Command,
  LayoutDashboard,
  FolderKanban,
  Users,
  Settings2,
  ArrowRight,
  MousePointer2,
  Play,
  Mail,
  FileText,
  ShieldCheck,
} from "lucide-react";
export function ProjectPreview({
  kind = "blue",
  compact = false,
}: {
  kind?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={`project-art ${kind} ${compact ? "compact" : ""}`}
      aria-label="Illustrative interface concept, not a live product"
    >
      {kind === "blue" ? (
        <div className="orbit-app">
          <aside>
            <div className="orbit-name">
              <Command size={15} /> orbit<span>®</span>
            </div>
            <span>
              <LayoutDashboard />
              Overview
            </span>
            <span className="selected">
              <FolderKanban />
              Projects
            </span>
            <span>
              <Users />
              Team
            </span>
            <span>
              <Settings2 />
              Settings
            </span>
            <div className="orbit-team">
              <span>O</span>Orbit team
            </div>
          </aside>
          <div className="orbit-content">
            <div className="mock-breadcrumb">
              Workspace <span>/</span> Overview
              <Search size={11} />
            </div>
            <div className="mock-title">
              <div>
                <small>GOOD MORNING, ALEX</small>
                <strong>Your workspace, at a glance.</strong>
              </div>
              <div className="mock-button">
                <Plus size={9} />
                New project
              </div>
            </div>
            <div className="mock-metrics">
              {[
                ["Active projects", "12", "+2 this month"],
                ["Tasks completed", "84", "On the right track"],
                ["Team members", "8", "Working together"],
              ].map(([label, value, note]) => (
                <div key={label}>
                  <small>{label}</small>
                  <strong>{value}</strong>
                  <em>{note}</em>
                </div>
              ))}
            </div>
            <div className="mock-subhead">
              Recent projects <MoreHorizontal size={12} />
            </div>
            <div className="mock-project">
              <div className="mock-project-icon">
                <FolderKanban size={14} />
              </div>
              <div>
                <strong>Website redesign</strong>
                <small>Design & development</small>
              </div>
              <b>In progress</b>
              <span>•••</span>
            </div>
            <div className="mock-progress">
              <i />
            </div>
            <div className="mock-project">
              <div className="mock-project-icon green">
                <LayersIcon />
              </div>
              <div>
                <strong>Mobile experience</strong>
                <small>Product design</small>
              </div>
              <b>In review</b>
              <span>•••</span>
            </div>
            <div className="mock-progress">
              <i style={{ width: "80%" }} />
            </div>
          </div>
        </div>
      ) : kind === "purple" ? (
        <div className="flow-app">
          <div className="flow-top">
            <span>
              <Command size={14} />
              flow<span className="flow-ai">AI</span>
            </span>
            <span>
              Workflow builder <MoreHorizontal size={16} />
            </span>
          </div>
          <div className="flow-title">
            Turn busywork into <em>better work.</em>
            <small>A little automation. A lot more possibility.</small>
          </div>
          <div className="flow-nodes">
            <div>
              <Mail size={19} />
              <strong>New request</strong>
              <small>Capture the details</small>
            </div>
            <ArrowRight size={20} />
            <div className="flow-node-ai">
              <Command size={19} />
              <strong>AI drafts a brief</strong>
              <small>Organize & summarize</small>
            </div>
            <ArrowRight size={20} />
            <div>
              <ShieldCheck size={19} />
              <strong>Human review</strong>
              <small>Approve the next step</small>
            </div>
          </div>
          <div className="flow-bottom">
            <span>
              <i />
              Illustrative workflow
            </span>
            <span>
              <Play size={10} />
              Built with intention
            </span>
          </div>
        </div>
      ) : (
        <div className="store-app">
          <div className="store-nav">
            <strong>forma.</strong>
            <span>Living &nbsp; Objects &nbsp; Our story</span>
            <span>Bag (0)</span>
          </div>
          <div className="store-body">
            <div>
              <small>MADE FOR THE EVERYDAY</small>
              <strong>
                Less, but
                <br />
                <i>better.</i>
              </strong>
              <p>
                Thoughtful objects.
                <br />A calmer kind of living.
              </p>
              <span className="store-shop">
                Explore the collection
                <ArrowUpRight size={11} />
              </span>
            </div>
            <div className="still-life">
              <div className="vase">
                <span />
              </div>
              <div className="vase vase-small">
                <span />
              </div>
              <div className="pedestal" />
            </div>
          </div>
          <div className="store-bottom">
            Considered design. Everyday beauty.<span>01 — 03</span>
          </div>
        </div>
      )}
    </div>
  );
}
function LayersIcon() {
  return <FileText size={14} />;
}
export function HeroVisual() {
  return (
    <div className="hero-visual">
      <div className="visual-grid" />
      <div className="floating-label top-label">
        <span className="mini-icon">
          <Command size={15} />
        </span>
        <div>
          <strong>From idea to impact</strong>
          <small>Thoughtfully designed. Purposefully built.</small>
        </div>
        <Check size={15} />
      </div>
      <div className="hero-window">
        <div className="window-bar">
          <span className="window-dots">
            <i />
            <i />
            <i />
          </span>
          <span>YOUR NEXT BIG THING</span>
          <span>
            <MoreHorizontal size={16} />
          </span>
        </div>
        <div className="hero-window-content">
          <div className="window-heading">
            <span className="project-symbol">
              <Command size={18} />
            </span>
            <div>
              <strong>Something great starts here.</strong>
              <small>Your idea. Our next challenge.</small>
            </div>
            <span className="build-badge">LET’S BUILD</span>
          </div>
          <div className="journey">
            <div>
              <span>
                <FileText size={16} />
              </span>
              <small>Your idea</small>
            </div>
            <i />
            <div>
              <span>
                <Command size={16} />
              </span>
              <small>Our expertise</small>
            </div>
            <i />
            <div>
              <span className="journey-active">
                <Check size={18} />
              </span>
              <small>Real impact</small>
            </div>
          </div>
          <div className="code-preview">
            <div>
              <span>01</span>
              <code>
                <b>const</b> yourNextBigThing = {"{"}
              </code>
            </div>
            <div>
              <span>02</span>
              <code>
                &nbsp; idea: <em>&quot;Something worth building&quot;</em>,
              </code>
            </div>
            <div>
              <span>03</span>
              <code>
                &nbsp; approach: <em>&quot;Thoughtful by design&quot;</em>,
              </code>
            </div>
            <div>
              <span>04</span>
              <code>
                &nbsp; possibilities: <b>Infinity</b>
              </code>
            </div>
            <div>
              <span>05</span>
              <code>{"}"};</code>
              <i className="code-cursor" />
            </div>
          </div>
          <div className="window-footer">
            <span>
              <i />
              Built around your goals
            </span>
            <span>
              Human-led. AI-assisted.
              <ShieldCheck size={12} />
            </span>
          </div>
        </div>
      </div>
      <div className="floating-label bottom-label">
        <span className="success-icon">
          <Check size={17} />
        </span>
        <div>
          <strong>Great ideas deserve to be real.</strong>
          <small>Let’s make yours happen.</small>
        </div>
        <ArrowUpRight size={17} />
      </div>
      <div className="cursor-label">
        <MousePointer2 size={19} fill="currentColor" />
        <span>Your next chapter</span>
      </div>
    </div>
  );
}
