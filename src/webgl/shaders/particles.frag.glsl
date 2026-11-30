// Soft round sprite with a bright core.

varying float vAlpha;
varying vec3 vColor;

void main() {
  float distanceToCentre = length(gl_PointCoord - 0.5);
  float alpha = smoothstep(0.5, 0.05, distanceToCentre);
  gl_FragColor = vec4(vColor, alpha * alpha * vAlpha);
}
