import { useState, useEffect } from 'react'
import { db } from '../api/firebase'

const DEFAULTS = {
  announcement: '',
  tagline: '',
  accentColor: '',
  showTicker: true,
  heroStyle: 'standard',
}

export function useSiteSettings() {
  const [siteSettings, setSiteSettings] = useState(DEFAULTS)

  useEffect(() => {
    if (!db) return

    let mounted = true

    async function fetchSettings() {
      const { data } = await db.from('settings').select('*').eq('id', 'site').maybeSingle()
      if (!mounted) return
      if (data) {
        setSiteSettings(s => ({
          ...DEFAULTS,
          ...s,
          announcement: data.announcement || '',
          tagline: data.tagline || '',
          accentColor: data.accent_color || '',
          showTicker: data.show_ticker !== false,
          heroStyle: data.hero_style || 'standard',
        }))
      }
    }

    fetchSettings()

    const channelName = `settings-changes-${Math.random().toString(36).slice(2)}`
    const channel = db
      .channel(channelName)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'settings', filter: 'id=eq.site' }, () => {
        if (mounted) fetchSettings()
      })
      .subscribe()

    return () => {
      mounted = false
      channel.unsubscribe().catch(() => {})
      db.removeChannel(channel).catch(() => {})
    }
  }, [])

  return siteSettings
}
