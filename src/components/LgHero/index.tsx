'use client'
/* eslint-disable @next/next/no-img-element */
import { useState, useEffect } from 'react'
import Link from 'next/link'

type HeroImage = { url: string; alt?: string; position?: string }

// Toggle: true = static PNG title overlay (welcome-overlay.png) centered over the slides.
// Set to false to restore the original HTML text overlay (ornaments + "Welcome to Red Letter Clay").
const USE_IMAGE_OVERLAY = true
const IMAGE_OVERLAY_SRC = '/assets/img/welcome-overlay.png'

type Props = {
  images: HeroImage[]
}

export function LgHero({ images }: Props) {
  const [index, setIndex] = useState(0)
  const multi = images.length > 1

  useEffect(() => {
    if (!multi) return
    const id = setInterval(() => setIndex((i) => (i + 1) % images.length), 7000)
    return () => clearInterval(id)
  }, [multi, images.length])

  if (images.length === 0) return null

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '80vh',
        minHeight: '500px',
        maxHeight: '900px',
        overflow: 'hidden',
      }}
    >
      {/* Background images — fade between them */}
      {images.map((img, i) => (
        <img
          key={img.url}
          src={img.url.includes('imagekit.io') ? `${img.url}?tr=w-1920,f-webp` : img.url}
          alt={img.alt || ''}
          fetchPriority={i === 0 ? 'high' : 'low'}
          loading={i === 0 ? 'eager' : 'lazy'}
          decoding={i === 0 ? 'sync' : 'async'}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: img.position ?? 'top center',
            opacity: i === index ? 1 : 0,
            transition: 'opacity 1.2s ease-in-out',
          }}
        />
      ))}

      {/* Overlay — flat dark tint over the whole image for title contrast */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(0,0,0,0.3)',
        }}
      />

      {/* Image title overlay — fixed above the fading slides, never moves with them */}
      {USE_IMAGE_OVERLAY && (
        <img
          src={IMAGE_OVERLAY_SRC}
          alt="Welcome to Red Letter Clay — handmade in Chicago by Davey Ball"
          className="animate__animated animate__fadeIn"
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 1,
            width: 'min(90%, 900px)',
            maxHeight: '70%',
            height: 'auto',
            objectFit: 'contain',
            pointerEvents: 'none',
            userSelect: 'none',
          }}
        />
      )}

      {/* Title + ornament (original text overlay — shown when USE_IMAGE_OVERLAY is false) */}
      {!USE_IMAGE_OVERLAY && (
      <div
        className="animate__animated animate__fadeIn"
        style={{
          position: 'relative',
          zIndex: 1,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: '2rem 1rem',
          color: 'white',
        }}
      >
        {/* Ornaments */}
        <div
          className="ornament"
          style={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'center',
            marginBottom: '1rem',
            gap: '0.5rem',
          }}
        >
          <img
            src="https://ik.imagekit.io/raygun/redletterclay/Petal%20Left.png"
            alt=""
            style={{ width: 40, filter: 'brightness(0) invert(1)' }}
            className="animate__animated animate__fadeInLeft"
          />
          <img
            src="https://ik.imagekit.io/raygun/redletterclay/Petal%20Tall.png"
            alt=""
            style={{ width: 40, paddingBottom: '0.5rem', filter: 'brightness(0) invert(1)' }}
            className="animate__animated animate__fadeInDown"
          />
          <img
            src="https://ik.imagekit.io/raygun/redletterclay/Petal%20Right.png"
            alt=""
            style={{ width: 40, filter: 'brightness(0) invert(1)' }}
            className="animate__animated animate__fadeInRight"
          />
        </div>

        <div style={{ padding: '0 1.5rem' }}>
          <h1 className="ital" style={{ textAlign: 'center', color: 'white', textShadow: '0 1px 4px rgba(0,0,0,0.85)' }}>
            Welcome to
          </h1>
          <h1 className="rlc" style={{ textAlign: 'center', color: 'white', textShadow: '0 1px 4px rgba(0,0,0,0.85)' }}>
            Red Letter Clay
          </h1>
          <h4 style={{ marginTop: '0.2rem', textAlign: 'center', fontSize: '1.4rem', color: 'white', textShadow: '0 1px 4px rgba(0,0,0,0.85)', display: 'inline-block', background: 'rgba(0,0,0,0.2)', borderRadius: '9999px', padding: '0.25rem 1.25rem' }}>
            Made in Chicago by{' '}
            <Link href="/about/" style={{ color: 'white', textDecoration: 'underline' }}>
              Davey Ball
            </Link>
          </h4>
        </div>
      </div>
      )}
    </div>
  )
}
