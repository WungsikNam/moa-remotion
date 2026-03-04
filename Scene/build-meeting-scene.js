#!/usr/bin/env node
/**
 * Build script: reads SVG part files from ../actors/ and generates MeetingScene.tsx
 * Converts JSX-style attributes (style={{...}}) to HTML-style attributes (style="...")
 * for use with dangerouslySetInnerHTML.
 */
const fs = require("fs");
const path = require("path");

const actorsDir = path.join(__dirname, "..", "actors");
const outFile = path.join(__dirname, "MeetingScene.tsx");

function readPart(filename) {
  return fs.readFileSync(path.join(actorsDir, filename), "utf8").trim();
}

/**
 * Convert JSX style={{fill:"#color", opacity:"0.3"}} to HTML style="fill:#color;opacity:0.3"
 * Also handles numeric values and camelCase -> kebab-case for CSS properties.
 */
function jsxStyleToHtml(jsxStr) {
  return jsxStr.replace(/style=\{\{([^}]*)\}\}/g, (_match, inner) => {
    // Parse the object literal contents
    // e.g. fill:"#f5f5f5"  or  opacity:"0.5"  or  opacity:0.5
    const pairs = [];
    // Match key:"value" or key:value patterns
    const propRegex = /(\w+)\s*:\s*(?:"([^"]*)"|'([^']*)'|([^,}\s]+))/g;
    let m;
    while ((m = propRegex.exec(inner)) !== null) {
      const key = m[1];
      const value = m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4];
      // Convert camelCase to kebab-case
      const cssKey = key.replace(/([A-Z])/g, "-$1").toLowerCase();
      pairs.push(`${cssKey}:${value}`);
    }
    return `style="${pairs.join(";")}"`;
  });
}

// Read all parts
const floorRaw = readPart("jsx_floor.txt");
const shadowsRaw = readPart("jsx_shadows.txt");
const char4Raw = readPart("jsx_char4.txt");
let char3Raw = readPart("jsx_char3.txt");
const tableAreaRaw = readPart("jsx_tableArea.txt");
const char2Raw = readPart("jsx_char2.txt");
const char1Raw = readPart("jsx_char1.txt");

// char3 may have extra closing </g> tags from the Characters wrapper - strip trailing </g>
// The char3 content ends with </g> for its own group; check if there's an extra one
if (char3Raw.endsWith("</g>")) {
  // Count opening vs closing <g> tags
  const opens = (char3Raw.match(/<g[\s>]/g) || []).length;
  const closes = (char3Raw.match(/<\/g>/g) || []).length;
  if (closes > opens) {
    // Strip the extra closing tags
    const excess = closes - opens;
    for (let i = 0; i < excess; i++) {
      char3Raw = char3Raw.replace(/<\/g>\s*$/, "");
    }
  }
}

// Convert all JSX styles to HTML styles
const floor = jsxStyleToHtml(floorRaw);
const shadows = jsxStyleToHtml(shadowsRaw);
const char4 = jsxStyleToHtml(char4Raw);
const char3 = jsxStyleToHtml(char3Raw);
const tableArea = jsxStyleToHtml(tableAreaRaw);
const char2 = jsxStyleToHtml(char2Raw);
const char1 = jsxStyleToHtml(char1Raw);

// Escape backticks and backslashes for template literal embedding
function escapeForTemplateLiteral(str) {
  return str.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${");
}

const component = `import React from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";

/* ------------------------------------------------------------------ */
/*  Raw SVG markup for each part (converted from JSX style to HTML)   */
/* ------------------------------------------------------------------ */

const FLOOR = \`${escapeForTemplateLiteral(floor)}\`;

const SHADOWS = \`${escapeForTemplateLiteral(shadows)}\`;

const CHAR4 = \`${escapeForTemplateLiteral(char4)}\`;

const CHAR3 = \`${escapeForTemplateLiteral(char3)}\`;

const TABLE_AREA = \`${escapeForTemplateLiteral(tableArea)}\`;

const CHAR2 = \`${escapeForTemplateLiteral(char2)}\`;

const CHAR1 = \`${escapeForTemplateLiteral(char1)}\`;

/* ------------------------------------------------------------------ */
/*  MeetingScene component                                            */
/* ------------------------------------------------------------------ */

export const MeetingScene: React.FC = () => {
  const frame = useCurrentFrame();

  // ---- char4 (Boy / PM, top-right): gentle arm gesture frames 50-150 ----
  const char4Progress = interpolate(frame, [50, 150], [0, Math.PI * 4], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const char4Rot =
    frame >= 50 && frame <= 150
      ? 3 * Math.sin(char4Progress) *
        interpolate(frame, [50, 60, 140, 150], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  // ---- char3 (Girl, top-left): nod / lean frames 180-280 ----
  const char3Progress = interpolate(frame, [180, 280], [0, Math.PI * 4], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const char3Ty =
    frame >= 180 && frame <= 280
      ? 3 * Math.sin(char3Progress) *
        interpolate(frame, [180, 190, 270, 280], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  // ---- char2 (bottom-right): head tilt frames 180-350 ----
  const char2Progress = interpolate(frame, [180, 350], [0, Math.PI * 6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const char2Rot =
    frame >= 180 && frame <= 350
      ? 2 * Math.sin(char2Progress) *
        interpolate(frame, [180, 195, 335, 350], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  // ---- char1 (bottom-left): continuous idle breathing ----
  const char1Ty = 2 * Math.sin((frame / 60) * Math.PI * 2 * 0.5);

  return (
    <svg
      viewBox="0 0 500 500"
      xmlns="http://www.w3.org/2000/svg"
      style={{ width: "100%", height: "100%" }}
    >
      {/* Floor (static) */}
      <g dangerouslySetInnerHTML={{ __html: FLOOR }} />

      {/* Shadows (static) */}
      <g dangerouslySetInnerHTML={{ __html: SHADOWS }} />

      {/* char4 - Boy/PM top-right, rocking gesture */}
      <g
        transform={\`rotate(\${char4Rot} 343 350)\`}
        dangerouslySetInnerHTML={{ __html: CHAR4 }}
      />

      {/* char3 - Girl top-left, nod/lean */}
      <g
        transform={\`translate(0 \${char3Ty})\`}
        dangerouslySetInnerHTML={{ __html: CHAR3 }}
      />

      {/* Table area (static) */}
      <g dangerouslySetInnerHTML={{ __html: TABLE_AREA }} />

      {/* char2 - bottom-right, head tilt */}
      <g
        transform={\`rotate(\${char2Rot} 400 380)\`}
        dangerouslySetInnerHTML={{ __html: CHAR2 }}
      />

      {/* char1 - bottom-left, idle breathing */}
      <g
        transform={\`translate(0 \${char1Ty})\`}
        dangerouslySetInnerHTML={{ __html: CHAR1 }}
      />
    </svg>
  );
};
`;

fs.writeFileSync(outFile, component, "utf8");
console.log("Generated", outFile);
console.log("  Floor HTML styles:", (floor.match(/style="/g) || []).length);
console.log("  Shadows HTML styles:", (shadows.match(/style="/g) || []).length);
console.log("  Char4 HTML styles:", (char4.match(/style="/g) || []).length);
console.log("  Char3 HTML styles:", (char3.match(/style="/g) || []).length);
console.log("  TableArea HTML styles:", (tableArea.match(/style="/g) || []).length);
console.log("  Char2 HTML styles:", (char2.match(/style="/g) || []).length);
console.log("  Char1 HTML styles:", (char1.match(/style="/g) || []).length);
