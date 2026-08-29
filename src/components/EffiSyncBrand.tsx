import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSubtitle?: boolean;
}

/**
 * Ícone do Emblema EffiSync (Símbolo vetorial com fundo 100% transparente)
 * Circuito neural de IA + setas de fluxo dinâmico (Verde Esmeralda e Ciano Elétrico)
 */
export const EffiSyncIcon: React.FC<{ className?: string; size?: number }> = ({ 
  className = "w-10 h-10", 
  size = 48 
}) => {
  return (
    <svg 
      viewBox="0 0 200 200" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ width: size ? `${size}px` : undefined, height: size ? `${size}px` : undefined }}
    >
      <defs>
        {/* Gradiente Verde Esmeralda */}
        <linearGradient id="effiGreen" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="50%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#15803d" />
        </linearGradient>

        {/* Gradiente Ciano Elétrico */}
        <linearGradient id="effiCyan" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="50%" stopColor="#06b6d4" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>

        {/* Efeito Glow / Sombra */}
        <filter id="effiGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#22c55e" floodOpacity="0.35" />
          <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#06b6d4" floodOpacity="0.35" />
        </filter>
        
        <filter id="innerBevel" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="1" dy="2" stdDeviation="2" floodColor="#000000" floodOpacity="0.5" />
        </filter>
      </defs>

      <g filter="url(#effiGlow)">
        {/* ===== LADO ESQUERDO: VERDE ESMERALDA (CIRCUITO NEURAL & FLUXO) ===== */}
        <g id="left-wing" filter="url(#innerBevel)">
          {/* Seta Superior Esquerda em Arco */}
          <path
            d="M 85 25 C 50 28, 25 55, 25 90 C 25 105, 30 118, 38 128 L 22 135 L 52 148 L 56 116 L 43 122 C 37 113, 34 102, 34 90 C 34 60, 55 37, 85 34 Z"
            fill="url(#effiGreen)"
          />

          {/* Seta Inferior Esquerda em Arco */}
          <path
            d="M 28 145 L 68 152 L 58 115 C 68 135, 82 148, 88 175 L 88 165 C 80 142, 60 128, 50 108"
            fill="url(#effiGreen)"
          />

          {/* Circuitos Cerebrais Internos Esquerdos */}
          {/* Lóbulo Superior Esquerdo */}
          <path
            d="M 88 38 C 72 40, 58 52, 58 68 C 58 80, 68 90, 80 90 C 85 90, 88 88, 88 88 L 88 78 C 84 78, 70 78, 70 68 C 70 60, 78 50, 88 48 Z"
            fill="url(#effiGreen)"
          />
          {/* Conexão Central Esquerda */}
          <path
            d="M 88 95 C 65 95, 52 110, 52 128 C 52 145, 68 158, 88 160 L 88 148 C 74 146, 64 138, 64 128 C 64 118, 74 107, 88 107 Z"
            fill="url(#effiGreen)"
          />
          {/* Núcleo Espiral Esquerdo */}
          <path
            d="M 88 65 C 80 65, 75 70, 75 76 C 75 82, 80 85, 88 85 Z"
            fill="url(#effiGreen)"
          />
          <path
            d="M 88 115 C 80 115, 75 120, 75 128 C 75 135, 80 140, 88 140 Z"
            fill="url(#effiGreen)"
          />
        </g>

        {/* ===== LADO DIREITO: CIANO ELÉTRICO (CIRCUITO NEURAL & FLUXO) ===== */}
        <g id="right-wing" filter="url(#innerBevel)">
          {/* Seta Superior Direita em Arco */}
          <path
            d="M 115 175 C 150 172, 175 145, 175 110 C 175 95, 170 82, 162 72 L 178 65 L 148 52 L 144 84 L 157 78 C 163 87, 166 98, 166 110 C 166 140, 145 163, 115 166 Z"
            fill="url(#effiCyan)"
          />

          {/* Seta Inferior Direita em Arco */}
          <path
            d="M 172 55 L 132 48 L 142 85 C 132 65, 118 52, 112 25 L 112 35 C 120 58, 140 72, 150 92"
            fill="url(#effiCyan)"
          />

          {/* Circuitos Cerebrais Internos Direitos */}
          {/* Lóbulo Inferior Direito */}
          <path
            d="M 112 162 C 128 160, 142 148, 142 132 C 142 120, 132 110, 120 110 C 115 110, 112 112, 112 112 L 112 122 C 116 122, 130 122, 130 132 C 130 140, 122 150, 112 152 Z"
            fill="url(#effiCyan)"
          />
          {/* Conexão Central Direita */}
          <path
            d="M 112 105 C 135 105, 148 90, 148 72 C 148 55, 132 42, 112 40 L 112 52 C 126 54, 136 62, 136 72 C 136 82, 126 93, 112 93 Z"
            fill="url(#effiCyan)"
          />
          {/* Núcleo Espiral Direito */}
          <path
            d="M 112 135 C 120 135, 125 130, 125 124 C 125 118, 120 115, 112 115 Z"
            fill="url(#effiCyan)"
          />
          <path
            d="M 112 85 C 120 85, 125 80, 125 72 C 125 65, 120 60, 112 60 Z"
            fill="url(#effiCyan)"
          />
        </g>
      </g>
    </svg>
  );
};

