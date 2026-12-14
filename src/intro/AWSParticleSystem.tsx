import { useEffect, useMemo, type Ref } from 'react'
import * as THREE from 'three'
import { ALL, mulberry, type Layout } from './config'
import { dissolveAt } from './motion'
import { PANEL_PX, type PanelTex } from './panelTexture'
import { buildSilhouette } from './silhouette'
import { morphFrag, morphVert } from './shaders'

const CYAN = new THREE.Color('#5fd8ff')
const BLUE = new THREE.Color('#2f7bff')
const VIOLET = new THREE.Color('#9b7dff')
const WHITE = new THREE.Color('#d9f4ff')

/**
 * All particles of the AWS → identity transition live here, in their own layer.
 * Source: bright pixels of the AWS service panels (so the panels visibly break apart).
 * Target: a separate, generic energy silhouette (see silhouette.ts) positioned where the person stands in the final hero image.
 * The hero image itself is never loaded here — nothing in this file can read, trace or alter it.
 */
export default function AWSParticleSystem({ L, panels, mobile, matRef }: { L: Layout; panels: PanelTex[]; mobile: boolean; matRef: Ref<THREE.ShaderMaterial> }) {
  const built = useMemo(() => {
    const n = mobile ? 14000 : 42000
    const r = mulberry(99)
    const sil = buildSilhouette(n, r)
    const aSrc = new Float32Array(n * 3), aTgt = new Float32Array(n * 3), aCol = new Float32Array(n * 3), aSrcCol = new Float32Array(n * 3)
    const aSeed = new Float32Array(n * 4), aPT = new Float32Array(n), pos = new Float32Array(n * 3)
    const imgs = panels.map((p) => p.canvas.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, PANEL_PX.W, PANEL_PX.H).data)
    const pw = L.panelW * L.ringScale
    const ph = L.panelH * L.ringScale
    const c = new THREE.Color()
    for (let i = 0; i < n; i++) {
      const s = sil[i]
      aTgt.set([L.pcx + (s.x - 0.5) * L.pw, L.pcy + (0.5 - s.y) * L.ph, s.z * L.ph * 0.05], i * 3)
      if (s.kind === 0) c.copy(CYAN).lerp(WHITE, r() * 0.55).multiplyScalar(1.15)
      else if (s.kind === 1) c.copy(BLUE).lerp(CYAN, r() * 0.5).multiplyScalar(0.55)
      else c.copy(VIOLET).lerp(CYAN, r() * 0.6).multiplyScalar(0.7)
      aCol.set([c.r, c.g, c.b], i * 3)
      const pi = (r() * ALL.length) | 0
      let u = r(), v = r(), px = 0, rr = 0, gg = 0, bb = 0
      for (let tries = 0; tries < 8; tries++) {
        u = r(); v = r()
        px = (((v * PANEL_PX.H) | 0) * PANEL_PX.W + ((u * PANEL_PX.W) | 0)) * 4
        rr = imgs[pi][px]; gg = imgs[pi][px + 1]; bb = imgs[pi][px + 2]
        if (imgs[pi][px + 3] > 200 && (rr + gg + bb) / 765 > 0.4) break
      }
      const ring = L.ring[pi]
      aSrc.set([ring.x + (u - 0.5) * pw, ring.y + (0.5 - v) * ph, 0], i * 3)
      aSrcCol.set([(rr / 255) * 1.2, (gg / 255) * 1.2, (bb / 255) * 1.2], i * 3)
      aSeed.set([r(), r(), r(), r()], i * 4)
      aPT[i] = dissolveAt(pi) + r() * 0.3
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSrc', new THREE.BufferAttribute(aSrc, 3))
    g.setAttribute('aTgt', new THREE.BufferAttribute(aTgt, 3))
    g.setAttribute('aCol', new THREE.BufferAttribute(aCol, 3))
    g.setAttribute('aSrcCol', new THREE.BufferAttribute(aSrcCol, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(aSeed, 4))
    g.setAttribute('aPT', new THREE.BufferAttribute(aPT, 1))
    const mat = new THREE.ShaderMaterial({
      vertexShader: morphVert,
      fragmentShader: morphFrag,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uMorph: { value: 0 }, uTime: { value: 0 }, uK: { value: 1 }, uBreath: { value: 1 }, uOut: { value: 0 }, uIntroT: { value: 0 },
        uSize: { value: (L.pw / 1512) * (mobile ? 5.2 : 3.6) },
        uSrcSize: { value: 0.085 * L.s * (L.portrait ? 1.1 : 1) },
      },
    })
    return { g, mat }
  }, [L, panels, mobile])

  useEffect(() => () => { built.g.dispose(); built.mat.dispose() }, [built])
  return <points geometry={built.g} material={built.mat} frustumCulled={false} ref={(pts) => {
    // expose the material to ParticleTransition (supports callback and object refs)
    const m = pts ? (pts.material as THREE.ShaderMaterial) : null
    if (typeof matRef === 'function') matRef(m)
    else if (matRef) (matRef as { current: THREE.ShaderMaterial | null }).current = m
  }} />
}
