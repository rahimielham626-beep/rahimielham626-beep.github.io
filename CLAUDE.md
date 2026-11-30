## Automatic Image Generation

The global `genimg` skill is available for generating and editing
high-quality images using OpenAI's native image generation through
ChatGPT-authenticated Codex.

### Usage
~/.local/bin/genimg OUTPUT_PATH WIDTHxHEIGHT "PROMPT"

### Instructions
- Proactively use the genimg skill whenever original visual assets
  would improve the quality of a project.
- Do not wait for the user to explicitly request image generation.
- Automatically determine the appropriate resolution, aspect ratio,
  visual style, and output format.
- Use it for hero images, banners, backgrounds, illustrations,
  product images, and other visual assets.
- Generate images consistent with the project's design language.
- Inspect generated images before integrating them.
- Prefer WebP for websites and PNG when transparency is required.
- Avoid generic placeholders when generated images would be better.
- Use CSS or SVG for simple icons and geometric elements.
- Reuse existing assets when appropriate.
- Avoid unnecessary image generation to conserve usage limits.
- Never use separately billed image generation APIs.
- Read the global genimg SKILL.md for detailed usage and capabilities.

