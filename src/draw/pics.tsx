export function Pic({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 64 64" className="pic" aria-hidden="true">
      {name === 'worlds' && (
        <>
          <circle cx="46" cy="16" r="8" fill="#ffd166" />
          <path d="M6 44c8-10 14-10 22 0s14 10 22 0v12H6z" fill="#7dce73" />
          <path d="M8 40c6-8 12-6 18 2" fill="none" stroke="#3ec6ff" strokeWidth="4" />
        </>
      )}
      {name === 'adventure' && (
        <>
          <path d="M8 40h16M40 40h16" stroke="#c48b63" strokeWidth="8" strokeLinecap="round" />
          <path d="M20 40c6-8 18-8 24 0" fill="none" stroke="#ffd166" strokeWidth="6" strokeLinecap="round" />
          <path d="M32 14l4 8h8l-6 5 2 8-8-5-8 5 2-8-6-5h8z" fill="#ffe566" />
        </>
      )}
      {name === 'marble' && (
        <>
          <circle cx="20" cy="36" r="12" fill="#ff5d73" />
          <circle cx="36" cy="28" r="12" fill="#4cc9f0" />
          <circle cx="48" cy="42" r="10" fill="#ffd166" />
        </>
      )}
      {name === 'ocean' && <path d="M6 28c6 8 10 8 16 0s10-8 16 0 10 8 16 0 8-6 10 0v20H6z" fill="#0490c4" />}
      {name === 'space' && (
        <>
          <circle cx="34" cy="34" r="14" fill="#b388ff" />
          <ellipse cx="34" cy="34" rx="24" ry="6" fill="none" stroke="#ffd166" strokeWidth="3" />
          <circle cx="10" cy="14" r="2" fill="#fff" />
          <circle cx="54" cy="16" r="2" fill="#fff" />
        </>
      )}
      {name === 'jungle' && (
        <>
          <rect x="28" y="34" width="8" height="18" fill="#8d5a3b" />
          <circle cx="32" cy="28" r="14" fill="#2d6a4f" />
        </>
      )}
      {name === 'fish' && (
        <>
          <ellipse cx="34" cy="34" rx="18" ry="12" fill="#3ec6ff" stroke="#24160f" strokeWidth="3" />
          <path d="M16 34l-10-8v16z" fill="#ffd166" stroke="#24160f" strokeWidth="3" />
        </>
      )}
      {name === 'turtle' && (
        <>
          <ellipse cx="32" cy="36" rx="16" ry="12" fill="#3ddc97" stroke="#24160f" strokeWidth="3" />
          <circle cx="48" cy="34" r="6" fill="#b7f3d8" stroke="#24160f" strokeWidth="3" />
        </>
      )}
      {name === 'shark' && (
        <>
          <ellipse cx="34" cy="36" rx="20" ry="9" fill="#8aa0b8" stroke="#24160f" strokeWidth="3" />
          <path d="M30 26l-2-12 12 12" fill="#5d6b7a" />
        </>
      )}
      {name === 'rocket' && (
        <>
          <rect x="26" y="16" width="12" height="28" rx="6" fill="#ff5d73" stroke="#24160f" strokeWidth="3" />
          <path d="M26 18l6-12 6 12" fill="#ffd166" />
          <path d="M26 40l-8 8h10" fill="#fff" />
        </>
      )}
      {name === 'ufo' && (
        <>
          <ellipse cx="32" cy="36" rx="18" ry="8" fill="#7c6cff" stroke="#24160f" strokeWidth="3" />
          <path d="M22 34a10 10 0 0 1 20 0" fill="#b8fff2" stroke="#24160f" strokeWidth="3" />
        </>
      )}
      {name === 'planet' && (
        <>
          <circle cx="32" cy="32" r="12" fill="#ffb703" stroke="#24160f" strokeWidth="3" />
          <ellipse cx="32" cy="32" rx="20" ry="6" fill="none" stroke="#fff" strokeWidth="3" />
        </>
      )}
      {name === 'dino' && (
        <>
          <ellipse cx="30" cy="38" rx="16" ry="10" fill="#7bd389" stroke="#24160f" strokeWidth="3" />
          <circle cx="46" cy="30" r="8" fill="#8ee89a" stroke="#24160f" strokeWidth="3" />
        </>
      )}
      {name === 'critter' && (
        <>
          <circle cx="32" cy="36" r="14" fill="#ff8fab" stroke="#24160f" strokeWidth="3" />
          <ellipse cx="22" cy="20" rx="5" ry="8" fill="#ff5d8f" />
          <ellipse cx="42" cy="20" rx="5" ry="8" fill="#ff5d8f" />
        </>
      )}
      {name === 'free' && <rect x="14" y="14" width="36" height="36" rx="6" fill="#fff" stroke="#24160f" strokeWidth="3" strokeDasharray="4 3" />}
      {name === 'send' && (
        <>
          <path d="M32 52V16" stroke="#fff8ef" strokeWidth="8" strokeLinecap="round" />
          <path d="M18 30l14-16 14 16" fill="none" stroke="#fff8ef" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {name === 'broom' && (
        <>
          <path d="M18 46l22-28" stroke="#8d5a3b" strokeWidth="6" strokeLinecap="round" />
          <path d="M34 16l12 8-16 10z" fill="#ffd166" stroke="#24160f" strokeWidth="3" />
        </>
      )}
      {name === 'eye' && (
        <>
          <ellipse cx="32" cy="32" rx="26" ry="16" fill="#fff" stroke="#24160f" strokeWidth="4" />
          <circle cx="32" cy="32" r="9" fill="#1d4e89" />
          <circle cx="28" cy="28" r="3" fill="#fff" />
        </>
      )}
      {name === 'star' && <path d="M32 4l7 18h18l-14 11 5 18-16-11-16 11 5-18L7 22h18z" fill="#ffd166" stroke="#24160f" strokeWidth="3" />}
      {name === 'heart' && <path d="M32 56S8 40 8 24a12 12 0 0 1 24-6 12 12 0 0 1 24 6c0 16-24 32-24 32z" fill="#ff5d73" stroke="#24160f" strokeWidth="3" />}
    </svg>
  )
}
