import { useMemo } from 'react'

function Sticker({
  src,
  alt = 'sticker',
  size = 96,
  rotation = 0,
  x = 0,
  y = 0,
  zIndex = 1,
}) {
  const style = useMemo(() => ({
    position: 'absolute',
    left: x,
    top: y,
    width: size,
    height: size,
    imageRendering: 'pixelated',
    transform: `rotate(${rotation}deg)`,
    zIndex,
    pointerEvents: 'none',
  }), [x, y, size, rotation, zIndex])

  return (
    <img src={src} alt={alt} style={style} />
  )
}

export default Sticker
