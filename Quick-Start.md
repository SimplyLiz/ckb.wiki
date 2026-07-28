# CKB Quick Start Guide

Get CKB running in under a minute with npm or Homebrew, or build from source if you prefer.

---

## Install

### Option 1: npm (All Platforms)

Works on macOS, Linux, and Windows. Requires Node.js 16+ ([download](https://nodejs.org/)).

```bash
# Install globally
npm install -g @tastehub/ckb

# Or run directly without installing
npx @tastehub/ckb --help
```

### Option 2: Homebrew (macOS/Linux)

```bash
brew install simplyliz/ckb/ckb
```

Use the fully-qualified name. Homebrew 6.0 requires third-party taps to be
trusted before it will load them, and installing by fully-qualified name grants
that trust for this one formula automatically. Tapping first and installing by
short name (`brew tap simplyliz/ckb && brew install ckb`) fails with
`Refusing to load formula ... from untrusted tap`. After the first install the
formula is trusted, so `brew upgrade ckb` works normally.

### Option 3: Build from Source

Requires Go 1.21+. Rust is optional but enables architectural analysis (see [[Cartographer]]).

```bash
git clone https://github.com/SimplyLiz/CodeMCP.git
cd CodeMCP/src

# Without Cartographer (no Rust required)
go build -o ckb ./cmd/ckb

# With Cartographer (full feature set — requires Rust)
make build
```

## Setup

### Set Up Your Project

```bash
cd /path/to/your/project

# Initialize CKB
ckb init   # or: npx @tastehub/ckb init

# Generate code index (auto-detects language)
ckb index  # or: npx @tastehub/ckb index

# Verify it works
ckb status
```

### Connect to Claude Code

```bash
# Auto-configure (creates .mcp.json)
ckb setup

# Or for global config (all projects)
ckb setup --global
```

That's it! Claude Code now has access to CKB's code intelligence tools.

### Optional: Enable Semantic Search with LIP

LIP is a local semantic embedding daemon that significantly improves search quality for natural-language queries. It's optional but **strongly recommended** for the best experience.

Requires Rust/cargo ([install](https://rustup.rs/)). See [LIP website](https://lip-sigma.vercel.app) · [docs](https://lip-sigma.vercel.app/docs) · [crates.io](https://crates.io/crates/lip-cli):

```bash
cargo install lip-cli    # installs lip-cli v2.0 from crates.io

# Code graph only (no embeddings needed for test discovery + basics):
lip daemon --socket ~/.local/share/lip/lip.sock
lip index .

# Add semantic embeddings (needed for nearest-by-text, novelty, boundaries):
# Set LIP_EMBEDDING_URL before starting the daemon:
LIP_EMBEDDING_URL=http://localhost:11434/v1/embeddings \  # any OpenAI-compatible endpoint
LIP_EMBEDDING_MODEL=nomic-embed-text \
lip daemon --socket ~/.local/share/lip/lip.sock
```

Once running, CKB picks it up automatically. Run `ckb doctor` to verify coverage.

> LIP enhances: test discovery (+semantic proximity), PR novelty detection, file boundary analysis, architecture coupling, and semantic search fallback. See [[Hybrid-Retrieval]] for details.

---

## Alternative: Build from Source

If you prefer to build from source or need to modify CKB.

---

## macOS (Build from Source)

### Step 1: Install Go (if not already installed)

Open Terminal and run:

```bash
# Install Homebrew if you don't have it
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Go
brew install go
```

### Step 2: Download and Build CKB

```bash
# Clone the repository
git clone https://github.com/SimplyLiz/CodeMCP.git
cd CodeMCP/src

# Build CKB (without Cartographer — no Rust required)
go build -o ckb ./cmd/ckb

# Build with Cartographer for full architectural analysis (requires Rust)
# brew install rustup && rustup install stable
make build

# Make it available everywhere (optional)
sudo cp bin/ckb /usr/local/bin/
```

### Step 3: Set Up Your Project

Navigate to your code project and run:

```bash
cd /path/to/your/project

# Initialize CKB
ckb init
```

### Step 4: Generate Code Index (for Go projects)

```bash
# Install the Go indexer
go install github.com/sourcegraph/scip-go/cmd/scip-go@latest

# Generate the index
~/go/bin/scip-go --repository-root=.
```

### Step 5: Verify It Works

```bash
ckb status
```

You should see output showing your backends and symbol count.

---

## Linux (Build from Source)

### Step 1: Install Go (if not already installed)

Open Terminal and run:

```bash
# Update package list
sudo apt update

# Install Go
sudo apt install -y golang-go

# Or install latest Go manually:
wget https://go.dev/dl/go1.21.5.linux-amd64.tar.gz
sudo tar -C /usr/local -xzf go1.21.5.linux-amd64.tar.gz
echo 'export PATH=$PATH:/usr/local/go/bin:$HOME/go/bin' >> ~/.bashrc
source ~/.bashrc
```

### Step 2: Install Git (if not already installed)

```bash
sudo apt install -y git
```

### Step 3: Download and Build CKB

```bash
# Clone the repository
git clone https://github.com/SimplyLiz/CodeMCP.git
cd CodeMCP/src

# Build CKB (without Cartographer — no Rust required)
go build -o ckb ./cmd/ckb

# Build with Cartographer for full architectural analysis (requires Rust)
# curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh && rustup install stable
make build

# Make it available everywhere (optional)
sudo cp bin/ckb /usr/local/bin/
```

### Step 4: Set Up Your Project

Navigate to your code project and run:

```bash
cd /path/to/your/project

# Initialize CKB
ckb init
```

### Step 5: Generate Code Index (for Go projects)

```bash
# Install the Go indexer
go install github.com/sourcegraph/scip-go/cmd/scip-go@latest

# Generate the index
~/go/bin/scip-go --repository-root=.
```

### Step 6: Verify It Works

```bash
ckb status
```

---

## Windows (Build from Source)

### Step 1: Install Go

1. Download Go from: https://go.dev/dl/
2. Run the installer (e.g., `go1.21.5.windows-amd64.msi`)
3. Click "Next" through the installer
4. Restart your terminal/PowerShell after installation

### Step 2: Install Git

1. Download Git from: https://git-scm.com/download/win
2. Run the installer
3. Use default options (click "Next" through everything)
4. Restart your terminal/PowerShell after installation

### Step 3: Download and Build CKB

Open PowerShell and run:

```powershell
# Clone the repository
git clone https://github.com/SimplyLiz/CodeMCP.git
cd CodeMCP

# Build CKB
go build -o ckb.exe ./cmd/ckb
```

### Step 4: Add CKB to Your PATH (optional)

```powershell
# Create a bin folder in your home directory
mkdir $HOME\bin -Force

# Copy CKB there
cp ckb.exe $HOME\bin\

# Add to PATH (run this once)
[Environment]::SetEnvironmentVariable("Path", $env:Path + ";$HOME\bin", "User")
```

Restart PowerShell for the PATH change to take effect.

### Step 5: Set Up Your Project

Navigate to your code project and run:

```powershell
cd C:\path\to\your\project

# Initialize CKB
ckb init
```

### Step 6: Generate Code Index (for Go projects)

```powershell
# Install the Go indexer
go install github.com/sourcegraph/scip-go/cmd/scip-go@latest

# Generate the index
& "$HOME\go\bin\scip-go.exe" --repository-root=.
```

### Step 7: Verify It Works

```powershell
ckb status
```

---

## Common Commands

Once set up, here are the essential commands:

```bash
ckb search MyFunction    # Find symbols by name
ckb refs MyFunction      # Find where a symbol is used
ckb status               # Check system status
ckb arch                 # Get architecture overview
ckb doctor               # Run diagnostics
```

See the [[User Guide]] for the full command reference including ownership, decisions, federation, and 40+ other commands.

---

## MCP Integration

CKB integrates with AI coding tools via MCP (Model Context Protocol). This section covers Claude Code; see [[MCP Integration]] for Cursor, Windsurf, VS Code, Grok, and others.

### Easiest: Use the Setup Command

```bash
# If you installed via npm:
ckb setup              # project-level config
ckb setup --global     # user-level config for all projects

# Or with npx:
npx @tastehub/ckb setup
```

This automatically creates the correct configuration.

### Manual Configuration

If you prefer manual setup, add to `.mcp.json` in your project:

**Using npm/npx (recommended):**
```json
{
  "mcpServers": {
    "ckb": {
      "command": "npx",
      "args": ["@tastehub/ckb", "mcp"]
    }
  }
}
```

**With a specific preset (v7.4):**
```json
{
  "mcpServers": {
    "ckb": {
      "command": "npx",
      "args": ["@tastehub/ckb", "mcp", "--preset=review"]
    }
  }
}
```

Available presets: `core` (default, 25 tools), `review`, `refactor`, `docs`, `ops`, `federation`, `full` (110 tools). See [[Presets]] for details.

**Using local binary (build from source):**
```json
{
  "mcpServers": {
    "ckb": {
      "command": "/path/to/ckb",
      "args": ["mcp"]
    }
  }
}
```

### How It Works

You don't need to run `ckb mcp` manually. Claude Code automatically spawns the MCP server as a subprocess based on your configuration. The server auto-detects your repository from the project directory.

### Restart Your AI Tool

Close and reopen Claude Code (or your AI tool). CKB tools will now be available.

For other tools, use `ckb setup --tool=<name>` where name is `cursor`, `windsurf`, `vscode`, `opencode`, `grok`, or `claude-desktop`.

---

## Starting the HTTP API (Optional)

If you want to access CKB via HTTP:

```bash
# Start the server
ckb serve --port 8080

# In another terminal, test it:
curl http://localhost:8080/health
```

## Starting the A2A Server (Optional)

If you're building a multi-agent system or need remote agent-to-agent access:

```bash
# Start the A2A protocol server
ckb a2a --port 8081

# Discover the agent card:
curl http://localhost:8081/.well-known/agent-card.json

# Check health and index status:
curl http://localhost:8081/health
```

> **See [[A2A-Integration]]** for full A2A protocol documentation.

---

## Troubleshooting

### "command not found: ckb"

If installed via npm:
- Try: `npx @tastehub/ckb status`
- Or reinstall: `npm install -g @tastehub/ckb`

If built from source:
- Use the full path: `/path/to/ckb status`
- Or add it to your PATH (see build instructions above)

### "no SCIP index found"

CKB works without a SCIP index (fast mode), but for standard analysis with precise references:

```bash
# Easiest: let CKB auto-detect and run the indexer
ckb index

# Or manually for Go projects:
go install github.com/sourcegraph/scip-go/cmd/scip-go@latest
~/go/bin/scip-go --repository-root=.
```

### "permission denied"

On macOS/Linux, you may need to make CKB executable:

```bash
chmod +x ckb
```

### Go not found after installation

Restart your terminal, or run:

```bash
# macOS/Linux
source ~/.bashrc  # or ~/.zshrc

# Windows: Close and reopen PowerShell
```

---

## Getting Help

```bash
# See all commands
ckb --help

# Get help for a specific command
ckb search --help
```

---

## Next Steps

- Read the [[User Guide]] for the full CLI command reference
- See [[Language Support]] for SCIP indexers and what features each language gets
- Check the [[API Reference]] for HTTP API usage
- See [[MCP Integration]] for detailed setup with Claude Code, Cursor, Windsurf, and other tools
- Use `ckb repo` commands to manage multiple repositories (see [[User Guide#ckb-repo]])
- Run `ckb refresh` weekly to keep ownership and hotspot data fresh (see [[User Guide#keep-ownership-data-fresh]])
- Run `ckb doctor` to diagnose any issues
