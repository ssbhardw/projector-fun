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
          <path d="M16 32 L5 21 Q8 32 5 43 Z" fill="#ffb703" stroke="#24160f" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M25 23 Q33 13 43 17 L39 23 Z" fill="#ffb703" stroke="#24160f" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M15 32 C18 20 36 17 47 24 Q56 32 47 40 C36 47 18 44 15 32 Z" fill="#3ec6ff" stroke="#24160f" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M27 27q3 3 0 6 M33 26q3 3 0 6 M27 34q3 3 0 6 M33 33q3 3 0 6" fill="none" stroke="#1d8fc4" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M40 23 Q37 32 40 41" fill="none" stroke="#1d8fc4" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="45" cy="29" r="4.2" fill="#fff" stroke="#24160f" strokeWidth="1.8" />
          <circle cx="45.6" cy="29" r="2.2" fill="#24160f" />
          <circle cx="44.6" cy="28" r="0.9" fill="#fff" />
          <path d="M51 35 Q48 38 45 36" fill="none" stroke="#24160f" strokeWidth="1.6" strokeLinecap="round" />
        </>
      )}
      {name === 'turtle' && (
        <>
          <ellipse cx="17" cy="24" rx="7" ry="3.5" transform="rotate(-35 17 24)" fill="#b7f3d8" stroke="#24160f" strokeWidth="2.2" />
          <ellipse cx="17" cy="45" rx="7" ry="3.5" transform="rotate(35 17 45)" fill="#b7f3d8" stroke="#24160f" strokeWidth="2.2" />
          <ellipse cx="41" cy="23" rx="7" ry="3.5" transform="rotate(35 41 23)" fill="#b7f3d8" stroke="#24160f" strokeWidth="2.2" />
          <ellipse cx="41" cy="46" rx="7" ry="3.5" transform="rotate(-35 41 46)" fill="#b7f3d8" stroke="#24160f" strokeWidth="2.2" />
          <circle cx="53" cy="34" r="7" fill="#b7f3d8" stroke="#24160f" strokeWidth="2.5" />
          <circle cx="55" cy="32" r="2.4" fill="#fff" stroke="#24160f" strokeWidth="1.4" />
          <circle cx="55.4" cy="32" r="1.2" fill="#24160f" />
          <ellipse cx="29" cy="35" rx="17" ry="13" fill="#3ddc97" stroke="#24160f" strokeWidth="2.5" />
          <ellipse cx="29" cy="35" rx="13" ry="9.5" fill="none" stroke="#1f9d6a" strokeWidth="1.6" />
          <path d="M25 30h8l3 5-3 5h-8l-3-5z M33 30l5-4 M33 40l5 4 M25 30l-5-4 M25 40l-5 4" fill="#7ff0bf" stroke="#1f9d6a" strokeWidth="1.5" strokeLinejoin="round" />
        </>
      )}
      {name === 'shark' && (
        <>
          <path d="M16 34 L5 20 Q8 32 7 34 Q8 38 6 47 L16 39 Z" fill="#6f8499" stroke="#24160f" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M26 25 Q31 12 40 11 Q35 19 37 25 Z" fill="#6f8499" stroke="#24160f" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M15 35 C18 23 38 21 49 27 Q60 34 49 40 C38 46 18 45 15 35 Z" fill="#8aa0b8" stroke="#24160f" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M22 39 Q36 44 49 38 Q40 44 26 42 Z" fill="#e8eef5" />
          <path d="M32 39 Q28 49 21 50 Q25 43 26 39 Z" fill="#6f8499" stroke="#24160f" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M42 27q-1 4 0 8 M45 27q-1 4 0 8" fill="none" stroke="#4d5d6e" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="50" cy="31" r="3.4" fill="#fff" stroke="#24160f" strokeWidth="1.6" />
          <circle cx="50.4" cy="31" r="1.8" fill="#24160f" />
          <circle cx="49.6" cy="30.2" r="0.8" fill="#fff" />
          <path d="M56 36 Q51 40 46 38" fill="none" stroke="#24160f" strokeWidth="1.6" strokeLinecap="round" />
        </>
      )}
      {name === 'rocket' && (
        <>
          <path d="M27 47 Q25 56 32 61 Q39 56 37 47 Z" fill="#ff9f1c" stroke="#24160f" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M29.5 47 Q29 52 32 55 Q35 52 34.5 47 Z" fill="#ffe566" />
          <path d="M25 33 Q15 39 15 49 L25 45 Z M39 33 Q49 39 49 49 L39 45 Z" fill="#4cc9f0" stroke="#24160f" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M25 24 C25 9 39 9 39 24 L39 45 Q39 48 36 48 L28 48 Q25 48 25 45 Z" fill="#ff5d73" stroke="#24160f" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M25.5 21 C27 10 37 10 38.5 21 Q32 23.5 25.5 21 Z" fill="#ffd166" stroke="#24160f" strokeWidth="1.8" />
          <circle cx="32" cy="31" r="5" fill="#dff6ff" stroke="#24160f" strokeWidth="2" />
          <path d="M29.5 32.5 L32 29" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M26 40h12" stroke="#c9184a" strokeWidth="1.6" />
        </>
      )}
      {name === 'ufo' && (
        <>
          <path d="M24 41 L18 58 M40 41 L46 58 M20 53 Q32 57 44 53" fill="none" stroke="#ffe566" strokeWidth="2" strokeLinecap="round" opacity="0.9" />
          <path d="M22 33 C22 17 42 17 42 33 Z" fill="#b8fff2" stroke="#24160f" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="28.5" cy="28" r="2.8" fill="#fff" stroke="#24160f" strokeWidth="1.3" />
          <circle cx="35.5" cy="28" r="2.8" fill="#fff" stroke="#24160f" strokeWidth="1.3" />
          <circle cx="28.8" cy="28" r="1.4" fill="#24160f" />
          <circle cx="35.8" cy="28" r="1.4" fill="#24160f" />
          <ellipse cx="32" cy="37" rx="23" ry="7.5" fill="#7c6cff" stroke="#24160f" strokeWidth="2.5" />
          <circle cx="18" cy="38" r="1.8" fill="#ffd166" />
          <circle cx="25" cy="40" r="1.8" fill="#ff8fab" />
          <circle cx="32" cy="40.8" r="1.8" fill="#7dffa8" />
          <circle cx="39" cy="40" r="1.8" fill="#ffd166" />
          <circle cx="46" cy="38" r="1.8" fill="#ff8fab" />
        </>
      )}
      {name === 'planet' && (
        <>
          <ellipse cx="32" cy="35" rx="28" ry="7" transform="rotate(-14 32 35)" fill="none" stroke="#ffe0a3" strokeWidth="4" />
          <circle cx="32" cy="32" r="16" fill="#ffb703" stroke="#24160f" strokeWidth="2.5" />
          <path d="M17 27 Q32 31 47 26 M18 37 Q26 39 32 37" fill="none" stroke="#f08c00" strokeWidth="2" strokeLinecap="round" />
          <circle cx="40" cy="22" r="2.2" fill="#f08c00" />
          <path d="M5 39 Q16 42 24 39" fill="none" stroke="#ffe0a3" strokeWidth="4" strokeLinecap="round" />
          <path d="M40 39 Q50 41 59 36" fill="none" stroke="#ffe0a3" strokeWidth="4" strokeLinecap="round" />
          <circle cx="27" cy="32" r="3.2" fill="#fff" stroke="#24160f" strokeWidth="1.4" />
          <circle cx="37" cy="32" r="3.2" fill="#fff" stroke="#24160f" strokeWidth="1.4" />
          <circle cx="27.4" cy="32" r="1.6" fill="#24160f" />
          <circle cx="37.4" cy="32" r="1.6" fill="#24160f" />
          <path d="M28 39 Q32 42.5 36 39" fill="none" stroke="#24160f" strokeWidth="1.6" strokeLinecap="round" />
        </>
      )}
      {name === 'dino' && (
        <>
          <path d="M17 38 Q7 37 3 30 Q8 44 19 45 Z" fill="#7bd389" stroke="#24160f" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M22 45v9h5v-9 M34 46v8h5v-8" fill="#6cc47c" stroke="#24160f" strokeWidth="2.2" strokeLinejoin="round" />
          <ellipse cx="29" cy="39" rx="15" ry="10" fill="#7bd389" stroke="#24160f" strokeWidth="2.5" />
          <path d="M19 31l3-5 3 5 M27 29l3-6 3 6 M35 30l3-5 3 4" fill="#ffb703" stroke="#24160f" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M39 36 Q40 22 46 18 Q54 13 59 19 Q60 23 55 25 Q49 28 46 32 Q44 38 40 41 Z" fill="#8ee89a" stroke="#24160f" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="24" cy="38" r="2" fill="#4fae63" />
          <circle cx="31" cy="36" r="1.7" fill="#4fae63" />
          <circle cx="52" cy="20" r="3" fill="#fff" stroke="#24160f" strokeWidth="1.4" />
          <circle cx="52.4" cy="20" r="1.5" fill="#24160f" />
          <circle cx="51.7" cy="19.3" r="0.7" fill="#fff" />
        </>
      )}
      {name === 'critter' && (
        <>
          <ellipse cx="24" cy="15" rx="4.5" ry="12" transform="rotate(-10 24 15)" fill="#ff8fab" stroke="#24160f" strokeWidth="2.2" />
          <ellipse cx="40" cy="15" rx="4.5" ry="12" transform="rotate(10 40 15)" fill="#ff8fab" stroke="#24160f" strokeWidth="2.2" />
          <ellipse cx="24" cy="16" rx="2" ry="8" transform="rotate(-10 24 16)" fill="#ffd6e3" />
          <ellipse cx="40" cy="16" rx="2" ry="8" transform="rotate(10 40 16)" fill="#ffd6e3" />
          <ellipse cx="22" cy="55" rx="6" ry="3.5" fill="#ff8fab" stroke="#24160f" strokeWidth="2.2" />
          <ellipse cx="42" cy="55" rx="6" ry="3.5" fill="#ff8fab" stroke="#24160f" strokeWidth="2.2" />
          <ellipse cx="32" cy="46" rx="13" ry="10" fill="#ff8fab" stroke="#24160f" strokeWidth="2.5" />
          <ellipse cx="32" cy="47" rx="7" ry="6" fill="#ffd6e3" />
          <ellipse cx="32" cy="32" rx="16" ry="13" fill="#ffa3ba" stroke="#24160f" strokeWidth="2.5" />
          <circle cx="26" cy="31" r="3.6" fill="#fff" stroke="#24160f" strokeWidth="1.5" />
          <circle cx="38" cy="31" r="3.6" fill="#fff" stroke="#24160f" strokeWidth="1.5" />
          <circle cx="26.4" cy="31" r="1.9" fill="#24160f" />
          <circle cx="38.4" cy="31" r="1.9" fill="#24160f" />
          <circle cx="25.6" cy="30" r="0.8" fill="#fff" />
          <circle cx="37.6" cy="30" r="0.8" fill="#fff" />
          <path d="M30 36h4l-2 2z" fill="#ff5d8f" stroke="#24160f" strokeWidth="1" />
          <path d="M28.5 39.5 Q32 42.5 35.5 39.5" fill="none" stroke="#24160f" strokeWidth="1.5" strokeLinecap="round" />
        </>
      )}
      {name === 'pokemon' && (
        <>
          <circle cx="32" cy="32" r="24" fill="#fff" stroke="#24160f" strokeWidth="3" />
          <path d="M8 32a24 24 0 0 1 48 0z" fill="#ee3b3b" stroke="#24160f" strokeWidth="3" />
          <path d="M8 32h16M40 32h16" stroke="#24160f" strokeWidth="4" />
          <circle cx="32" cy="32" r="7" fill="#fff" stroke="#24160f" strokeWidth="3" />
        </>
      )}
      {name === 'disney' && (
        <>
          <rect x="16" y="30" width="32" height="24" fill="#f4e6f7" stroke="#24160f" strokeWidth="2.5" />
          <rect x="8" y="24" width="9" height="30" fill="#f4e6f7" stroke="#24160f" strokeWidth="2.5" />
          <rect x="47" y="24" width="9" height="30" fill="#f4e6f7" stroke="#24160f" strokeWidth="2.5" />
          <path d="M6 24l6.5-12L19 24zM45 24l6.5-12L58 24zM26 18l6-12 6 12z" fill="#5b6fd6" stroke="#24160f" strokeWidth="2" strokeLinejoin="round" />
          <rect x="28" y="18" width="8" height="12" fill="#f4e6f7" stroke="#24160f" strokeWidth="2.5" />
          <path d="M27 54V44a5 5 0 0 1 10 0v10z" fill="#7a4a8c" stroke="#24160f" strokeWidth="2" />
          <path d="M50 8l1.5 3.5L55 13l-3.5 1.5L50 18l-1.5-3.5L45 13l3.5-1.5z" fill="#ffd166" />
        </>
      )}
      {name === 'pikachu' && (
        <>
          <path d="M18 20L10 4l14 8M42 18L54 4l-4 16" fill="#f7d23e" stroke="#24160f" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M10 4l4 6M54 4l-3 6" stroke="#24160f" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="32" cy="32" rx="20" ry="17" fill="#f7d23e" stroke="#24160f" strokeWidth="2.5" />
          <circle cx="17" cy="37" r="4.5" fill="#e8453c" />
          <circle cx="47" cy="37" r="4.5" fill="#e8453c" />
          <circle cx="25" cy="30" r="3" fill="#24160f" />
          <circle cx="39" cy="30" r="3" fill="#24160f" />
          <path d="M28 38q2 2 4 0q2 2 4 0" fill="none" stroke="#24160f" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {name === 'pokeball' && (
        <>
          <circle cx="32" cy="32" r="22" fill="#fff" stroke="#24160f" strokeWidth="3" />
          <path d="M10 32a22 22 0 0 1 44 0z" fill="#ee3b3b" stroke="#24160f" strokeWidth="3" />
          <path d="M10 32h14M40 32h14" stroke="#24160f" strokeWidth="4" />
          <circle cx="32" cy="32" r="6.5" fill="#fff" stroke="#24160f" strokeWidth="3" />
        </>
      )}
      {name === 'charmander' && (
        <>
          <path d="M42 44q14 2 16-12" fill="none" stroke="#24160f" strokeWidth="7" strokeLinecap="round" />
          <path d="M42 44q14 2 16-12" fill="none" stroke="#f28c28" strokeWidth="4" strokeLinecap="round" />
          <path d="M58 32q-5-5 0-11q1 4 3 1q3-6 5-8q3 8-1 14q-2 4-7 4z" fill="#f26a1b" stroke="#24160f" strokeWidth="2" />
          <ellipse cx="30" cy="44" rx="13" ry="13" fill="#f28c28" stroke="#24160f" strokeWidth="2.5" />
          <circle cx="30" cy="24" r="17" fill="#f28c28" stroke="#24160f" strokeWidth="2.5" />
          <circle cx="24" cy="22" r="5" fill="#fff" stroke="#24160f" strokeWidth="1.5" />
          <circle cx="36" cy="22" r="5" fill="#fff" stroke="#24160f" strokeWidth="1.5" />
          <circle cx="24.5" cy="22" r="2.6" fill="#3b7dd8" />
          <circle cx="36.5" cy="22" r="2.6" fill="#3b7dd8" />
          <path d="M25 31q5 4 10 0" fill="none" stroke="#24160f" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {name === 'squirtle' && (
        <>
          <ellipse cx="32" cy="42" rx="18" ry="15" fill="#f6d98a" stroke="#24160f" strokeWidth="2.5" />
          <path d="M16 42h32" stroke="#b98c3a" strokeWidth="2" />
          <circle cx="32" cy="22" r="16" fill="#8fd0ea" stroke="#24160f" strokeWidth="2.5" />
          <circle cx="26" cy="21" r="5" fill="#fff" stroke="#24160f" strokeWidth="1.5" />
          <circle cx="38" cy="21" r="5" fill="#fff" stroke="#24160f" strokeWidth="1.5" />
          <circle cx="26.5" cy="21" r="2.6" fill="#7b3f1d" />
          <circle cx="38.5" cy="21" r="2.6" fill="#7b3f1d" />
          <path d="M27 29q5 4 10 0" fill="none" stroke="#24160f" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {name === 'mickey' && (
        <>
          <circle cx="15" cy="17" r="10" fill="#1c1c1c" />
          <circle cx="49" cy="17" r="10" fill="#1c1c1c" />
          <circle cx="32" cy="36" r="21" fill="#1c1c1c" />
          <ellipse cx="32" cy="40" rx="15" ry="14" fill="#fff4e0" />
          <ellipse cx="27" cy="33" rx="3.5" ry="7" fill="#fff" stroke="#24160f" strokeWidth="1.2" />
          <ellipse cx="37" cy="33" rx="3.5" ry="7" fill="#fff" stroke="#24160f" strokeWidth="1.2" />
          <ellipse cx="28" cy="35" rx="1.8" ry="3.5" fill="#24160f" />
          <ellipse cx="36" cy="35" rx="1.8" ry="3.5" fill="#24160f" />
          <ellipse cx="32" cy="43" rx="4.5" ry="3" fill="#1c1c1c" />
          <path d="M26 47q6 5 12 0" fill="none" stroke="#24160f" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
      {name === 'olaf' && (
        <>
          <circle cx="32" cy="48" r="13" fill="#fff" stroke="#24160f" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="9" fill="#fff" stroke="#24160f" strokeWidth="2.5" />
          <circle cx="32" cy="17" r="11" fill="#fff" stroke="#24160f" strokeWidth="2.5" />
          <path d="M29 7L26 2M33 6V1M36 7l4-4" stroke="#6b4226" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="28" cy="16" r="2" fill="#24160f" />
          <circle cx="36" cy="16" r="2" fill="#24160f" />
          <path d="M32 19l12 2l-12 2z" fill="#f28c28" stroke="#24160f" strokeWidth="1.2" />
          <path d="M27 23q5 5 10 0" fill="none" stroke="#24160f" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M23 31L12 26M41 31l11-5" stroke="#6b4226" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {name === 'castle' && (
        <>
          <rect x="20" y="28" width="24" height="26" fill="#f4e6f7" stroke="#24160f" strokeWidth="2.5" />
          <rect x="10" y="22" width="10" height="32" fill="#f4e6f7" stroke="#24160f" strokeWidth="2.5" />
          <rect x="44" y="22" width="10" height="32" fill="#f4e6f7" stroke="#24160f" strokeWidth="2.5" />
          <path d="M8 22l7-12 7 12zM42 22l7-12 7 12z" fill="#5b6fd6" stroke="#24160f" strokeWidth="2" strokeLinejoin="round" />
          <path d="M26 20l6-13 6 13z" fill="#5b6fd6" stroke="#24160f" strokeWidth="2" strokeLinejoin="round" />
          <path d="M27 54V45a5 5 0 0 1 10 0v9z" fill="#7a4a8c" stroke="#24160f" strokeWidth="2" />
          <path d="M15 32v6M49 32v6M32 30v6" stroke="#f2b705" strokeWidth="3" strokeLinecap="round" />
        </>
      )}
      {name === 'crown' && (
        <>
          <path d="M10 46L7 18l13 11L32 12l12 17 13-11-3 28z" fill="#ffd34d" stroke="#24160f" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="10" y="46" width="44" height="8" rx="2" fill="#f2b705" stroke="#24160f" strokeWidth="2.5" />
          <circle cx="32" cy="36" r="4" fill="#e63950" stroke="#24160f" strokeWidth="1.5" />
          <circle cx="20" cy="50" r="2.5" fill="#3b82c4" />
          <circle cx="44" cy="50" r="2.5" fill="#3b82c4" />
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
