# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview, interactive color wheel, and AI-powered color recommendations.

## Features

- **🎨 Interactive Color Wheel**: Select colors visually on an intuitive color wheel interface
- **🔄 Dual Selection Modes**:
  - **Free Mode**: Manually select two colors to create custom gradients
  - **Recommend Mode**: AI-powered color scheme recommendations based on color theory
- **🎯 Smart Color Algorithms**: Implements professional color theory including:
  - Complementary colors (180° apart)
  - Analogous colors (adjacent hues)
  - Triadic colors (120° apart)
  - Split-complementary colors
  - Tetradic colors (square scheme)
  - Monochromatic colors
- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Color Selection Modes

### Free Mode
In Free Mode, you can:
- Select primary and secondary colors using the interactive color wheel
- Adjust saturation and lightness with sliders
- Generate smooth gradients between your selected colors
- Randomize colors with one click

### Recommend Mode
In Recommend Mode, the system intelligently recommends color schemes:
- Select a base color on the color wheel
- The system analyzes the color's properties (saturation, lightness)
- Automatically suggests the best color scheme:
  - **Low saturation** → Monochromatic scheme
  - **Very dark/light** → Complementary scheme
  - **Vibrant colors** → Split-complementary scheme
  - **Default** → Analogous scheme
- Choose from 6 different color schemes manually

## Getting Started

Read the documentation at https://opennext.js.org/cloudflare.

## Develop

Run the Next.js development server:

```bash
npm run dev
# or similar package manager command
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Test Color Algorithms

Run the color utility tests to verify the color theory algorithms:

```bash
node test-color-utils.mjs
```

This will run comprehensive tests for:
- Color space conversions (Hex ↔ RGB ↔ HSL)
- Color scheme generation (Complementary, Analogous, Triadic, etc.)
- Smart color recommendation algorithm
- Gradient generation

## Preview

Preview the application locally on the Cloudflare runtime:

```bash
npm run preview
# or similar package manager command
```

## Deploy

Deploy the application to Cloudflare:

```bash
npm run deploy
# or similar package manager command
```

## Custom Domain

The deployed application is available at:

**gbg.nuclearrockstone.xyz**

Configure your DNS and Cloudflare settings accordingly (add the appropriate CNAME/A records and route the domain to your Cloudflare deployment).

## API Usage

Generate gradients programmatically using the REST API:

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

### Parameters:
- `colors`: Hex colors with `hex_` prefix (e.g., `hex_FF0000` for red)
- `width`: Image width in pixels (100-2000)
- `height`: Image height in pixels (100-2000)

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── route.ts          # API endpoint for gradient generation
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx              # Main application page
├── components/
│   ├── ColorWheel.tsx        # Interactive color wheel component
│   ├── DualColorPicker.tsx   # Dual-mode color selection component
│   └── ui/                   # UI components (Button, Card, Input)
├── hooks/
│   └── useGradientGenerator.tsx
├── lib/
│   ├── colorUtils.ts         # Color theory algorithms & utilities
│   ├── constants.ts
│   └── utils.ts
└── ...
```

## Color Theory Implementation

The application implements the following color theory algorithms:

### Color Space Conversions
- **Hex ↔ RGB**: Direct conversion between hexadecimal and RGB color spaces
- **RGB ↔ HSL**: Conversion to/from Hue-Saturation-Lightness for easier manipulation
- **HSL ↔ Hex**: Full round-trip conversion support

### Color Schemes
1. **Complementary**: Colors 180° apart on the color wheel (high contrast)
2. **Analogous**: Colors adjacent on the color wheel (harmonious)
3. **Triadic**: Three colors equally spaced 120° apart (balanced)
4. **Split-Complementary**: One color plus two adjacent to its complement
5. **Tetradic**: Four colors forming a rectangle on the color wheel
6. **Monochromatic**: Variations in lightness/saturation of a single hue

### Smart Recommendation Algorithm
The recommendation system analyzes color properties:
- **Saturation < 20%**: Recommends monochromatic scheme
- **Lightness < 20% or > 80%**: Recommends complementary scheme
- **Saturation > 80% + Medium lightness**: Recommends split-complementary
- **Default**: Recommends analogous scheme

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## License

MIT License - feel free to use this project for personal or commercial purposes.
