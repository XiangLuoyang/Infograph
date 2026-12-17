# Architecture & Process Topology Domain Grammar (`domain-packs/architecture`)

Load when importing external diagram/API sources (`Mermaid`, `Graphviz DOT`, `OpenAPI 3.x`) into Infograph's `ProcessIR` compiler (`flowchart-compiler.mjs`).

## Five Non-Negotiable Topology Laws
1. **Explicit Return Loops**: Every cycle/back-edge in an imported graph MUST be tagged `"role": "return"` so the router elevates it onto a perimeter highway rather than piercing core stages.
2. **Honest Alert Terminations**: Rejection, timeout, error, or abort terminal nodes MUST carry `"status": "alert"` and `"type": "end"` so failure exits remain visually distinct from normal completion.
3. **Preserve Ownership Lanes**: `subgraph` blocks (Mermaid) / `subgraph cluster_*` (DOT) / `tags` (OpenAPI) map directly to `ProcessIR.lanes`; never flatten multi-actor handoffs into a single undifferentiated lane.
4. **Decision Branch Clarity**: Every `decision` node with `>= 2` outgoing branches should carry concise labels on its branch edges so readers never guess yes/no polarity.
5. **No Orphan Nodes**: Every declared node must connect to at least one edge (unless explicitly marked standalone).
