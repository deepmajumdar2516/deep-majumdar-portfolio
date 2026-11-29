import { useEffect, useState } from 'react'
import { getPlaceholderProjectImage, resolveAssetUrl } from '../utils/assets'

export default function ImageCarousel({ images = [], altPrefix = 'Screenshot' }) {
  const [index, setIndex] = useState(0)
  const [failedSrcs, setFailedSrcs] = useState({})

  useEffect(() => {
    setIndex(0)
    setFailedSrcs({})
  }, [images])

  const list = images?.length ? images : [getPlaceholderProjectImage()]
  const currentRaw = list[index] || list[0]
  const currentResolved = failedSrcs[currentRaw]
    ? getPlaceholderProjectImage()
    : resolveAssetUrl(currentRaw, getPlaceholderProjectImage())

  const prev = () => setIndex((i) => (i === 0 ? list.length - 1 : i - 1))
  const next = () => setIndex((i) => (i === list.length - 1 ? 0 : i + 1))

  return (
    <div className="carousel">
      <img
        src={currentResolved}
        alt={`${altPrefix} ${index + 1}`}
        className="carousel-img"
        loading="lazy"
        onError={() => setFailedSrcs((prevMap) => ({ ...prevMap, [currentRaw]: true }))}
      />
      {list.length > 1 && (
        <>
          <button type="button" className="carousel-btn carousel-btn--prev" onClick={prev} aria-label="Previous image">
            ‹
          </button>
          <button type="button" className="carousel-btn carousel-btn--next" onClick={next} aria-label="Next image">
            ›
          </button>
          <div className="carousel-dots">
            {list.map((_, i) => (
              <button
                key={i}
                type="button"
                className={i === index ? 'active' : ''}
                onClick={() => setIndex(i)}
                aria-label={`Slide ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