/**
 * Logotipo Completo EffiSync com fundo 100% transparente
 * Inclui o Emblema vetorial, a tipografia metálica + ciano e o slogan em verde.
 */
export const EffiSyncLogo: React.FC<LogoProps> = ({ 
  className = "", 
  size = 'md',
  showSubtitle = true 
}) => {
  const sizeMap = {
    sm: { height: 36, iconSize: 34, titleClass: "text-lg", subClass: "text-[9px]" },
    md: { height: 48, iconSize: 44, titleClass: "text-2xl", subClass: "text-[11px]" },
    lg: { height: 64, iconSize: 58, titleClass: "text-3xl sm:text-4xl", subClass: "text-xs sm:text-sm" },
    xl: { height: 80, iconSize: 76, titleClass: "text-4xl sm:text-5xl", subClass: "text-sm sm:text-base" },
  };

  const currentSize = sizeMap[size];

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {/* Símbolo de Alta Resolução */}
      <div className="flex-shrink-0 relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 rounded-full blur-md opacity-70 group-hover:opacity-100 transition duration-500" />
        <div className="relative">
          <EffiSyncIcon size={currentSize.iconSize} />
        </div>
      </div>

      {/* Tipografia da Marca com Fundo Transparente */}
      <div className="flex flex-col justify-center">
        <div className="flex items-baseline tracking-tight font-extrabold leading-none">
          {/* "Effi" Metálico Escuro */}
          <span 
            className={`${currentSize.titleClass} text-transparent bg-clip-text bg-gradient-to-b from-slate-200 via-slate-300 to-slate-400 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]`}
            style={{
              fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
              letterSpacing: '-0.03em',
              fontWeight: 800
            }}
          >
            Effi
          </span>
          {/* "Sync" Ciano Elétrico Brilhante */}
          <span 
            className={`${currentSize.titleClass} text-transparent bg-clip-text bg-gradient-to-b from-cyan-300 via-cyan-400 to-sky-500 drop-shadow-[0_0_12px_rgba(6,182,212,0.45)]`}
            style={{
              fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
              letterSpacing: '-0.02em',
              fontWeight: 800
            }}
          >
            Sync
          </span>
        </div>

        {/* Subtítulo / Slogan */}
        {showSubtitle && (
          <span 
            className={`${currentSize.subClass} font-semibold text-emerald-400 tracking-wide mt-1 drop-shadow-[0_1px_3px_rgba(0,0,0,0.6)]`}
            style={{
              fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
            }}
          >
            Onde a IA encontra a Alta Performance.
          </span>
        )}
      </div>
    </div>
  );
};
