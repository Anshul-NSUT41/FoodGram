import { useCallback, useEffect, useRef, useState } from 'react'
import AppHeader from '../components/AppHeader'
import api, { getApiError } from '../services/api'

function PartnerDashboard() {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [video, setVideo] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const previewUrlRef = useRef('')
  const videoInputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadError, setUploadError] = useState('')
  const [notice, setNotice] = useState('')
  const [posts, setPosts] = useState([])
  const [postsLoading, setPostsLoading] = useState(true)
  const [postsError, setPostsError] = useState('')
  const [deletingId, setDeletingId] = useState('')

  const loadPosts = useCallback(async () => {
    try {
      const { data } = await api.get('/food/mine')
      if (!Array.isArray(data.food)) {
        throw new Error('The server returned an invalid post list.')
      }
      setPosts(data.food)
    } catch (error) {
      setPostsError(getApiError(error))
    } finally {
      setPostsLoading(false)
    }
  }, [])

  // Fetch partner posts when the dashboard mounts.
  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- This starts the initial API request.
    loadPosts()
  }, [loadPosts])

  useEffect(
    () => () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    },
    [],
  )

  function chooseVideo(file) {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    previewUrlRef.current = file ? URL.createObjectURL(file) : ''
    setPreviewUrl(previewUrlRef.current)
    setVideo(file)
  }

  async function handleUpload(event) {
    event.preventDefault()
    setUploadError('')
    setNotice('')
    if (!video) {
      setUploadError('Choose a video to upload.')
      return
    }

    const formData = new FormData()
    formData.append('name', name.trim())
    formData.append('description', description.trim())
    formData.append('video', video)

    setUploading(true)
    setUploadProgress(0)
    try {
      await api.post('/food', formData, {
        onUploadProgress: (event) => {
          if (event.total) {
            setUploadProgress(Math.round((event.loaded * 100) / event.total))
          }
        },
      })
      setName('')
      setDescription('')
      chooseVideo(null)
      if (videoInputRef.current) videoInputRef.current.value = ''
      setNotice('Your food video is live.')
      setPostsError('')
      await loadPosts()
    } catch (error) {
      setUploadError(getApiError(error))
    } finally {
      setUploading(false)
    }
  }

  async function handleDelete(postId) {
    setPostsError('')
    setDeletingId(postId)
    try {
      await api.delete(`/food/${postId}`)
      setPosts((currentPosts) => currentPosts.filter((post) => post._id !== postId))
    } catch (error) {
      setPostsError(getApiError(error))
    } finally {
      setDeletingId('')
    }
  }

  return (
    <div className="partner-page">
      <AppHeader section="Partner studio" />
      <main className="partner-main">
        <section className="partner-heading">
          <div>
            <p className="eyebrow">Your kitchen, in motion</p>
            <h1>Partner studio</h1>
            <p>Share a dish, tell its story, and bring new people to your table.</p>
          </div>
          <span className="post-count">
            {posts.length} {posts.length === 1 ? 'post' : 'posts'}
          </span>
        </section>

        <section className="studio-grid">
          <div className="upload-panel">
            <h2>Share a food video</h2>
            <p className="section-intro">Show people what is cooking today.</p>

            <form className="upload-form" onSubmit={handleUpload}>
              <label className="field">
                <span>Food name</span>
                <input
                  type="text"
                  name="name"
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="For example, house-made ramen"
                />
              </label>
              <label className="field">
                <span>Description <small>Optional</small></span>
                <textarea
                  name="description"
                  rows="3"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="What makes this dish special?"
                />
              </label>
              <label className="field file-field">
                <span>Video</span>
                <input
                  ref={videoInputRef}
                  type="file"
                  name="video"
                  accept="video/*"
                  required
                  onChange={(event) => chooseVideo(event.target.files?.[0] || null)}
                />
                <small>The video will be uploaded to your FoodGram feed.</small>
              </label>

              {previewUrl && (
                <div className="upload-preview">
                  <video src={previewUrl} controls muted playsInline />
                </div>
              )}
              {uploadError && <p className="form-error" role="alert">{uploadError}</p>}
              {notice && <p className="form-success" role="status">{notice}</p>}

              <button
                type="submit"
                className="button button--primary"
                disabled={uploading}
              >
                {uploading
                  ? `Uploading${uploadProgress ? ` ${uploadProgress}%` : ''}`
                  : 'Publish video'}
              </button>
            </form>
          </div>

          <section className="posts-section" aria-labelledby="posts-heading">
            <div className="posts-heading">
              <div>
                <h2 id="posts-heading">Your posts</h2>
                <p className="section-intro">Manage the videos you have shared.</p>
              </div>
              <button
                className="button button--quiet"
                type="button"
                onClick={() => {
                  setPostsLoading(true)
                  setPostsError('')
                  loadPosts()
                }}
                disabled={postsLoading}
              >
                Refresh
              </button>
            </div>

            {postsError && (
              <div className="inline-error" role="alert">
                <p>{postsError}</p>
                <button
                  className="text-button"
                  type="button"
                  onClick={() => {
                    setPostsLoading(true)
                    setPostsError('')
                    loadPosts()
                  }}
                >
                  Try again
                </button>
              </div>
            )}
            {postsLoading && <div className="posts-placeholder">Loading your posts</div>}
            {!postsLoading && !postsError && posts.length === 0 && (
              <div className="posts-empty">
                <h3>Your first post starts here.</h3>
                <p>Upload a short video to introduce your food to the community.</p>
              </div>
            )}
            {!postsLoading && posts.length > 0 && (
              <div className="post-list">
                {posts.map((post) => (
                  <article className="post-item" key={post._id}>
                    <video src={post.video} controls muted playsInline preload="metadata" />
                    <div className="post-copy">
                      <h3>{post.name}</h3>
                      {post.description && <p>{post.description}</p>}
                      <button
                        type="button"
                        className="text-button text-button--danger"
                        disabled={deletingId === post._id}
                        onClick={() => handleDelete(post._id)}
                      >
                        {deletingId === post._id ? 'Removing' : 'Delete post'}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </section>
      </main>
    </div>
  )
}

export default PartnerDashboard
