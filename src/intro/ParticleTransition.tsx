import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import type * as THREE from 'three'
import AWSParticleSystem from './AWSParticleSystem'
import { FOV, T, smooth, tl, type Layout } from './config'
import type { PanelTex } from './panelTexture'

/** Coordinates the hand-off from the AWS ecosystem to the final hero: dissolves the panels into particles,
 *  gathers them into the energy silhouette, then fades them out while the overlay mask opens onto the untouched hero image. */
export default function ParticleTransition({ L, panels, mobile }: { L: Layout; panels: PanelTex[]; mobile: boolean }) {
  const { size, viewport } = useThree()
  const mat = useRef<THREE.ShaderMaterial | null>(null)
  useFrame(() => {
    const m = mat.current
    if (!m) return
    const t = tl.t
    const u = m.uniforms
    u.uTime.value = t
    u.uIntroT.value = t
    u.uMorph.value = smooth(T.morph0, T.morph1, t)
    u.uK.value = (size.height * viewport.dpr) / (2 * Math.tan((FOV * Math.PI) / 360))
    u.uOut.value = smooth(T.hand0 + 0.2, T.hand1, t)
  })
  return <AWSParticleSystem L={L} panels={panels} mobile={mobile} matRef={mat} />
}
