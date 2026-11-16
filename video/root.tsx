import { Composition, Folder } from 'remotion'
import { FPS, VIDEO_HEIGHT, VIDEO_WIDTH } from './kit'
import { FINDER_DURATION, FinderVideo } from './scenes/finder'
import { KODL_DURATION, KodlVideo } from './scenes/kodl'
import { ORVEXORM_DURATION, OrvexOrmVideo } from './scenes/orvexorm'
import { SEIGOS_DURATION, SeigosVideo } from './scenes/seigos'

// Vidéos jouées au survol des cartes projet (public/videos/*-preview.mp4).
const PREVIEWS = [
  { id: 'KodlPreview', component: KodlVideo, durationInFrames: KODL_DURATION },
  { id: 'FinderPreview', component: FinderVideo, durationInFrames: FINDER_DURATION },
  { id: 'SeigosPreview', component: SeigosVideo, durationInFrames: SEIGOS_DURATION },
  { id: 'OrvexOrmPreview', component: OrvexOrmVideo, durationInFrames: ORVEXORM_DURATION },
]

export function RemotionRoot() {
  return (
    <Folder name="Project-Previews">
      {PREVIEWS.map((preview) => (
        <Composition key={preview.id} {...preview} fps={FPS} width={VIDEO_WIDTH} height={VIDEO_HEIGHT} />
      ))}
    </Folder>
  )
}
