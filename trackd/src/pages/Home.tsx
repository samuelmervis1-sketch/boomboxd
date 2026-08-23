import { useState, useEffect, useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import type { User } from '@supabase/supabase-js'
import { spotifyApi, type SpotifyAlbum, type SpotifyTrack } from '../services/spotifyApi'
import { supabase } from '../lib/supabase'
import { ratingsApi, type Rating } from '../lib/ratingsApi'
import { profilesApi, type Profile } from '../lib/profilesApi'
import { StarGlyph } from '../components/RatingModal'
import {
  discoverApi,
  type TrendingItem,
  type TopRatedAlbum,
  type RankedItem,
  type UserStats,
} from '../lib/discoverApi'
import { formatDuration } from '../lib/format'
import { describeError } from '../lib/errorMessage'
import type { RatingFilterMode } from '../lib/ratingFilter'
import RatingModal from '../components/RatingModal'
import AlbumArt from '../components/AlbumArt'
import Seo from '../components/Seo'
import {
  SkeletonList,
  SkeletonTrackRow,
  SkeletonAlbumCard,
  SkeletonDiscoverCard,
} from '../components/Skeleton'
import './Home.css'

type Tab = 'songs' | 'albums'

const SEARCH_EXAMPLES = ['Kendrick Lamar', 'APT', 'Brat']
const WELCOME_DISMISSED_KEY = 'boomboxd:welcome-dismissed'

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  )
}

function FlameIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="flame-icon" aria-hidden="true">
      <path d="M13.4 2.2c.3 2.6-.7 4.3-2.2 5.8-1.6 1.6-3.7 3-4.9 5.6a7.5 7.5 0 0 0 3.4 9.6 5.6 5.6 0 0 1-1-5.3c.6-1.8 2-2.9 2.9-4.4.5 1 .5 2 .4 3 1.3-.9 2.2-2.3 2.5-3.9 1.6 1.7 2.6 3.6 2.6 5.6a7 7 0 0 1-2.3 5.1 7.6 7.6 0 0 0 4.6-7c0-4.6-3.4-8.2-6-10.1z" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
}

function formatRatingValue(rating: number) {
  return Number.isInteger(rating) ? String(rating) : rating.toFixed(1)
}

function RateButton({
  rating,
  label,
  className = '',
  onClick,
}: {
  rating: Rating | null
  label: string
  className?: string
  onClick: (e: React.MouseEvent) => void
}) {
  return (
    <button
      type="button"
      className={`rate-btn${rating ? ' rate-btn-rated' : ''} ${className}`.trim()}
      onClick={onClick}
      aria-label={
        rating
          ? `You rated this ${formatRatingValue(rating.rating)} stars. Tap to edit.`
          : label
      }
    >
      <span className="rate-btn-star" aria-hidden="true">★</span>
      {rating && <span className="rate-btn-value">{formatRatingValue(rating.rating)}</span>}
    </button>
  )
}

function AlbumCard({
  album,
  rating,
  onRate,
}: {
  album: SpotifyAlbum
  rating: Rating | null
  onRate: (album: SpotifyAlbum) => void
}) {
  const image = album.images[0]?.url
  const artist = album.artists.map(a => a.name).join(', ')
  const year = album.release_date?.slice(0, 4) ?? ''

  return (
    <div className="album-card">
      <Link to={`/album/${album.id}`} className="album-card-link">
        <div className="album-card-art">
          <AlbumArt src={image} alt={album.name} placeholderClassName="album-card-art-placeholder" loading="lazy" />
        </div>
        <div className="album-card-info">
          <div className="album-card-title" title={album.name}>{album.name}</div>
          <div className="album-card-meta">
            <span className="album-card-artist" title={artist}>{artist}</span>
            {year && (
              <>
                <span className="album-card-dot">·</span>
                <span className="album-card-year">{year}</span>
              </>
            )}
          </div>
        </div>
      </Link>
      <RateButton
        rating={rating}
        label="Rate this album"
        className="rate-btn-corner"
        onClick={e => {
          e.preventDefault()
          e.stopPropagation()
          onRate(album)
        }}
      />
    </div>
  )
}

