// Particle vertex shader.
//
// Every particle has two homes: a place on a flowing "silk ribbon" and a place
// inside a Chinese character. `uGlyph` blends from ribbon to character, and
// `uMorph` blends one character into the next.

uniform float uTime;
uniform float uPixelRatio;
uniform float uViewport;      // drawing-buffer height relative to a 900px reference
uniform float uSize;
uniform float uOpacity;

uniform float uGlyph;         // 0 = ribbon, 1 = character
uniform float uMorph;         // 0 = aGlyphFrom, 1 = aGlyphTo
uniform float uGlyphScale;
uniform vec2 uGlyphOffset;

uniform float uRibbonSpan;
uniform float uRibbonAmp;
uniform float uRibbonWidth;
uniform float uRibbonTilt;
uniform vec2 uRibbonOffset;

uniform vec2 uPointer;
uniform float uPointerForce;

uniform vec3 uColorPaper;
uniform vec3 uColorGold;
uniform vec3 uColorVermilion;

attribute vec3 aGlyphFrom;
attribute vec3 aGlyphTo;
attribute vec2 aRibbon;       // x: position along the ribbon (0..1), y: across it
attribute vec4 aRandom;
attribute float aRole;        // 1 = joins characters, 0 = always ambient

varying float vAlpha;
varying vec3 vColor;

const float PI = 3.14159265;

vec3 drift(vec3 p, float t, float seed) {
  return vec3(
    sin(p.y * 1.7 + t * 0.61 + seed * 6.283),
    cos(p.x * 1.3 + t * 0.53 + seed * 4.127),
    sin((p.x + p.y) * 0.9 + t * 0.47 + seed * 9.731)
  );
}

vec3 ribbonPosition(vec2 uv, float t) {
  float along = fract(uv.x + t * 0.011);
  float x = (along - 0.5) * uRibbonSpan;
  float centre = sin(x * 0.42 + t * 0.21) * uRibbonAmp
               + sin(x * 0.97 - t * 0.16) * uRibbonAmp * 0.38;
  float width = (0.5 + 0.38 * sin(x * 0.63 + t * 0.29)) * uRibbonWidth;
  float twist = x * 0.82 + t * 0.34;

  vec3 p = vec3(x, centre + uv.y * width * cos(twist), uv.y * width * sin(twist) * 1.5);

  float c = cos(uRibbonTilt);
  float s = sin(uRibbonTilt);
  p.xy = mat2(c, s, -s, c) * p.xy;
  p.xy += uRibbonOffset;
  return p;
}

float ease(float x) {
  return x * x * (3.0 - 2.0 * x);
}

void main() {
  float t = uTime;

  // Ribbon home, with a little individual wander.
  vec3 ribbon = ribbonPosition(aRibbon, t);
  ribbon += drift(ribbon, t, aRandom.z) * 0.07 * (0.4 + aRandom.x);

  // Character home: staggered morph between two glyphs.
  float morph = ease(clamp(uMorph * 1.4 - aRandom.x * 0.4, 0.0, 1.0));
  vec3 glyph = mix(aGlyphFrom, aGlyphTo, morph) * uGlyphScale;
  glyph.xy += uGlyphOffset;
  glyph += drift(glyph * 2.0, t * 1.3, aRandom.z) * 0.016;
  glyph += drift(glyph, t, aRandom.w) * sin(morph * PI) * 0.5;

  // Ribbon → character, staggered so the glyph condenses rather than snaps.
  float gather = ease(clamp(uGlyph * 1.5 - aRandom.z * 0.5, 0.0, 1.0)) * aRole;
  vec3 position = mix(ribbon, glyph, gather);
  position += drift(position, t, aRandom.x) * sin(gather * PI) * 0.7;

  // The pointer parts the particles like a hand through smoke.
  vec2 away = position.xy - uPointer;
  position.xy += normalize(away + 1e-4) * uPointerForce * exp(-dot(away, away) * 1.5);

  vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * viewPosition;

  float size = uSize * mix(0.55, 1.7, aRandom.y) * mix(1.0, 0.82, gather);
  gl_PointSize = size * uPixelRatio * uViewport * (10.0 / -viewPosition.z);

  float twinkle = 0.72 + 0.28 * sin(t * 1.9 + aRandom.z * 40.0);
  float ambient = mix(0.62, 0.2, uGlyph);          // ribbon dims while a glyph is shown
  float presence = mix(ambient, 1.0, gather);
  float dust = 1.0 - 0.55 * step(1.0, abs(aRibbon.y)) * (1.0 - gather);
  vAlpha = uOpacity * presence * dust * twinkle * mix(0.4, 1.0, aRandom.y);

  vec3 warm = mix(uColorPaper, uColorGold, smoothstep(0.0, 0.62, aRandom.w));
  vColor = mix(warm, uColorVermilion, step(0.84, aRandom.w));
}
