// @vitest-environment jsdom
import React from 'react'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GamesProvider } from './GamesProvider'
import { useGames } from '../hooks/useGames'

vi.mock('../hooks/useAdb', () => ({
  useAdb: () => ({
    packages: [],
    isConnected: false,
    selectedDevice: null,
    selectedDeviceDetails: null
  })
}))

vi.mock('../hooks/useDependency', () => ({
  useDependency: () => ({ isReady: false })
}))

const forceSyncMock = vi.fn()

if (!globalThis.localStorage && window.localStorage) {
  Object.defineProperty(globalThis, 'localStorage', {
    value: window.localStorage,
    configurable: true
  })
}

function Harness(): React.JSX.Element {
  const { error, refreshGames } = useGames()
  return (
    <div>
      <button type="button" onClick={() => void refreshGames()}>
        Refresh
      </button>
      <div data-testid="error">{error ?? ''}</div>
    </div>
  )
}

beforeEach(() => {
  forceSyncMock.mockReset()
  ;(window as unknown as { api: unknown }).api = {
    app: { getVersion: vi.fn().mockResolvedValue('0.3.0') },
    games: {
      forceSync: forceSyncMock,
      getLastSyncTime: vi.fn().mockResolvedValue(null),
      onDownloadProgress: () => () => undefined,
      onBackgroundSyncComplete: () => () => undefined,
      onBackgroundSyncError: () => () => undefined
    }
  }
})

afterEach(() => {
  cleanup()
})

describe('GamesProvider refreshGames error surfacing', () => {
  it('preserves the underlying sync failure reason without the IPC wrapper prefix', async () => {
    forceSyncMock.mockRejectedValueOnce(
      new Error(
        "Error invoking remote method 'games:force-sync-games': Error: The catalog key request was rejected (retired)."
      )
    )

    const user = userEvent.setup()
    render(
      <GamesProvider>
        <Harness />
      </GamesProvider>
    )

    await user.click(screen.getByRole('button', { name: 'Refresh' }))

    await waitFor(() => {
      expect(screen.getByTestId('error').textContent).toBe(
        'Failed to refresh games: The catalog key request was rejected (retired).'
      )
    })
  })

  it('keeps the antivirus/VPN hint when rclone reports a directory error', async () => {
    forceSyncMock.mockRejectedValueOnce(new Error('meta.7z is a directory not a file'))

    const user = userEvent.setup()
    render(
      <GamesProvider>
        <Harness />
      </GamesProvider>
    )

    await user.click(screen.getByRole('button', { name: 'Refresh' }))

    await waitFor(() => {
      expect(screen.getByTestId('error').textContent).toContain('antivirus or a VPN')
    })
  })
})
