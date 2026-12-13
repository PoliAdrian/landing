(() => {
  'use strict';

  function createMat4() {
    const m = new Float32Array(16);
    m[0] = 1; m[5] = 1; m[10] = 1; m[15] = 1;
    return m;
  }

  function perspective(out, fovy, aspect, near, far) {
    const f = 1.0 / Math.tan(fovy / 2);
    const nf = 1 / (near - far);
    out.fill(0);
    out[0] = f / aspect;
    out[5] = f;
    out[10] = (far + near) * nf;
    out[11] = -1;
    out[14] = (2 * far * near) * nf;
    return out;
  }

  function multiply(out, a, b) {
    const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
    const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
    const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
    const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
    for (let col = 0; col < 4; col++) {
      const i = col * 4;
      const b0 = b[i], b1 = b[i + 1], b2 = b[i + 2], b3 = b[i + 3];
      out[i]     = a00 * b0 + a10 * b1 + a20 * b2 + a30 * b3;
      out[i + 1] = a01 * b0 + a11 * b1 + a21 * b2 + a31 * b3;
      out[i + 2] = a02 * b0 + a12 * b1 + a22 * b2 + a32 * b3;
      out[i + 3] = a03 * b0 + a13 * b1 + a23 * b2 + a33 * b3;
    }
    return out;
  }

  function makeTransform(out, tx, ty, tz, rx, ry, scale) {
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    // T * Ry * Rx * S
    out[0] = cy * scale;
    out[1] = 0;
    out[2] = -sy * scale;
    out[3] = 0;

    out[4] = sx * sy * scale;
    out[5] = cx * scale;
    out[6] = sx * cy * scale;
    out[7] = 0;

    out[8] = cx * sy * scale;
    out[9] = -sx * scale;
    out[10] = cx * cy * scale;
    out[11] = 0;

    out[12] = tx;
    out[13] = ty;
    out[14] = tz;
    out[15] = 1;
    return out;
  }

  function buildCrystalGeometry() {
    const phi = (1 + Math.sqrt(5)) / 2;
    const rawVerts = [
      [-1,  phi,  0], [ 1,  phi,  0], [-1, -phi,  0], [ 1, -phi,  0],
      [ 0, -1,  phi], [ 0,  1,  phi], [ 0, -1, -phi], [ 0,  1, -phi],
      [ phi,  0, -1], [ phi,  0,  1], [-phi,  0, -1], [-phi,  0,  1]
    ].map((v) => {
      const len = Math.hypot(v[0], v[1], v[2]);
      return [v[0] / len, v[1] / len, v[2] / len];
    });

    let faces = [
      [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
      [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
      [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
      [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]
    ];

    const verts = rawVerts.slice();
    const midpointCache = new Map();

    function getMid(a, b) {
      const key = a < b ? `${a}_${b}` : `${b}_${a}`;
      if (midpointCache.has(key)) return midpointCache.get(key);
      const va = verts[a], vb = verts[b];
      const mx = (va[0] + vb[0]) * 0.5;
      const my = (va[1] + vb[1]) * 0.5;
      const mz = (va[2] + vb[2]) * 0.5;
      const len = Math.hypot(mx, my, mz) || 1;
      const idx = verts.length;
      verts.push([mx / len, my / len, mz / len]);
      midpointCache.set(key, idx);
      return idx;
    }

    // 2 subdivisions -> 320 crisp facets
    for (let s = 0; s < 2; s++) {
      const nextFaces = [];
      for (const [a, b, c] of faces) {
        const ab = getMid(a, b);
        const bc = getMid(b, c);
        const ca = getMid(c, a);
        nextFaces.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
      }
      faces = nextFaces;
    }

    // Sculpt verts deterministically into an architectural faceted ice monolith
    const sculpted = verts.map(([x, y, z]) => {
      const spire = 1.0 - 0.16 * Math.abs(y);
      const ridge =
        1.0 +
        0.095 * Math.sin(x * 5.2 + y * 2.6) * Math.cos(z * 4.7) +
        0.055 * Math.cos(y * 7.4 - x * 3.2);
      const chiseledX = x * spire * ridge * 0.92;
      const chiseledY = y * 1.38 * (1.0 + 0.04 * Math.sin(x * 4.0 + z * 4.0));
      const chiseledZ = z * spire * ridge * 0.88;
      return [chiseledX, chiseledY, chiseledZ];
    });

    const triPositions = new Float32Array(faces.length * 9);
    const edgeSet = new Set();
    const edgePairs = [];

    faces.forEach(([ia, ib, ic], fIdx) => {
      const a = sculpted[ia], b = sculpted[ib], c = sculpted[ic];
      const o = fIdx * 9;
      triPositions[o]     = a[0]; triPositions[o + 1] = a[1]; triPositions[o + 2] = a[2];
      triPositions[o + 3] = b[0]; triPositions[o + 4] = b[1]; triPositions[o + 5] = b[2];
      triPositions[o + 6] = c[0]; triPositions[o + 7] = c[1]; triPositions[o + 8] = c[2];

      const pairs = [[ia, ib], [ib, ic], [ic, ia]];
      for (const [u, v] of pairs) {
        const k = u < v ? `${u}_${v}` : `${v}_${u}`;
        if (!edgeSet.has(k)) {
          edgeSet.add(k);
          edgePairs.push(u, v);
        }
      }
    });

    const linePositions = new Float32Array(edgePairs.length * 3);
    for (let i = 0; i < edgePairs.length; i++) {
      const v = sculpted[edgePairs[i]];
      linePositions[i * 3] = v[0];
      linePositions[i * 3 + 1] = v[1];
      linePositions[i * 3 + 2] = v[2];
    }

    const pointPositions = new Float32Array(sculpted.length * 3);
    for (let i = 0; i < sculpted.length; i++) {
      pointPositions[i * 3] = sculpted[i][0];
      pointPositions[i * 3 + 1] = sculpted[i][1];
      pointPositions[i * 3 + 2] = sculpted[i][2];
    }

    return {
      triPositions,
      triCount: faces.length * 3,
      linePositions,
      lineCount: edgePairs.length,
      pointPositions,
      pointCount: sculpted.length
    };
  }

  function buildLatticeGeometry() {
    // Radial triangulated spatial terrain inspired by igloo.inc
    const rings = 7;
    const sectors = 18;
    const pts = [];

    for (let rIdx = 0; rIdx < rings; rIdx++) {
      const rNorm = rIdx / (rings - 1);
      const radius = 1.45 + rNorm * 3.7;
      for (let sIdx = 0; sIdx < sectors; sIdx++) {
        const angle = (sIdx / sectors) * Math.PI * 2 + (rIdx % 2 === 1 ? Math.PI / sectors : 0);
        const jitterR = 0.14 * Math.sin(rIdx * 2.7 + sIdx * 1.9);
        const x = Math.cos(angle) * (radius + jitterR);
        const z = Math.sin(angle) * (radius + jitterR);
        const y =
          -0.88 +
          0.26 * Math.sin(x * 1.15) * Math.cos(z * 1.05) +
          rNorm * 0.34;
        pts.push([x, y, z, rNorm]);
      }
    }

    const lines = [];
    const nodes = [];
    const idx = (r, s) => r * sectors + ((s + sectors) % sectors);

    for (let r = 0; r < rings; r++) {
      for (let s = 0; s < sectors; s++) {
        const a = pts[idx(r, s)];
        if ((r + s) % 2 === 0 && r > 0 && r < rings - 1) {
          nodes.push(a[0], a[1], a[2]);
        }

        // Ring perimeter edge
        if (r > 0 && (r < rings - 1 || s % 2 === 0)) {
          const b = pts[idx(r, s + 1)];
          lines.push(a[0], a[1], a[2], b[0], b[1], b[2]);
        }
        // Connect outward triangulated diagonals
        if (r < rings - 1) {
          const c = pts[idx(r + 1, s)];
          const d = pts[idx(r + 1, r % 2 === 0 ? s - 1 : s + 1)];
          lines.push(a[0], a[1], a[2], c[0], c[1], c[2]);
          if ((r + s) % 3 !== 0) {
            lines.push(a[0], a[1], a[2], d[0], d[1], d[2]);
          }
        }
      }
    }

    return {
      linePositions: new Float32Array(lines),
      lineCount: lines.length / 3,
      nodePositions: new Float32Array(nodes),
      nodeCount: nodes.length / 3
    };
  }

  function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  function createProgram(gl, vsSrc, fsSrc) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return null;
    }
    return prog;
  }

  const VS_SHARED = `#version 300 es
    precision highp float;
    layout(location = 0) in vec3 aPos;
    uniform mat4 uProj;
    uniform mat4 uModelView;
    uniform float uPointSize;
    out vec3 vViewPos;
    void main() {
      vec4 mv = uModelView * vec4(aPos, 1.0);
      vViewPos = mv.xyz;
      gl_Position = uProj * mv;
      gl_PointSize = uPointSize;
    }
  `;

  const FS_CRYSTAL = `#version 300 es
    precision highp float;
    in vec3 vViewPos;
    uniform float uAgentMix;
    uniform float uPulse;
    out vec4 outColor;
    void main() {
      vec3 n = normalize(cross(dFdx(vViewPos), dFdy(vViewPos)));
      vec3 viewDir = normalize(-vViewPos);
      vec3 keyDir = normalize(vec3(0.58, 0.72, 0.45));
      vec3 rimDir = normalize(vec3(-0.65, 0.25, -0.55));

      float diff = max(dot(n, keyDir), 0.0);
      float fill = max(dot(n, rimDir), 0.0);
      float fresnel = pow(1.0 - max(dot(n, viewDir), 0.0), 2.3);

      // Human Mode: sculptural glacial mineral crystal (igloo.inc palette)
      vec3 humanShadow = vec3(0.45, 0.49, 0.56);
      vec3 humanLit    = vec3(0.84, 0.87, 0.93);
      vec3 humanRim    = vec3(0.96, 0.98, 1.00);
      vec3 humanCol = mix(humanShadow, humanLit, diff * 0.85 + fill * 0.22);
      humanCol = mix(humanCol, humanRim, fresnel * 0.58);

      // Agent Mode: dark obsidian core with cyan Fresnel silhouette
      vec3 agentBase = vec3(0.055, 0.078, 0.125);
      vec3 agentCyan = vec3(0.49, 0.83, 0.99);
      vec3 agentCol = mix(agentBase, vec3(0.11, 0.18, 0.29), diff * 0.65 + fill * 0.2);
      agentCol += agentCyan * (fresnel * (0.42 + uPulse * 0.48));

      vec3 finalCol = mix(humanCol, agentCol, uAgentMix);
      float finalAlpha = mix(0.98, 0.84, uAgentMix);
      outColor = vec4(finalCol, finalAlpha);
    }
  `;

  const FS_WIRE = `#version 300 es
    precision highp float;
    in vec3 vViewPos;
    uniform float uAgentMix;
    uniform float uPulse;
    uniform float uBaseAlpha;
    uniform float uAgentAlpha;
    uniform float uFadeDist;
    out vec4 outColor;
    void main() {
      vec3 humanWire = vec3(0.95, 0.97, 1.00);
      vec3 agentWire = vec3(0.49, 0.83, 0.99);
      vec3 col = mix(humanWire, agentWire, uAgentMix) + agentWire * (uPulse * 0.28 * uAgentMix);

      float dist = length(vViewPos);
      float distFade = clamp(1.0 - smoothstep(2.4, uFadeDist, dist), 0.08, 1.0);
      float alpha = mix(uBaseAlpha, uAgentAlpha, uAgentMix) * distFade;
      alpha = clamp(alpha + uPulse * 0.32, 0.0, 1.0);
      outColor = vec4(col, alpha);
    }
  `;

  const FS_POINT = `#version 300 es
    precision highp float;
    in vec3 vViewPos;
    uniform float uAgentMix;
    uniform float uPulse;
    out vec4 outColor;
    void main() {
      vec2 uv = gl_PointCoord * 2.0 - 1.0;
      float r2 = dot(uv, uv);
      if (r2 > 1.0) discard;
      float soft = 1.0 - smoothstep(0.35, 1.0, r2);
      vec3 humanCol = vec3(0.98, 0.99, 1.0);
      vec3 agentCol = vec3(0.55, 0.87, 1.0);
      vec3 col = mix(humanCol, agentCol, uAgentMix);
      float alpha = mix(0.45, 0.95, uAgentMix) * soft;
      alpha = clamp(alpha + uPulse * 0.35 * soft, 0.0, 1.0);
      outColor = vec4(col, alpha);
    }
  `;

  function initMonolith() {
    const hero = document.getElementById('inicio');
    const canvas = document.getElementById('heroCanvas');
    if (!hero || !canvas) return null;

    const telemetryNodes = Array.from(hero.querySelectorAll('[data-parallax-depth]'));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let gl = null;
    try {
      gl = canvas.getContext('webgl2', {
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch (_) {
      gl = null;
    }

    if (!gl) {
      hero.classList.add('no-webgl');
      return {
        setAgentMode() {},
        triggerPulse() {},
        setScrollProgress() {}
      };
    }

    const triProg = createProgram(gl, VS_SHARED, FS_CRYSTAL);
    const wireProg = createProgram(gl, VS_SHARED, FS_WIRE);
    const pointProg = createProgram(gl, VS_SHARED, FS_POINT);

    if (!triProg || !wireProg || !pointProg) {
      hero.classList.add('no-webgl');
      return {
        setAgentMode() {},
        triggerPulse() {},
        setScrollProgress() {}
      };
    }

    const crystal = buildCrystalGeometry();
    const lattice = buildLatticeGeometry();

    function makeVao(data) {
      const vao = gl.createVertexArray();
      const vbo = gl.createBuffer();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);
      return vao;
    }

    const crystalTriVao = makeVao(crystal.triPositions);
    const crystalWireVao = makeVao(crystal.linePositions);
    const crystalPointVao = makeVao(crystal.pointPositions);
    const latticeLineVao = makeVao(lattice.linePositions);
    const latticeNodeVao = makeVao(lattice.nodePositions);

    const uniforms = {
      tri: {
        proj: gl.getUniformLocation(triProg, 'uProj'),
        mv: gl.getUniformLocation(triProg, 'uModelView'),
        pt: gl.getUniformLocation(triProg, 'uPointSize'),
        mix: gl.getUniformLocation(triProg, 'uAgentMix'),
        pulse: gl.getUniformLocation(triProg, 'uPulse')
      },
      wire: {
        proj: gl.getUniformLocation(wireProg, 'uProj'),
        mv: gl.getUniformLocation(wireProg, 'uModelView'),
        pt: gl.getUniformLocation(wireProg, 'uPointSize'),
        mix: gl.getUniformLocation(wireProg, 'uAgentMix'),
        pulse: gl.getUniformLocation(wireProg, 'uPulse'),
        baseA: gl.getUniformLocation(wireProg, 'uBaseAlpha'),
        agentA: gl.getUniformLocation(wireProg, 'uAgentAlpha'),
        fade: gl.getUniformLocation(wireProg, 'uFadeDist')
      },
      point: {
        proj: gl.getUniformLocation(pointProg, 'uProj'),
        mv: gl.getUniformLocation(pointProg, 'uModelView'),
        pt: gl.getUniformLocation(pointProg, 'uPointSize'),
        mix: gl.getUniformLocation(pointProg, 'uAgentMix'),
        pulse: gl.getUniformLocation(pointProg, 'uPulse')
      }
    };

    const projMat = createMat4();
    const crystalMat = createMat4();
    const latticeMat = createMat4();

    let width = 1;
    let height = 1;
    let dpr = 1;
    let isVisible = true;
    let tabVisible = !document.hidden;
    let rafId = 0;
    let lastTime = 0;

    const state = {
      targetPx: 0,
      targetPy: 0,
      px: 0,
      py: 0,
      scrollP: 0,
      targetAgent: document.documentElement.dataset.mode === 'agent' ? 1 : 0,
      agentMix: document.documentElement.dataset.mode === 'agent' ? 1 : 0,
      pulse: 0,
      spin: 0.42
    };

    function resize() {
      const rect = hero.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = Math.max(1, Math.round(rect.width * dpr));
      height = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      perspective(projMat, 0.72, width / height, 0.1, 30.0);
    }

    function updateTelemetryParallax() {
      if (!telemetryNodes.length || window.innerWidth < 960) return;
      for (const el of telemetryNodes) {
        const depth = Number(el.dataset.parallaxDepth || 10);
        const x = (state.px * depth).toFixed(2);
        const y = (state.py * depth - state.scrollP * depth * 1.4).toFixed(2);
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
    }

    function renderFrame() {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      const aspect = width / height;
      const isWide = aspect > 1.1;
      const offsetX = isWide ? 1.18 : 0.0;
      const baseY = isWide ? 0.06 : 0.72;
      const crystalY = baseY + state.scrollP * 0.45;
      const crystalZ = isWide ? -4.35 : -5.45;
      const crystalScale = isWide ? 1.05 : 0.76;

      const rotY = state.spin + state.px * 0.45 + state.scrollP * 0.9;
      const rotX = 0.22 + state.py * 0.26;

      // Lattice transform: broader architectural field centered under/around monolith
      makeTransform(
        latticeMat,
        offsetX * 0.45,
        (isWide ? -0.15 : 0.45) + state.scrollP * 0.22,
        -4.9,
        0.34 + state.py * 0.08,
        state.spin * 0.18 + state.px * 0.14,
        1.0
      );

      gl.useProgram(wireProg);
      gl.uniformMatrix4fv(uniforms.wire.proj, false, projMat);
      gl.uniformMatrix4fv(uniforms.wire.mv, false, latticeMat);
      gl.uniform1f(uniforms.wire.pt, 1.0);
      gl.uniform1f(uniforms.wire.mix, state.agentMix);
      gl.uniform1f(uniforms.wire.pulse, state.pulse);
      gl.uniform1f(uniforms.wire.baseA, 0.34);
      gl.uniform1f(uniforms.wire.agentA, 0.46);
      gl.uniform1f(uniforms.wire.fade, 9.2);
      gl.bindVertexArray(latticeLineVao);
      gl.drawArrays(gl.LINES, 0, lattice.lineCount);

      gl.useProgram(pointProg);
      gl.uniformMatrix4fv(uniforms.point.proj, false, projMat);
      gl.uniformMatrix4fv(uniforms.point.mv, false, latticeMat);
      gl.uniform1f(uniforms.point.pt, (3.2 + state.agentMix * 1.4) * dpr);
      gl.uniform1f(uniforms.point.mix, state.agentMix);
      gl.uniform1f(uniforms.point.pulse, state.pulse);
      gl.bindVertexArray(latticeNodeVao);
      gl.drawArrays(gl.POINTS, 0, lattice.nodeCount);

      // Crystal solid facets with polygon offset so overlay lines remain crisp
      makeTransform(crystalMat, offsetX, crystalY, crystalZ, rotX, rotY, crystalScale);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.0, 1.0);
      gl.useProgram(triProg);
      gl.uniformMatrix4fv(uniforms.tri.proj, false, projMat);
      gl.uniformMatrix4fv(uniforms.tri.mv, false, crystalMat);
      gl.uniform1f(uniforms.tri.pt, 1.0);
      gl.uniform1f(uniforms.tri.mix, state.agentMix);
      gl.uniform1f(uniforms.tri.pulse, state.pulse);
      gl.bindVertexArray(crystalTriVao);
      gl.drawArrays(gl.TRIANGLES, 0, crystal.triCount);
      gl.disable(gl.POLYGON_OFFSET_FILL);

      // Crystal wireframe overlay
      gl.useProgram(wireProg);
      gl.uniformMatrix4fv(uniforms.wire.proj, false, projMat);
      gl.uniformMatrix4fv(uniforms.wire.mv, false, crystalMat);
      gl.uniform1f(uniforms.wire.pt, 1.0);
      gl.uniform1f(uniforms.wire.mix, state.agentMix);
      gl.uniform1f(uniforms.wire.pulse, state.pulse);
      gl.uniform1f(uniforms.wire.baseA, 0.24);
      gl.uniform1f(uniforms.wire.agentA, 0.78);
      gl.uniform1f(uniforms.wire.fade, 8.2);
      gl.bindVertexArray(crystalWireVao);
      gl.drawArrays(gl.LINES, 0, crystal.lineCount);

      // Vertex graph nodes in Agent Mode or pulse
      if (state.agentMix > 0.04 || state.pulse > 0.04) {
        gl.useProgram(pointProg);
        gl.uniformMatrix4fv(uniforms.point.proj, false, projMat);
        gl.uniformMatrix4fv(uniforms.point.mv, false, crystalMat);
        gl.uniform1f(uniforms.point.pt, (2.2 + state.agentMix * 2.8 + state.pulse * 2.5) * dpr);
        gl.uniform1f(uniforms.point.mix, state.agentMix);
        gl.uniform1f(uniforms.point.pulse, state.pulse);
        gl.bindVertexArray(crystalPointVao);
        gl.drawArrays(gl.POINTS, 0, crystal.pointCount);
      }

      gl.bindVertexArray(null);
      updateTelemetryParallax();
    }

    function step(ts) {
      rafId = 0;
      if (!isVisible || !tabVisible) return;

      const dt = lastTime ? Math.min((ts - lastTime) * 0.001, 0.05) : 0.016;
      lastTime = ts;

      const lerpFactor = 1 - Math.exp(-6.5 * dt);
      state.px += (state.targetPx - state.px) * lerpFactor;
      state.py += (state.targetPy - state.py) * lerpFactor;
      state.agentMix += (state.targetAgent - state.agentMix) * (1 - Math.exp(-5.0 * dt));
      if (state.pulse > 0) {
        state.pulse = Math.max(0, state.pulse - dt * 1.4);
      }
      if (!reducedMotion) {
        state.spin += dt * (0.14 + state.agentMix * 0.14 + state.pulse * 0.35);
      }

      renderFrame();

      const stillSettling =
        Math.abs(state.agentMix - state.targetAgent) > 0.004 ||
        state.pulse > 0.004;

      if (!reducedMotion || stillSettling) {
        rafId = window.requestAnimationFrame(step);
      }
    }

    function startLoop() {
      if (!rafId && isVisible && tabVisible) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(step);
      }
    }

    function requestSingleRender() {
      if (reducedMotion) {
        startLoop();
      }
    }

    resize();
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(resize);
      ro.observe(hero);
    } else {
      window.addEventListener('resize', resize, { passive: true });
    }

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          isVisible = Boolean(entries[0]?.isIntersecting);
          if (isVisible) startLoop();
        },
        { threshold: 0.02 }
      );
      io.observe(hero);
    }

    document.addEventListener('visibilitychange', () => {
      tabVisible = !document.hidden;
      if (tabVisible) startLoop();
    });

    if (!reducedMotion) {
      hero.addEventListener(
        'pointermove',
        (ev) => {
          const r = hero.getBoundingClientRect();
          if (!r.width || !r.height) return;
          state.targetPx = ((ev.clientX - r.left) / r.width - 0.5) * 2.0;
          state.targetPy = ((ev.clientY - r.top) / r.height - 0.5) * 2.0;
        },
        { passive: true }
      );
      hero.addEventListener(
        'pointerleave',
        () => {
          state.targetPx = 0;
          state.targetPy = 0;
        },
        { passive: true }
      );
    }

    renderFrame();
    startLoop();

    return {
      setAgentMode(enabled) {
        state.targetAgent = enabled ? 1 : 0;
        state.pulse = 1.0;
        requestSingleRender();
        if (!reducedMotion) startLoop();
      },
      triggerPulse() {
        state.pulse = 1.0;
        requestSingleRender();
        if (!reducedMotion) startLoop();
      },
      setScrollProgress(p) {
        state.scrollP = Math.max(0, Math.min(1, p || 0));
        if (reducedMotion) renderFrame();
      }
    };
  }

  window.SabalabMonolith = { init: initMonolith };
})();
