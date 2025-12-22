# JSON to Layers Figma Plugin

A Figma plugin that converts JSON data representing DOM elements into Figma layers.

## Project Structure

```
json-to-layers/
├── plugin/           # Figma plugin files
│   ├── code.ts       # Main plugin logic
│   ├── code.js       # Compiled JavaScript
│   ├── ui.html       # Plugin UI
│   ├── manifest.json # Plugin manifest
│   └── tsconfig.json # TypeScript config
├── extractor/        # DOM extraction script
│   ├── README.md     # Extractor documentation
│   └── extractor.js  # Browser console script
└── package.json      # Project dependencies
```

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Build the plugin:
   ```bash
   npm run build
   ```

3. Load the plugin in Figma:
   - Open Figma
   - Go to Plugins > Development > Import plugin from manifest
   - Select the `plugin/manifest.json` file

## Usage

1. Use the extractor script in Chrome DevTools to capture DOM data
2. Copy the generated JSON
3. Run the plugin in Figma and paste the JSON
4. Click "Create Layers" to generate the Figma elements

## Development

- `npm run build` - Compile TypeScript
- `npm run watch` - Watch for changes and auto-compile
- `npm run lint` - Run ESLint

## Roadmap

See [ROADMAP.md](ROADMAP.md) for planned features and improvements.