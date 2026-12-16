import React, { useState } from 'react';
import { SONGS_DATA } from '../data/mockData';

export const Playlist: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const currentSong = SONGS_DATA[activeIndex];

  return (
    <section id="playlist" className="bg-[#1C1C1C] text-white py-20 md:py-28">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left column: Giant headline + tilted yellow album cover */}
          <div className="lg:col-span-5">
            <h2 className="font-display text-5xl sm:text-6xl uppercase leading-[0.94] text-white">
              Esto también sonaba de fondo.
            </h2>
            <p className="text-base text-[#D4D4D8] mt-4 leading-relaxed max-w-md">
              Cinco canciones que acompañaron cierres de campaña, viernes con buen ritmo y cafés mientras revisábamos portadas.
            </p>

            {/* Tilted yellow Fnac-pop album cover with vinyl disc peeking out */}
            <div className="mt-10 relative inline-block pr-12">
              {/* Vinyl disc behind sleeve */}
              <div
                className="absolute top-1/2 right-0 -translate-y-1/2 w-44 h-44 sm:w-52 sm:h-52 rounded-full bg-[#111111] border-2 border-[#3F3F46] flex items-center justify-center"
                aria-hidden="true"
              >
                <div className="w-32 h-32 rounded-full border border-white/10 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-[#FFCC00] flex items-center justify-center">
                    <div className="w-3.5 h-3.5 rounded-full bg-[#111111]" />
                  </div>
                </div>
              </div>

              {/* Tilted yellow sleeve */}
              <div className="relative z-10 w-56 sm:w-64 aspect-square bg-[#FFCC00] text-[#111111] p-5 sm:p-6 -rotate-2 border-2 border-[#111111] flex flex-col justify-between shadow-xl">
                <div className="flex items-center justify-between font-mono-tabular text-[11px] font-bold uppercase tracking-wider">
                  <span>EDICIÓN 2022–2026</span>
                  <span>LADO A</span>
                </div>

                <div>
                  <p className="font-display text-3xl sm:text-4xl uppercase leading-[0.94]">
                    BANDA SONORA DE OFICINA
                  </p>
                  <p className="font-mono-tabular text-xs font-bold uppercase mt-2">
                    Esteban Daudén
                  </p>
                </div>

                <div className="pt-3 border-t border-[#111111]/25 flex items-center justify-between text-xs font-semibold">
                  <span className="truncate pr-2">{currentSong.title}</span>
                  <span className="font-mono-tabular shrink-0">{currentSong.duration}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right column: Sleek dark tracklist */}
          <div className="lg:col-span-7">
            <div className="border-t border-[#2E2E32]">
              {SONGS_DATA.map((song, idx) => {
                const isSelected = idx === activeIndex;
                const youtubeUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(song.query)}`;
                const spotifyUrl = `https://open.spotify.com/search/${encodeURIComponent(song.query)}`;

                return (
                  <div
                    key={song.title}
                    onClick={() => setActiveIndex(idx)}
                    className={`py-5 px-3 sm:px-4 border-b border-[#2E2E32] transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      isSelected ? 'bg-[#26262A]' : 'hover:bg-[#232327]'
                    }`}
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <span
                        className={`font-mono-tabular text-sm font-bold pt-0.5 shrink-0 ${
                          isSelected ? 'text-[#FFCC00]' : 'text-[#A1A1AA]'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-2xl uppercase tracking-wide text-white leading-none">
                          {song.title}
                        </p>
                        <p className="text-sm text-[#D4D4D8] mt-1.5">
                          <span className="text-[#FFCC00] font-semibold">{song.artist}</span>
                          {' — '}
                          {song.note}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pl-8 sm:pl-0 shrink-0">
                      <span className="font-mono-tabular text-xs text-[#A1A1AA]">
                        {song.duration}
                      </span>
                      <a
                        href={spotifyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider bg-[#FFCC00] text-[#111111] hover:bg-white transition-colors whitespace-nowrap shrink-0"
                      >
                        Spotify
                      </a>
                      <a
                        href={youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider border border-white/30 text-white hover:bg-white hover:text-[#111111] transition-colors whitespace-nowrap shrink-0"
                      >
                        YouTube
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
