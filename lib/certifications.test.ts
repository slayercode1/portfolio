import { describe, expect, test } from 'bun:test'
import { splitCertificationTitle } from '@/lib/certifications'

describe('splitCertificationTitle', () => {
  test('sépare l’intitulé et le niveau Bac+5', () => {
    expect(splitCertificationTitle('Expert en développement (Bac+5)')).toEqual({
      name: 'Expert en développement',
      level: 'Bac+5',
    })
  })

  test('garde la barre oblique d’un niveau Bac+3/4', () => {
    expect(splitCertificationTitle('Concepteur développeur (Bac+3/4)')).toEqual({
      name: 'Concepteur développeur',
      level: 'Bac+3/4',
    })
  })

  test('renvoie l’intitulé seul quand il n’y a pas de niveau', () => {
    expect(splitCertificationTitle('Développeur web')).toEqual({ name: 'Développeur web', level: null })
  })
})
