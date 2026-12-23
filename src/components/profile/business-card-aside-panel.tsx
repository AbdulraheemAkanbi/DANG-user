'use client'

import * as React from 'react'
import { Suspense } from 'react'

import { ProfileBusinessCardAsidePanelInner } from '@/components/profile/business-card-aside-panel-inner'

export function ProfileBusinessCardAsidePanel() {
  return (
    <Suspense fallback={null}>
      <ProfileBusinessCardAsidePanelInner />
    </Suspense>
  )
}