function TrackCard({
  track,
  rating,
  onRate,
}: {
  track: SpotifyTrack
  rating: Rating | null
  onRate: (track: SpotifyTrack) => void
}) {
  const image = track.album?.images[0]?.url
  const artist = track.artists.map(a => a.name).join(', ')

  return (
    <div className="track-card">
      <Link to={`/track/${track.id}`} className="track-card-link">
        <div className="track-card-art">
          <AlbumArt src={image} alt={track.name} placeholderClassName="track-card-art-placeholder" loading="lazy" />
        </div>
        <div className="track-card-info">
          <div className="track-card-title" title={track.name}>{track.name}</div>
          <div className="track-card-meta">
            <span className="track-card-artist" title={artist}>{artist}</span>
          </div>
        </div>
        <span className="track-card-duration">{formatDuration(track.duration_ms)}</span>
      </Link>
      <RateButton
        rating={rating}
        label="Rate this song"
        className="rate-btn-inline"
        onClick={e => {
          e.preventDefault()
          e.stopPropagation()
          onRate(track)
        }}
      />
    </div>
  )
}

export default function Home() {
  const [tab, setTab] = useState<Tab>('songs')
  const [query, setQuery] = useState('')
  const [trackResults, setTrackResults] = useState<SpotifyTrack[]>([])
  const [albumResults, setAlbumResults] = useState<SpotifyAlbum[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [user, setUser] = useState<User | null>(null)
  const [ratingTrack, setRatingTrack] = useState<SpotifyTrack | null>(null)
  const [ratingAlbum, setRatingAlbum] = useState<SpotifyAlbum | null>(null)
  const [myTrackRatings, setMyTrackRatings] = useState<Record<string, Rating>>({})
  const [myAlbumRatings, setMyAlbumRatings] = useState<Record<string, Rating>>({})
  const [signInPrompt, setSignInPrompt] = useState(false)
  const [signInGate, setSignInGate] = useState(false)
  const [welcomeDismissed, setWelcomeDismissed] = useState(
    () => localStorage.getItem(WELCOME_DISMISSED_KEY) === '1'
  )
  const [trending, setTrending] = useState<TrendingItem[]>([])
  const [trendingLoading, setTrendingLoading] = useState(false)

  // Home-page editorial sections. All derived from the ratings table.
  const [featured, setFeatured] = useState<TopRatedAlbum | null>(null)
  const [recentReviews, setRecentReviews] = useState<Rating[]>([])
  const [reviewerProfiles, setReviewerProfiles] = useState<Record<string, Profile>>({})
  const [monthTop, setMonthTop] = useState<RankedItem[]>([])
  const [stats, setStats] = useState<UserStats | null>(null)
  const [sectionsLoading, setSectionsLoading] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  // These sections are hidden once a search is under way. Depending on this
  // boolean instead of the raw `query` matters: `query` changes on every
  // keystroke, so the effects below used to refire (and race each other) on
  // each character typed before the 2-char search threshold was crossed.
  const browsing = Boolean(user) && query.trim().length < 2
  const userId = user?.id
  // The Songs/Albums toggle scopes the whole page, not just search results.
  const sectionType: RatingFilterMode = tab === 'songs' ? 'songs' : 'albums'

  // Trending row only makes sense before a search is typed, and only for
  // signed-in users (signed-out users can't search at all yet).
  useEffect(() => {
    if (!browsing) return
    let cancelled = false
    setTrendingLoading(true)
    discoverApi.getTrending(12, 7, sectionType)
      .then(items => { if (!cancelled) setTrending(items) })
      .catch(e => {
        if (cancelled) return
        describeError(e, 'Could not load trending')
        setTrending([])
      })
      .finally(() => { if (!cancelled) setTrendingLoading(false) })
    return () => { cancelled = true }
  }, [browsing, userId, sectionType])

  // Everything below the search box, reloaded when the type filter changes.
  useEffect(() => {
    if (!browsing || !userId) return
    let cancelled = false
    setSectionsLoading(true)
    // Each call keeps its own catch so one failing section can't blank the
    // other three — but the failure is logged rather than swallowed, which
    // is what previously made an empty section indistinguishable from a
    // genuinely empty one.
    Promise.all([
      discoverApi.getFeaturedAlbum(2).catch(e => { describeError(e, 'Could not load featured album'); return null }),
      discoverApi.getRecentlyReviewed(6, sectionType).catch(e => { describeError(e, 'Could not load recently reviewed'); return [] }),
      discoverApi.getTopRatedThisMonth(5, 2, sectionType).catch(e => { describeError(e, 'Could not load top rated this month'); return [] }),
      discoverApi.getUserStats(userId, sectionType).catch(e => { describeError(e, 'Could not load your stats'); return null }),
    ])
      .then(([feat, reviews, month, userStats]) => {
        if (cancelled) return
        setFeatured(feat)
        setRecentReviews(reviews)
        setMonthTop(month)
        setStats(userStats)
      })
      // Not guarded on `cancelled`: leaving this true when a run is
      // superseded is what previously stranded the sections on skeletons.
      .finally(() => setSectionsLoading(false))
    return () => { cancelled = true }
  }, [browsing, userId, sectionType])

  // Names for the Recently Reviewed cards. Cancellation matters here too —
  // without it a slower earlier request could land after a newer one and
  // repaint the cards with the previous batch's names.
  useEffect(() => {
    const ids = [...new Set(recentReviews.map(r => r.user_id))]
    if (ids.length === 0) { setReviewerProfiles({}); return }
    let cancelled = false
    profilesApi.getProfiles(ids)
      .then(ps => { if (!cancelled) setReviewerProfiles(Object.fromEntries(ps.map(p => [p.id, p]))) })
      .catch(e => {
        if (cancelled) return
        describeError(e, 'Could not load reviewer names')
        setReviewerProfiles({})
      })
    return () => { cancelled = true }
  }, [recentReviews])

  function dismissWelcome() {
    localStorage.setItem(WELCOME_DISMISSED_KEY, '1')
    setWelcomeDismissed(true)
  }

  const runSearch = useCallback(async (q: string, activeTab: Tab) => {
    if (q.trim().length < 2) {
      setTrackResults([])
      setAlbumResults([])
      setTotal(0)
      setError(null)
      return
    }
    setLoading(true)
    setError(null)
    try {
      if (activeTab === 'songs') {
        const data = await spotifyApi.searchTracks(q.trim(), 10)
        const items = data.tracks.items
          .filter(Boolean)
          .slice()
          .sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))
        setTrackResults(items)
        setTotal(data.tracks.total)
      } else {
        const data = await spotifyApi.search(q.trim(), 10)
        setAlbumResults(data.albums.items.filter(Boolean))
        setTotal(data.albums.total)
      }
    } catch {
      setError('Could not reach Spotify. Check your API credentials.')
      setTrackResults([])
      setAlbumResults([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => runSearch(query, tab), 420)
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [query, tab, runSearch])

  // Batch-fetch the signed-in user's existing ratings for the visible search
  // results so rated tracks/albums can show their rating inline.
  useEffect(() => {
    if (!user || trackResults.length === 0) {
      setMyTrackRatings({})
      return
    }
    let cancelled = false
    ratingsApi.getMyRatingsForTracks(trackResults.map(t => t.id))
      .then(map => { if (!cancelled) setMyTrackRatings(map) })
      .catch(() => { if (!cancelled) setMyTrackRatings({}) })
    return () => { cancelled = true }
  }, [trackResults, user])

  useEffect(() => {
    if (!user || albumResults.length === 0) {
      setMyAlbumRatings({})
      return
    }
    let cancelled = false
    ratingsApi.getMyRatingsForAlbums(albumResults.map(a => a.id))
      .then(map => { if (!cancelled) setMyAlbumRatings(map) })
      .catch(() => { if (!cancelled) setMyAlbumRatings({}) })
    return () => { cancelled = true }
  }, [albumResults, user])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (debounceRef.current) clearTimeout(debounceRef.current)
    runSearch(query, tab)
  }

  function handleTabChange(next: Tab) {
    setTab(next)
    setError(null)
  }

  function openTrackRating(track: SpotifyTrack) {
    if (!user) { setSignInPrompt(true); return }
    if (!track.album) return
    setSignInPrompt(false)
    setRatingTrack(track)
  }

  function openAlbumRating(album: SpotifyAlbum) {
    if (!user) { setSignInPrompt(true); return }
    setSignInPrompt(false)
    setRatingAlbum(album)
  }

  function handleTrackRated(track: SpotifyTrack, saved: Rating | null) {
    setMyTrackRatings(prev => {
      const next = { ...prev }
      if (saved) next[track.id] = saved
      else delete next[track.id]
      return next
    })
    setRatingTrack(null)
  }

  function handleAlbumRated(album: SpotifyAlbum, saved: Rating | null) {
    setMyAlbumRatings(prev => {
      const next = { ...prev }
      if (saved) next[album.id] = saved
      else delete next[album.id]
      return next
    })
    setRatingAlbum(null)
  }

  const results = tab === 'songs' ? trackResults : albumResults
  const showEmpty = !loading && !error && query.trim().length >= 2 && results.length === 0
  const showPrompt = !loading && !error && query.trim().length < 2

  return (
    <div className="home">
      <Seo />

      {user && !welcomeDismissed && (
        <div className="welcome-banner">
          <div className="welcome-banner-body">
            <p className="welcome-banner-title">Welcome to boomboxd! 🎧</p>
            <p className="welcome-banner-text">
              Start by searching for a song you love and rating it. Your ratings build
              your profile, and you can collect favourites into lists.
            </p>
          </div>
          <button
            type="button"
            className="welcome-banner-close"
            onClick={dismissWelcome}
            aria-label="Dismiss welcome message"
          >
            <CloseIcon />
          </button>
        </div>
      )}

      <div className="search-wrap">
        {/* The community's best-rated album, blurred way back, gives the hero
            depth and quietly shows the app has content in it. Decorative. */}
        {featured?.albumImage && (
          <div
            className="search-hero-bg"
            style={{ backgroundImage: `url(${featured.albumImage})` }}
            aria-hidden="true"
          />
        )}
        <span className="search-eyebrow">boomboxd</span>
        <h1 className="search-heading">What are you listening to?</h1>
        <p className="search-tagline">Rate songs and albums. Share your taste.</p>

        <div className="search-tabs" role="tablist" aria-label="Search type">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'songs'}
            className={`search-tab${tab === 'songs' ? ' active' : ''}`}
            onClick={() => handleTabChange('songs')}
          >
            Songs
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'albums'}
            className={`search-tab${tab === 'albums' ? ' active' : ''}`}
            onClick={() => handleTabChange('albums')}
          >
            Albums
          </button>
        </div>

        <form className={`search-form${user ? '' : ' search-form-disabled'}`} onSubmit={user ? handleSubmit : e => e.preventDefault()}>
          <input
            className={`search-input${user ? '' : ' search-input-disabled'}`}
            type="search"
            placeholder={user ? (tab === 'songs' ? 'Search songs, artists…' : 'Search albums, artists…') : 'Sign in to search songs...'}
            value={query}
            onChange={e => { if (user) setQuery(e.target.value) }}
            onMouseDown={e => { if (!user) { e.preventDefault(); setSignInGate(true) } }}
            onFocus={e => { if (!user) { e.target.blur(); setSignInGate(true) } }}
            readOnly={!user}
            tabIndex={user ? 0 : -1}
            autoFocus={!!user}
            autoComplete="off"
            spellCheck={false}
          />
          <button
            className="search-btn"
            type={user ? 'submit' : 'button'}
            aria-label="Search"
            onClick={() => { if (!user) setSignInGate(true) }}
          >
            <SearchIcon />
          </button>
        </form>

        <p className="search-hint">
          Try searching{' '}
          {SEARCH_EXAMPLES.map((example, i) => (
            <span key={example}>
              {i > 0 && (i === SEARCH_EXAMPLES.length - 1 ? ' or ' : ', ')}
              <button
                type="button"
                className="search-hint-example"
                onClick={() => { if (user) setQuery(example); else setSignInGate(true) }}
              >
                {example}
              </button>
            </span>
          ))}
        </p>

        {signInPrompt && (
          <p className="sign-in-prompt">
            <Link to="/profile">Sign in</Link> to rate songs
          </p>
        )}
      </div>

      {signInGate && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setSignInGate(false) }}>
          <div className="modal sign-in-gate" role="dialog" aria-modal="true" aria-label="Sign in required">
            <button className="modal-close sign-in-gate-close" onClick={() => setSignInGate(false)} aria-label="Close">×</button>
            <p className="sign-in-gate-text">Sign in to search and rate music</p>
            <Link to="/profile" className="btn-rate sign-in-gate-btn" onClick={() => setSignInGate(false)}>
              Sign in
            </Link>
          </div>
        </div>
      )}

      {/* Results load into a shell that's already on screen, so skeletons
          sized to the real rows keep the layout from jumping. */}
      {loading && (
        tab === 'songs' ? (
          <div className="track-list">
            <SkeletonList count={6}>{i => <SkeletonTrackRow key={i} />}</SkeletonList>
          </div>
        ) : (
          <div className="album-grid">
            <SkeletonList count={10}>{i => <SkeletonAlbumCard key={i} />}</SkeletonList>
          </div>
        )
      )}

      {error && (
        <div className="search-status">{error}</div>
      )}

      {showPrompt && !user && (
        <div className="how-it-works">
          <div className="how-it-works-step">
            <span className="how-it-works-num">1</span>
            <p className="how-it-works-title">Search</p>
            <p className="how-it-works-text">Find any song or album from Spotify's catalogue.</p>
          </div>
          <div className="how-it-works-step">
            <span className="how-it-works-num">2</span>
            <p className="how-it-works-title">Rate it</p>
            <p className="how-it-works-text">Give it up to five stars and write a short review.</p>
          </div>
          <div className="how-it-works-step">
            <span className="how-it-works-num">3</span>
            <p className="how-it-works-title">Share your taste</p>
            <p className="how-it-works-text">Build lists, follow friends, and compare ratings.</p>
          </div>
        </div>
      )}

      {showPrompt && user && (trendingLoading || trending.length > 0) && (
        <div className="home-section">
          <p className="section-heading section-heading-flame">
            <FlameIcon /> Trending on boomboxd
          </p>
          {trendingLoading ? (
            <div className="trending-scroll">
              <SkeletonList count={6}>{i => <SkeletonDiscoverCard key={i} />}</SkeletonList>
            </div>
          ) : (
            <div className="trending-scroll">
              {trending.map(item => (
                <Link
                  key={`${item.type}:${item.id}`}
                  to={item.type === 'album' ? `/album/${item.id}` : `/track/${item.id}`}
                  className="trending-card"
                >
                  <div
                    className="trending-card-art art-glow"
                    style={item.image ? ({ '--art': `url(${item.image})` } as React.CSSProperties) : undefined}
                  >
                    <AlbumArt src={item.image} alt={item.name} placeholderClassName="trending-card-art-placeholder" loading="lazy" />
                  </div>
                  <div className="trending-card-info">
                    <p className="trending-card-title" title={item.name}>{item.name}</p>
                    <p className="trending-card-artist" title={item.artist}>{item.artist}</p>
                    <span className="trending-card-pill">
                      <span className="trending-card-pill-star">★</span>
                      {item.ratingCount} {item.ratingCount === 1 ? 'rating' : 'ratings'} this week
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Recently reviewed ── */}
      {showPrompt && user && (sectionsLoading || recentReviews.length > 0) && (
        <div className="home-section">
          <p className="section-heading">Recently reviewed</p>
          {sectionsLoading ? (
            <div className="home-review-scroll">
              <SkeletonList count={4}>{i => <SkeletonDiscoverCard key={i} />}</SkeletonList>
            </div>
          ) : (
            <div className="home-review-scroll">
              {recentReviews.map(r => {
                const p = reviewerProfiles[r.user_id]
                const isTrack = !!r.spotify_track_id
                return (
                  <Link
                    key={r.id}
                    to={isTrack ? `/track/${r.spotify_track_id}` : `/album/${r.album_id}`}
                    className="home-review-card"
                  >
                    <div className="home-review-card-head">
                      <div
                        className="home-review-art art-glow"
                        style={r.album_image ? ({ '--art': `url(${r.album_image})` } as React.CSSProperties) : undefined}
                      >
                        <AlbumArt src={r.album_image} alt={r.album_name} placeholderClassName="home-review-art-placeholder" loading="lazy" />
                      </div>
                      <div className="home-review-titles">
                        <p className="home-review-name" title={isTrack ? (r.track_name ?? '') : r.album_name}>
                          {isTrack ? r.track_name : r.album_name}
                        </p>
                        <p className="home-review-artist" title={r.album_artist}>{r.album_artist}</p>
                        <span className="home-review-stars">
                          {[1, 2, 3, 4, 5].map(n => <StarGlyph key={n} value={r.rating} pos={n} />)}
                        </span>
                      </div>
                    </div>
                    <p className="home-review-text">{r.review}</p>
                    <p className="home-review-by">
                      {p?.username ? `@${p.username}` : 'a boomboxd fan'}
                    </p>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* ── Top rated this month ── */}
      {showPrompt && user && monthTop.length > 0 && (
        <div className="home-section">
          <p className="section-heading">Top rated this month</p>
          <ol className="ranked-list">
            {monthTop.map((item, i) => (
              <li key={`${item.type}:${item.id}`}>
                <Link
                  to={item.type === 'album' ? `/album/${item.id}` : `/track/${item.id}`}
                  className="ranked-row"
                >
                  <span className="ranked-num">{i + 1}</span>
                  <div
                    className="ranked-art art-glow"
                    style={item.image ? ({ '--art': `url(${item.image})` } as React.CSSProperties) : undefined}
                  >
                    <AlbumArt src={item.image} alt={item.name} placeholderClassName="ranked-art-placeholder" loading="lazy" />
                  </div>
                  <div className="ranked-body">
                    <p className="ranked-name" title={item.name}>{item.name}</p>
                    <p className="ranked-artist" title={item.artist}>{item.artist}</p>
                  </div>
                  <div className="ranked-score">
                    <span className="ranked-stars">
                      {[1, 2, 3, 4, 5].map(n => <StarGlyph key={n} value={item.avgRating} pos={n} />)}
                    </span>
                    <span className="ranked-count">
                      {item.avgRating.toFixed(1)} · {item.ratingCount} {item.ratingCount === 1 ? 'rating' : 'ratings'}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* ── Your stats ── */}
      {showPrompt && user && stats && stats.totalRatings > 0 && (
        <div className="home-section">
          <p className="section-heading">Your stats</p>
          <div className="home-stat-card">
            <div className="home-stat-grid">
              <div className="home-stat">
                <span className="home-stat-value">{stats.totalRatings}</span>
                <span className="home-stat-label">Ratings</span>
              </div>
              <div className="home-stat">
                <span className="home-stat-value">{stats.avgRating.toFixed(1)}</span>
                <span className="home-stat-label">Avg rating</span>
              </div>
              <div className="home-stat home-stat-wide">
                <span className="home-stat-value home-stat-text" title={stats.topArtist ?? ''}>
                  {stats.topArtist ?? '—'}
                </span>
                <span className="home-stat-label">
                  Most rated{stats.topArtistCount > 0 ? ` · ${stats.topArtistCount}` : ''}
                </span>
              </div>
            </div>

            {(stats.bestTrackId || stats.bestAlbumId) && (
              <Link
                to={stats.bestTrackId ? `/track/${stats.bestTrackId}` : `/album/${stats.bestAlbumId}`}
                className="home-stat-best"
              >
                <div
                  className="home-stat-best-art art-glow"
                  style={stats.bestAlbumImage ? ({ '--art': `url(${stats.bestAlbumImage})` } as React.CSSProperties) : undefined}
                >
                  <AlbumArt src={stats.bestAlbumImage} alt={stats.bestAlbumName ?? ''} placeholderClassName="home-stat-best-placeholder" loading="lazy" />
                </div>
                <div className="home-stat-best-body">
                  <span className="home-stat-label">Your highest rated</span>
                  <p className="home-stat-best-name">{stats.bestAlbumName}</p>
                  <span className="home-stat-best-score">
                    {[1, 2, 3, 4, 5].map(n => <StarGlyph key={n} value={stats.bestAlbumRating} pos={n} />)}
                  </span>
                </div>
              </Link>
            )}
          </div>
        </div>
      )}

      {showEmpty && (
        <div className="search-status">No results for "{query}"</div>
      )}

      {!loading && tab === 'songs' && trackResults.length > 0 && (
        <>
          <p className="results-meta">{total.toLocaleString()} songs found</p>
          <div className="track-list">
            {trackResults.map(track => (
              <TrackCard
                key={track.id}
                track={track}
                rating={myTrackRatings[track.id] ?? null}
                onRate={openTrackRating}
              />
            ))}
          </div>
        </>
      )}

      {!loading && tab === 'albums' && albumResults.length > 0 && (
        <>
          <p className="results-meta">{total.toLocaleString()} albums found</p>
          <div className="album-grid">
            {albumResults.map(album => (
              <AlbumCard
                key={album.id}
                album={album}
                rating={myAlbumRatings[album.id] ?? null}
                onRate={openAlbumRating}
              />
            ))}
          </div>
        </>
      )}

      {ratingTrack && ratingTrack.album && (
        <RatingModal
          album={ratingTrack.album}
          track={ratingTrack}
          existing={myTrackRatings[ratingTrack.id] ?? null}
          onClose={() => setRatingTrack(null)}
          onSaved={saved => handleTrackRated(ratingTrack, saved)}
        />
      )}

      {ratingAlbum && (
        <RatingModal
          album={ratingAlbum}
          existing={myAlbumRatings[ratingAlbum.id] ?? null}
          onClose={() => setRatingAlbum(null)}
          onSaved={saved => handleAlbumRated(ratingAlbum, saved)}
        />
      )}
    </div>
  )
}
