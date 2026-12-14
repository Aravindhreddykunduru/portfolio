import { useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import { useEffect, useMemo, useState } from 'react'
import * as THREE from 'three'
import AWSCloudScene from './AWSCloudScene'
import AWSNetwork from './AWSNetwork'
import AWSServiceGroup from './AWSServiceGroup'
import ParticleTransition from './ParticleTransition'
import { ALL, GROUPS, T, smooth, smoother, tl, type Layout } from './config'
import { makePanelTexture, type PanelTex } from './panelTexture'

function CameraRig({ L }: { L: Layout }) {
  const { camera } = useThree()
  useFrame(() => {
    const t = tl.t
    // fast, eased push-in over the first 2.4 s, then a slow drift
    const dolly = 1 + 0.42 * (1 - smoother(0, 2.4, t)) + 0.05 * (1 - smooth(2.4, 8, t))
    const sway = 1 - smooth(T.hand0 - 1.2, T.hand0, t)
    camera.position.set(Math.sin(t * 0.45) * 0.6 * sway, 3.6 * (1 - smooth(0, 3.2, t)) * sway + Math.sin(t * 0.3) * 0.25 * sway, L.Z * dolly)
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
  })
  return null
}

/** Loads panel textures once fonts are ready, then renders the whole story. */
export default function AWSIntroScene({ L, mobile, onReady }: { L: Layout; mobile: boolean; onReady: () => void }) {
  const { gl } = useThree()
  const [panels, setPanels] = useState<PanelTex[] | null>(null)
  useEffect(() => {
    let live = true
    ;(async () => {
      try {
        await Promise.all([document.fonts.load('600 34px "Sora Variable"'), document.fonts.load('500 19px "IBM Plex Mono"'), document.fonts.load('500 40px "IBM Plex Mono"')])
      } catch { /* fonts optional */ }
      if (!live) return
      const list = ALL.map((s) => makePanelTexture(s, GROUPS[s.g]))
      list.forEach((p) => { p.texture.anisotropy = Math.min(4, gl.capabilities.getMaxAnisotropy()) })
      setPanels(list)
    })()
    return () => { live = false }
  }, [gl])
  useEffect(() => () => panels?.forEach((p) => p.texture.dispose()), [panels])
  const bg = useMemo(() => new THREE.Color('#02030a'), [])
  useEffect(() => { if (panels) { const id = setTimeout(onReady, 80); return () => clearTimeout(id) } }, [panels, onReady])
  return (
    <>
      <color attach="background" args={[bg]} />
      <CameraRig L={L} />
      <AWSCloudScene L={L} mobile={mobile} />
      {panels && (
        <>
          <AWSNetwork L={L} />
          {GROUPS.map((_, gi) => <AWSServiceGroup key={gi} gi={gi} L={L} panels={panels} />)}
          <ParticleTransition L={L} panels={panels} mobile={mobile} />
        </>
      )}
      <EffectComposer multisampling={0}>
        <Bloom intensity={mobile ? 0.45 : 0.6} luminanceThreshold={0.82} luminanceSmoothing={0.3} mipmapBlur radius={0.55} />
        <Vignette offset={0.3} darkness={0.5} />
      </EffectComposer>
    </>
  )
}
