'use client'
import {useSyncExternalStore} from 'react'
export function useDemo(engine) {
  return useSyncExternalStore(engine.subscribe, engine.read, engine.read)
}
