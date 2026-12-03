// On-screen HUD: series tag, safety line, and the end teaser card (held to the last frame).
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } from "remotion";

export const Hud = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;

  const showSafety = time >= 32.3 && time < 36.6;
  const safetyOpacity = interpolate(frame, [969, 980, 1085, 1100], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cardIn = interpolate(frame, [1100, 1116], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const showCard = frame >= 1100;
  const beatPhase = ((frame - 1104) % 36 + 36) % 36;
  const heartPulse = 1 + 0.1 * Math.exp(-Math.pow(beatPhase / 3, 2)) + 0.07 * Math.exp(-Math.pow((beatPhase - 8) / 3, 2));
  const info = time >= 5 && time < 10.2 ? "O₂ LEVELS FALL  ·  CO₂ BUILDS" :
    time >= 10.2 && time < 16.2 ? "BRAINSTEM  ·  BREATHE NOW" :
    time >= 16.2 && time < 21.2 ? "RISING CO₂: MAIN EARLY TRIGGER" :
    time >= 21.2 && time < 28.2 ? "DIAPHRAGM MAY CONTRACT" : null;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* series tag */}
      <div
        style={{
          position: "absolute",
          top: 92,
          left: 56,
          fontFamily: '"Space Grotesk Variable", Arial, sans-serif',
          fontSize: 30,
          fontWeight: 700,
          letterSpacing: "0.22em",
          color: "rgba(255,255,255,0.85)",
          textShadow: "0 2px 0 rgba(0,0,0,0.55)",
        }}
      >
        BODY SYSTEMS · 002
      </div>

      {/* The whole original hook is legible immediately, before the spoken reveal. */}
      {frame < 90 && (
        <div style={{
          position: "absolute", top: 220, left: 54, right: 54,
          opacity: interpolate(frame, [76, 89], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          textAlign: "center", fontFamily: '"Inter Variable", Arial, sans-serif', fontWeight: 950,
          lineHeight: 1.05, letterSpacing: "-0.035em", color: "white",
          textShadow: "0 4px 0 #241726, 0 8px 28px rgba(36,23,38,0.35)",
        }}>
          <div style={{ display: "inline-block", padding: "24px 28px 28px", borderRadius: 26, background: "rgba(36,23,38,0.9)" }}>
            <div style={{ fontSize: 68 }}>HOLD YOUR BREATH...</div>
            <div style={{ fontSize: 67, color: "#ffe3a8", marginTop: 10 }}>AND <span style={{ color: "#ffbd4a" }}>THIS</span> HAPPENS<br />INSIDE YOU</div>
          </div>
        </div>
      )}

      {/* Short science labels complement rather than replace the moving cutaway. */}
      {info && frame < 1100 && (
        <div style={{ position: "absolute", top: 166, left: 60, right: 60, display: "flex", justifyContent: "center" }}>
          <div style={{ fontFamily: '"Space Grotesk Variable", Arial, sans-serif', fontSize: 31, fontWeight: 800,
            textAlign: "center", letterSpacing: "0.045em", color: "#ffe3a8", border: "2px solid rgba(255,227,168,.45)",
            borderRadius: 16, padding: "12px 18px", background: "rgba(36,23,38,.86)" }}>{info}</div>
        </div>
      )}

      {/* safety line */}
      {showSafety && (
        <div
          style={{
            position: "absolute",
            left: 70,
            right: 70,
            bottom: 520,
            opacity: safetyOpacity,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              fontFamily: '"Inter Variable", Arial, sans-serif',
              fontSize: 44,
              fontWeight: 800,
              color: "#ffd166",
              textAlign: "center",
              padding: "18px 30px",
              borderRadius: 20,
              background: "rgba(20,8,10,0.72)",
              border: "2px solid rgba(255,209,102,0.5)",
              textShadow: "0 2px 0 rgba(0,0,0,0.6)",
            }}
          >
            Never practice breath-holding in water.
          </div>
        </div>
      )}

      {/* end teaser card — held to the final frame */}
      {showCard && (
        <AbsoluteFill
          style={{
            opacity: cardIn,
            background: "radial-gradient(ellipse at 50% 42%, #5a1e28 0%, #2a0e14 62%, #12040a 100%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 80px",
          }}
        >
          <div
            style={{
              fontFamily: '"Space Grotesk Variable", Arial, sans-serif',
              fontSize: 34,
              fontWeight: 700,
              letterSpacing: "0.3em",
              color: "#ffb3ba",
              marginBottom: 28,
            }}
          >
            NEXT
          </div>
          <div style={{ transform: `scale(${heartPulse})`, lineHeight: 1, marginBottom: 30,
            filter: "drop-shadow(0 10px 30px rgba(230,57,70,0.45))" }}>
            <svg width="150" height="150" viewBox="0 0 160 150" aria-label="Heart">
              <path d="M80 138 C68 127 16 92 16 53 C16 17 61 8 80 39 C99 8 144 17 144 53 C144 92 92 127 80 138 Z"
                fill="#f05a69" stroke="#241726" strokeWidth="7" strokeLinejoin="round" />
              <path d="M35 54 C35 37 46 29 58 29" fill="none" stroke="#ffb7bb" strokeWidth="7" strokeLinecap="round" />
            </svg>
          </div>
          <div
            style={{
              fontFamily: '"Inter Variable", Arial, sans-serif',
              fontSize: 76,
              fontWeight: 900,
              lineHeight: 1.05,
              letterSpacing: "-0.02em",
              color: "white",
              textAlign: "center",
              textShadow: "0 4px 0 rgba(0,0,0,0.5)",
            }}
          >
            WHY FEAR MAKES YOUR HEART RACE.
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
