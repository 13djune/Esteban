import React, { useState } from 'react';
import { SONGS_DATA } from '../data/mockData';

interface PlaylistProps {
  isTropicalMode: boolean;
}

export const Playlist: React.FC<PlaylistProps> = ({ isTropicalMode }) => {
  const [selectedTrack, setSelectedTrack] = useState(0);

  const song = SONGS_DATA[selectedTrack];
  const spotifyUrl = 'https://open.spotify.com/search/' + encodeURIComponent(song.query);

  return (
    <section className="section playlist-section py-20 bg-[#21221e] text-[#f5f4ed]" id="playlist">
      <div className="wrap max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Heading and Vinyl */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="eyebrow flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-yellow-400 mb-2">
                09 / En bucle desde 2022
              </div>
              <h2 className="font-['Barlow_Condensed'] text-5xl md:text-6xl font-black tracking-tight leading-none text-white">
                {isTropicalMode ? 'ESTO TAMBIÉN' : 'ESTO TAMBIÉN'}
                <br />
                <span className={isTropicalMode ? 'text-blue-400' : 'text-yellow-400'}>
                  SONABA
                </span>
                <br />
                <span>DE FONDO.</span>
              </h2>
              <p className="mt-4 text-sm text-[#b8baaf] leading-relaxed max-w-sm">
                Una banda sonora para campañas, cafés y algún que otro cierre apretado. Selecciona una canción y ábrela en Spotify.
              </p>
            </div>

            {/* Vinyl Record Graphic */}
            <div className="relative w-56 h-56 pt-2 hidden sm:block">
              <div className="w-48 h-48 rounded-full bg-gradient-to-tr from-neutral-900 via-neutral-800 to-neutral-950 border-4 border-neutral-700 shadow-2xl flex items-center justify-center animate-[spin_18s_linear_infinite] ml-6">
                {/* Vinyl grooved rings */}
                <div className="w-36 h-36 rounded-full border border-neutral-700/50 flex items-center justify-center">
                  <div className="w-24 h-24 rounded-full border border-neutral-700/70 flex items-center justify-center">
                    {/* Vinyl Center label */}
                    <div className="w-14 h-14 rounded-full bg-yellow-400 text-black font-['Barlow_Condensed'] font-black text-[10px] flex items-center justify-center text-center leading-tight shadow-md">
                      VOL. 04<br />FNAC
                    </div>
                  </div>
                </div>
              </div>

              {/* Sleeve Cover */}
              <div className="absolute top-2 left-0 w-36 h-48 bg-yellow-400 text-[#191919] p-3.5 -rotate-6 shadow-xl border-2 border-black flex flex-col justify-between">
                <div>
                  <span className="font-['Barlow_Condensed'] text-2xl font-black leading-none block">
                    LA ÚLTIMA<br />CAMPAÑA
                  </span>
                </div>
                <div className="text-[8px] font-mono font-bold leading-tight uppercase">
                  VOL. 04 · ESTEBAN DAUDÉN<br />2022 — 2026
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Player Panel */}
          <div className="lg:col-span-7">
            <div className="bg-[#292a25] rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
              
              {/* Player Top Banner */}
              <div className="p-6 border-b border-white/10 flex items-center gap-4 bg-black/20">
                <img
                  src={song.image}
                  alt={song.title}
                  className="w-16 h-16 rounded-lg object-cover border border-white/10 shadow"
                />
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-yellow-400 block mb-1">
                    CANCIÓN SELECCIONADA
                  </span>
                  <h3 className="text-xl font-bold text-white truncate m-0">
                    {song.title}
                  </h3>
                  <p className="text-xs text-[#b8baaf] truncate m-0 mt-0.5">
                    {song.artist}
                  </p>
                </div>
              </div>

              {/* Track List */}
              <div className="p-3 space-y-1">
                {SONGS_DATA.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedTrack(idx)}
                    className={`w-full p-3 rounded-xl flex items-center gap-3.5 text-left transition-colors cursor-pointer ${
                      idx === selectedTrack
                        ? 'bg-white/10 text-yellow-400 font-bold'
                        : 'text-gray-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span className="w-5 text-center text-xs font-mono opacity-60">
                      {idx === selectedTrack ? '▶' : String(idx + 1).padStart(2, '0')}
                    </span>
                    <img
                      src={item.image}
                      alt=""
                      className="w-9 h-9 rounded object-cover opacity-80"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold truncate">{item.title}</div>
                      <div className="text-[10px] opacity-60 truncate">{item.artist}</div>
                    </div>
                    <span className="text-xs opacity-40">↗</span>
                  </button>
                ))}
              </div>

              {/* Player Bottom Actions */}
              <div className="p-4 bg-black/30 border-t border-white/10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedTrack((prev) => (prev - 1 + SONGS_DATA.length) % SONGS_DATA.length)}
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-xs transition-colors cursor-pointer"
                    title="Canción anterior"
                  >
                    ⏮
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedTrack((prev) => (prev + 1) % SONGS_DATA.length)}
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-xs transition-colors cursor-pointer"
                    title="Canción siguiente"
                  >
                    ⏭
                  </button>
                </div>

                <a
                  href={spotifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-yellow-400 hover:bg-yellow-300 text-black font-bold text-xs rounded-lg flex items-center gap-1.5 transition-transform active:scale-95 shadow-md"
                >
                  <span>Escuchar en Spotify</span>
                  <span>↗</span>
                </a>
              </div>

            </div>

            <p className="text-[11px] text-[#8e8d85] mt-3">
              Selecciona una canción y haz clic en Escuchar para abrirla directamente en Spotify. Carátulas de referencia provisional.
            </p>
          </div>

        </div>
      </div>
    </section>
  );
};
