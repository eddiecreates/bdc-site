const paths = {
  timer:'M10 2h4 M12 6v-4 M18 8l2-2 M12 10v4l2 1 M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
  blocks:'M3 4h18v6H3z M3 14h7v6H3z M14 14h7v6h-7z',
  gear:'M9 4l.7-2h4.6l.7 2 2 1.2 2.2-.4 2.3 4-1.6 1.6v3.2l1.6 1.6-2.3 4-2.2-.4-2 1.2-.7 2H9.7L9 20l-2-1.2-2.2.4-2.3-4 1.6-1.6v-3.2L2.5 8.8l2.3-4 2.2.4z M15.6 12a3.6 3.6 0 1 1-7.2 0 3.6 3.6 0 1 1 7.2 0',
  chevron:'M6 9l6 6 6-6', right:'M9 6l6 6-6 6', up:'M6 15l6-6 6 6',
  close:'M6 6l12 12 M6 18L18 6', plus:'M5 12h14 M12 5v14', minus:'M5 12h14',
  reset:'M3 11a9 9 0 1 1 2.5 7 M3 4v7h7', list:'M9 5h12 M9 12h12 M9 19h12 M3 5h.8 M3 12h.8 M3 19h.8',
  sound:'M3 9h4l5-4v14l-5-4H3z M16 8a6 6 0 0 1 0 8 M19 5a10 10 0 0 1 0 14',
  mute:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6 M22 9l-6 6',
  save:'M5 4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17l-7-4.5L5 21z',
  expand:'M4 9V4h5 M15 4h5v5 M4 15v5h5 M15 20h5v-5',
  shrink:'M9 4v5H4 M15 4v5h5 M9 20v-5H4 M15 20v-5h5',
  music:'M9 18V5l12-2v13 M9 9l12-2 M9 18a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0 M21 16a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0',
  clock:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0 M12 6.5V12l3.5 2',
  belt:'M2 7h20v6H2z M9 7l1-2h4l1 2v6l-1 2h-4l-1-2z M8 13l-4 5 4 2 3-5 M16 13l4 5-4 2-3-5',
  edit:'M4 16l-1 5 5-1 13-13-4-4z M14 6l4 4',
  bin:'M3 6h18M9 6V3h6v3 M5 6l1 15h12l1-15 M10 10v7M14 10v7',
  check:'M4 12l5 5L20 6', copy:'M9 9h12v12H9z M15 5V3H3v12h2',
  shuffle:'M3 5h2c5 0 8 14 13 14h3m-3-3 3 3-3 3M3 19h2q2 0 4-3 M15 8q2-3 4-3h2m-3-3 3 3-3 3',
  equal:'M3 10v4m4-9v14m5-17v20m5-16v12m4-9v6',
  tune:'M4 7h6m4 0h6M4 17h10m4 0h2M10 5v4h4V5zM14 15v4h4v-4z',
  flag:'M5 22V4c6-5 8 5 15 0v10c-7 5-9-5-15 0'
}
const solid = {
  play:'M6 4.6c0-1.4 1.4-2 2.5-1.3l12 7.4q1.6 1.3 0 2.6l-12 7.4C7.4 21.4 6 20.8 6 19.4z',
  pause:'M5 4h5v16H5z M14 4h5v16h-5z',skip:'M4 4v16l12-8zM17 4h3v16h-3z',
  prev:'M20 4v16L8 12zM4 4h3v16H4z',
  spotify:'M12 .3A11.7 11.7 0 1 0 12 23.7 11.7 11.7 0 0 0 12 .3Zm5.35 16.88a.72.72 0 0 1-.98.25c-2.68-1.64-6.07-2.02-10.06-1.11a.72.72 0 1 1-.32-1.4c4.36-.99 8.13-.56 11.12 1.28.34.2.45.64.24.98Zm1.47-3.28a.91.91 0 0 1-1.26.3c-3.06-1.88-7.72-2.42-11.35-1.32a.91.91 0 1 1-.53-1.74c4.15-1.27 9.29-.65 12.84 1.52.42.26.56.82.3 1.24Zm.12-3.45C15.3 8.3 9.2 8.1 5.7 9.16a1.09 1.09 0 0 1-.63-2.1c4.03-1.22 10.75-.98 14.99 1.54a1.09 1.09 0 1 1-1.12 1.85Z'
}
export function icon(k){
  const style=solid[k]?'fill="currentColor"':'fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"'
  return '<svg class="ic i-'+k+'" viewBox="0 0 24 24" aria-hidden="true" '+style+'><path d="'+(paths[k]||solid[k])+'"/></svg>'
}
