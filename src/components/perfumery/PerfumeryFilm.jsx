import { useEffect, useRef } from 'react';
import { mountFilm } from '../../study-film.js';
import { buildScenes } from '../../study-scenes.js';

export default function PerfumeryFilm({ lesson }) {
  const host = useRef(null);
  useEffect(() => {
    const film = mountFilm(host.current, { scenes: buildScenes(lesson) });
    return () => {
      film.pause();
      queueMicrotask(() => film.destroy());
    };
  }, [lesson]);
  return <div ref={host} className="ps-film-host" />;
}
