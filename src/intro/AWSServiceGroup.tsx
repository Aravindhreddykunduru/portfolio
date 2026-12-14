import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import AWSServiceNode from './AWSServiceNode'
import { ALL, GROUPS, T, smooth, tl, type Layout } from './config'
import { dissolveAt } from './motion'
import { makeTitleTexture, type PanelTex } from './panelTexture'

/** Group heading + its service nodes. */
export default function AWSServiceGroup({ gi, L, panels }: { gi: number; L: Layout; panels: PanelTex[] }) {
  const g = GROUPS[gi]
  const title = useRef<THREE.Mesh>(null)
  const tex = useMemo(() => makeTitleTexture(g.title, g.colors[1]), [g])
  const mine = ALL.filter((s) => s.g === gi)
  const tpos = L.titles[gi]
  const tw = L.portrait ? 8.6 : 8.6 * L.s
  useFrame(() => {
    const t = tl.t
    const m = title.current
    if (!m) return
    const a = smooth(T.groupStart[gi] - 0.1, T.groupStart[gi] + 0.5, t) * (1 - smooth(T.gather0, T.gather0 + 0.7, t)) * (1 - smooth(dissolveAt(0), dissolveAt(0) + 0.5, t))
    m.visible = a > 0.003
    ;(m.material as THREE.MeshBasicMaterial).opacity = a
    m.position.set(tpos.x, tpos.y, 0.1)
  })
  return (
    <group>
      <mesh ref={title} scale={[tw, tw * (96 / 1024), 1]} visible={false}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={tex} transparent opacity={0} depthWrite={false} toneMapped={false} />
      </mesh>
      {mine.map((s) => (
        <AWSServiceNode key={s.id} s={s} L={L} map={panels[s.i].texture} color={g.colors[0]} />
      ))}
    </group>
  )
}
