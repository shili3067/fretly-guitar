import React from 'react';

// Each profile uses the same mat and scale. The second path traces the band or movement.
const profiles = {
  abWheel: [
    55,
    24,
    'M50 28 L33 32 L24 44 H12 M51 29 L62 34 L72 41',
    'M77 41 a4 4 0 1 0 0 8 a4 4 0 1 0 0 -8 Z M72 41 L77 45',
  ],

  openChest: [23, 33, 'M29 37 H52 L63 27 L74 45 M39 37 L14 33 M39 36 L50 17 L72 14'],
  proneChest: [27, 30, 'M33 34 L52 43 H79 M33 35 L11 44 M37 37 L49 29 L55 45'],
  triceps: [
    40,
    16,
    'M40 22 V36 L54 39 L68 46 M40 35 L48 46 H64 M41 25 L55 8 L47 6 L43 22 M39 26 L35 15 L54 8',
  ],
  childSide: [27, 35, 'M33 34 Q44 23 56 26 L65 41 L49 46 L58 38 M33 35 L12 43 H6 M33 34 L15 35'],
  crossArm: [44, 14, 'M44 20 V37 L56 42 L72 46 M44 37 L31 43 L21 46 M37 24 L64 27 M51 23 L57 34 L43 25'],
  thread: [24, 39, 'M30 39 L54 28 L63 43 H75 M33 37 L14 45 H7 M36 35 L44 22 L51 41'],
  forearm: [28, 17, 'M29 23 L26 41 L51 45 H77 M31 26 L50 31 L68 28 L71 34 M31 27 L43 38 L71 34'],
  quad: [18, 38, 'M24 42 H46 L70 44 H78 M46 42 L63 31 L48 25 M33 41 L40 29 L48 25'],
  figureFour: [17, 39, 'M23 43 H45 L63 21 L74 40 M46 43 L57 30 L69 29 M32 41 L51 29 L61 24'],
  butterfly: [45, 15, 'M45 21 V36 M39 24 L31 35 L44 43 M51 24 L59 35 L46 43 M45 36 L23 39 L45 46 L67 39 Z'],
  calf: [37, 14, 'M39 20 L43 33 L29 31 L21 46 H34 M43 33 L54 46 H75 M40 23 L28 32'],

  cat: [21, 23, 'M25 30 Q41 15 59 29 L60 46 H73 M29 28 L26 46 H19', 'M36 21 Q46 11 55 20'],
  tap: [17, 40, 'M24 44 H43 L51 27 H65 L72 43 M31 43 L29 24 M43 44 L49 23 H62'],
  circle: [20, 23, 'M25 29 L57 28 L61 46 H72 M29 29 L25 46 H16 M55 28 L65 18 L74 25', 'M65 12 Q83 12 79 26'],
  bug: [17, 40, 'M23 44 H45 L58 28 H72 M45 44 L70 40 H81 M31 43 L14 26 M32 43 L33 21'],
  plank: [17, 25, 'M24 29 L54 35 L76 43 V47 H70 M29 30 L25 44 H13'],
  side: [22, 21, 'M26 28 L48 35 L75 44 H80 M30 28 L24 44 H13 M30 28 L36 12'],
  bird: [22, 23, 'M27 28 L54 29 L78 23 M29 28 L11 25 M35 29 L31 46 H24 M53 29 L55 46 H68'],
  curl: [19, 34, 'M24 37 Q34 43 46 44 L60 28 L74 45 M46 44 L78 46 M26 38 L32 44 L42 42'],
  bridge: [15, 39, 'M22 44 L45 30 L59 23 L72 44 H79 M23 44 H39'],
  pelvis: [16, 39, 'M23 44 H45 L57 27 L72 44 H78 M25 43 H38', 'M44 38 V27 M40 31 L44 27 L48 31'],
  row: [27, 17, 'M29 24 L25 42 L54 44 L75 38 V32 M29 26 L36 35 L43 30', 'M43 30 L74 35 L44 33'],
  face: [26, 15, 'M28 22 L26 43 L53 28 L72 42 V36 M28 25 L41 23 L32 16', 'M32 16 L72 39 L34 19'],
  squat: [35, 13, 'M37 20 L28 32 L49 32 L45 46 H54 M37 21 L45 27 L42 18', 'M42 18 L47 44'],
  step: [
    43,
    11,
    'M43 18 V29 L29 38 L23 46 H17 M43 29 L54 36 L66 44 H74 M42 20 L30 25 M45 20 L57 24',
    'M32 34 L52 32 L56 36 L29 38 Z',
  ],
  cobra: [22, 17, 'M24 24 Q28 42 48 43 L78 45 M29 31 L23 45 H15'],
  child: [27, 36, 'M34 33 Q43 23 56 24 L67 41 L46 44 L58 34 M34 35 L15 43 H8'],
  lunge: [43, 13, 'M42 20 L39 32 L23 31 L22 46 H15 M39 32 L57 44 H75 M42 24 L33 31 H23'],
  ham: [33, 20, 'M39 23 L53 34 L60 44 H74 M53 34 L32 39 L16 44 V38 M40 25 L36 33 L26 37'],
  push: [22, 30, 'M28 33 H54 L66 44 H76 M54 33 L58 45 H64 M34 33 V15 M25 15 H43'],
  chest: [45, 16, 'M45 22 V38 L35 46 M45 38 L55 46 M30 24 L20 26 M60 24 L70 26', 'M20 26 Q32 30 45 28 Q58 30 70 26'],
  pull: [45, 18, 'M45 24 V38 L39 46 M45 38 L51 46 M38 25 L26 11 M52 25 L64 11', 'M18 11 H72'],
  hinge: [26, 20, 'M31 24 L48 31 L43 46 H50 M48 31 L56 46 H63 M33 25 L36 42', 'M28 42 H46'],
  press: [45, 16, 'M45 22 V37 L38 46 M45 37 L52 46 M38 24 L29 19 L29 10 M52 24 L61 19 L61 10', 'M22 10 H68'],
  raise: [45, 15, 'M45 21 V37 L38 46 M45 37 L52 46 M39 23 L21 24 M51 23 L69 24'],
  legRaise: [45, 15, 'M45 21 V32 L63 32 L67 44 M45 24 L35 12 M45 24 L55 12', 'M28 12 H62'],
};
export function MatPose({ ex }) {
  const [x, y, body, accent] = profiles[ex?.pose] || profiles.plank;
  return (
    <svg
      className="mat-pose"
      viewBox="0 0 90 54"
      aria-label={ex.name + '动作示意'}
      role="img"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 49 H84" stroke="currentColor" opacity=".32" />
      <g stroke="currentColor" strokeWidth="2.6">
        <circle cx={x} cy={y} r="5" />
        <path d={body} />
      </g>
      {accent && (
        <path
          d={accent}
          stroke="currentColor"
          strokeWidth="1.6"
          strokeDasharray={ex.band ? undefined : '2 3'}
        />
      )}
    </svg>
  );
}
