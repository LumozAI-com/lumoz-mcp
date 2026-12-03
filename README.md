# LumozAI MCP Server

Official Model Context Protocol (MCP) server for [LumozAI](https://lumozai.com/mcp) — giving Claude, Cursor, Windsurf, VS Code, and any MCP-compatible agent direct access to **73+ generative AI models** for images, video, voice/TTS, music, SFX, rigged 3D game assets, rigged 2D explainer characters, vision, and verified agent skills.

- **Remote Streamable HTTP Endpoint:** `https://lumozai.com/api/mcp`
- **Local `stdio` Bridge:** `npx -y lumoz-mcp` (zero external dependencies, Node.js 18+)
- **Pay-as-you-go:** No monthly subscription required; failed async jobs charge `$0.00`.

---

## Quick Start

Get an API key at [lumozai.com/panel#api-keys](https://lumozai.com/panel#api-keys) (free discovery tools work without a key).

### Option 1: Remote HTTP (Claude Code, Cursor, Windsurf)

```json
{
  "mcpServers": {
    "lumozai": {
      "url": "https://lumozai.com/api/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_LUMOZ_API_KEY"
      }
    }
  }
}
```

### Option 2: `npx` stdio Bridge (Claude Desktop & any stdio MCP client)

```json
{
  "mcpServers": {
    "lumozai": {
      "command": "npx",
      "args": ["-y", "lumoz-mcp"],
      "env": {
        "LUMOZ_API_KEY": "YOUR_LUMOZ_API_KEY"
      }
    }
  }
}
```

---

## Available Tools

| Category | Tools | Highlights |
|---|---|---|
| **Image Generation** | `lumoz_generate_image`, `lumoz_run_model` | Flagship **Lumoz Image** with 4 modes: `fast` ($0.010), `balanced` ($0.036), `auto` ($0.042), `ultra` ($0.072), plus editing & multi-reference support |
| **Video Generation** | `lumoz_generate_video`, `lumoz_check_job`, `lumoz_list_jobs` | Async text-to-video, image-to-video, and start-to-end frame morphing (never hits gateway timeouts) |
| **3D Game Asset Stack** | `lumoz_generate_3d_asset`, `lumoz_generate_3d_character`, `lumoz_generate_prop_kit`, `lumoz_generate_environment_pack`, `lumoz_generate_skybox`, `lumoz_optimize_3d` | Single-GLB multi-clip rigged humanoid characters (idle/walk/run/attack/jump), themed prop kits, 2K/4K PBR terrain + equirectangular skyboxes |
| **2D Explainer Characters** | `lumoz_generate_2d_character`, `lumoz_list_2d_character_presets` | Seek-safe rigged 2D vector hosts & 10-layer AI cutout puppets with 2-bone IK, auto-blink, and TTS viseme lip-sync |
| **Audio, Voice & Music** | `lumoz_generate_tts`, `lumoz_generate_bgm`, `lumoz_generate_sfx` | Studio TTS with optional Preston Blair lip-sync visemes, instant voice cloning, looping BGM, and game SFX |
| **Vision & Utilities** | `lumoz_vision`, `lumoz_run_microservice`, `lumoz_create_upload_url`, `lumoz_upload_media` | Multimodal image/video analysis, background removal, upscaling, and short-lived signed uploads for sandboxed agents |
| **Discovery & Skills** | `lumoz_list_models`, `lumoz_get_model_schema`, `lumoz_list_skills`, `lumoz_get_skill`, `lumoz_get_balance` | Browse all 73+ models, schemas, account balance, and verified open-source `SKILL.md` agent workflows |

---

## Live Examples & Use Cases

- **Build a playable 3D game in Claude with Lumoz MCP:** [lumozai.com/use-cases/make-3d-game-with-claude-mcp](https://lumozai.com/use-cases/make-3d-game-with-claude-mcp)
- **Create UGC product videos end-to-end with Lumoz MCP:** [lumozai.com/use-cases/make-ugc-video-with-lumozai-mcp](https://lumozai.com/use-cases/make-ugc-video-with-lumozai-mcp)
- **Full MCP Documentation:** [lumozai.com/mcp](https://lumozai.com/mcp)
- **Community & Discussion:** [Join our Discord](https://discord.gg/T9BApvVY9)

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `LUMOZ_API_KEY` | For paid generation | Your LumozAI API key from [lumozai.com/panel#api-keys](https://lumozai.com/panel#api-keys) |
| `LUMOZ_MCP_URL` | No | Custom MCP endpoint (default: `https://lumozai.com/api/mcp`) |
| `LUMOZ_DEBUG` | No | Set to `1` to log bridge debug messages to `stderr` |

## License

MIT © [LumozAI](https://lumozai.com)
