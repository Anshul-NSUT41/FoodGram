import { useEffect, useRef, useState } from 'react'
import AppHeader from '../components/AppHeader'
import api, { getApiError } from '../services/api'

function FeedPage() {
  const [foods, setFoods] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [loadError, setLoadError] = useState('')
  const videoElements = useRef([])
  const feedScroller = useRef(null)

  useEffect(() => {
    let active = true
    api
      .get('/food')
      .then(({ data }) => {
        if (!Array.isArray(data.food)) {
          throw new Error('The server returned an invalid food feed.')
        }
        if (active) setFoods(data.food)
      })
      .catch((requestError) => {
        if (active) setLoadError(getApiError(requestError))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!feedScroller.current || !foods.length) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target
          if (entry.isIntersecting) {
            video.play().catch((playError) => {
              if (playError.name !== 'AbortError') {
                setError('This video could not be played. Try opening its controls.')
              }
            })
          } else {
            video.pause()
          }
        })
      },
      { root: feedScroller.current, threshold: 0.65 },
    )

    videoElements.current.forEach((video) => {
      if (video) observer.observe(video)
    })

    return () => observer.disconnect()
  }, [foods])

  function retryFeed() {
    setLoadError('')
    setLoading(true)
    api
      .get('/food')
      .then(({ data }) => {
        if (!Array.isArray(data.food)) {
          throw new Error('The server returned an invalid food feed.')
        }
        setFoods(data.food)
      })
      .catch((requestError) => setLoadError(getApiError(requestError)))
      .finally(() => setLoading(false))
  }

  return (
    <div className="feed-page">
      <AppHeader section="For you" />
      {error && (
        <p className="feed-notice" role="status">
          {error}
          <button type="button" onClick={() => setError('')}>Dismiss</button>
        </p>
      )}
      <main className="feed-scroller" ref={feedScroller}>
        {loading && (
          <section className="feed-state" aria-label="Loading food videos">
            <div className="feed-skeleton" />
            <p>Loading the latest plates</p>
          </section>
        )}
        {!loading && loadError && (
          <section className="feed-state">
            <h1>We could not load the feed</h1>
            <p>{loadError}</p>
            <button className="button button--primary" type="button" onClick={retryFeed}>
              Try again
            </button>
          </section>
        )}
        {!loading && !loadError && foods.length === 0 && (
          <section className="feed-state">
            <h1>The feed is ready for its first plate.</h1>
            <p>Food videos from local partners will show up here.</p>
          </section>
        )}
        {!loading &&
          !loadError &&
          foods.map((food, index) => (
            <article className="feed-item" key={food._id}>
              <div className="video-frame">
                <video
                  ref={(element) => {
                    videoElements.current[index] = element
                  }}
                  className="feed-video"
                  src={food.video}
                  muted
                  loop
                  playsInline
                  controls
                  preload={index === 0 ? 'metadata' : 'none'}
                  onError={() => setError('A video could not be loaded. It may need to be uploaded again.')}
                />
                <div className="video-caption">
                  <p className="restaurant-name">
                    {food.foodPartner?.name || 'FoodGram partner'}
                  </p>
                  <h1>{food.name}</h1>
                  {food.description && <p className="food-description">{food.description}</p>}
                </div>
              </div>
            </article>
          ))}
      </main>
    </div>
  )
}

export default FeedPage
