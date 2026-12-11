import { ImageResponse } from "next/og";
import { formatDateLong, formatTime } from "@/lib/data/format";
import { LOGO_RATIO, displayFonts, logoDataUrl } from "@/lib/og";

/*
 * Slika utakmice za društvene mreže (1080 × 1350, format za Instagram i
 * Facebook). Završena utakmica daje sliku rezultata, a zakazana najavu.
 */

export const MATCH_IMAGE_SELECT =
  "id, starts_at, status, is_home, our_score, opponent_score, round, is_demo, team:teams(name, is_primary), opponent:opponents(name, short_name), venue:venues(name, city), competition:competitions(name)";

export type MatchImageData = {
  starts_at: string;
  status: string;
  is_home: boolean;
  our_score: number | null;
  opponent_score: number | null;
  round: string | null;
  is_demo: boolean;
  team: { name: string; is_primary: boolean } | null;
  opponent: { name: string; short_name: string | null };
  venue: { name: string; city: string | null } | null;
  competition: { name: string } | null;
};

const W = 1080;
const H = 1350;
const C = {
  green950: "#0a2219",
  green900: "#103a2a",
  green800: "#144430",
  yellow: "#EFE508",
  orange: "#F18519",
  white: "#ffffff",
  muted: "#bfe3cf",
};

function initials(name: string) {
  const words = name
    .replace(/^(KK|KOŠ|ŽKK|HKK|OKK)\s+/i, "")
    .split(/\s+/)
    .filter(Boolean);
  // Jedna riječ (npr. kratica "DPD") – prva tri slova; inače prva slova riječi.
  const text =
    words.length === 1
      ? words[0].slice(0, 3)
      : words
          .slice(0, 2)
          .map((w) => w[0])
          .join("");
  return text.toUpperCase();
}

export async function renderMatchImage(m: MatchImageData) {
  const [logo, fonts] = await Promise.all([logoDataUrl(), displayFonts()]);
  const result = m.status === "finished" && m.our_score != null && m.opponent_score != null;
  const win = result && m.our_score! > m.opponent_score!;

  const us = {
    name: "KK Koprivnica",
    sub: m.team && !m.team.is_primary ? m.team.name : null,
    score: m.our_score,
    logo: true,
  };
  const them = {
    name: m.opponent.short_name || m.opponent.name,
    sub: null as string | null,
    score: m.opponent_score,
    logo: false,
  };
  const [home, away] = m.is_home ? [us, them] : [them, us];

  const eyebrow = result
    ? win
      ? "Pobjeda!"
      : "Konačni rezultat"
    : m.status === "postponed"
      ? "Utakmica odgođena"
      : m.status === "cancelled"
        ? "Utakmica otkazana"
        : "Najava utakmice";
  const meta = [m.competition?.name, m.round].filter(Boolean).join(" · ");
  const place = m.venue ? [m.venue.name, m.venue.city].filter(Boolean).join(", ") : null;

  const side = (t: typeof us) => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 380 }}>
      {t.logo ? (
        // eslint-disable-next-line @next/next/no-img-element -- ImageResponse podržava samo <img>
        <img src={logo} width={Math.round(230 * LOGO_RATIO)} height={230} alt="" />
      ) : (
        <div
          style={{
            width: 230,
            height: 230,
            borderRadius: 999,
            border: `6px solid ${C.muted}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 96,
            fontWeight: 800,
            color: C.white,
            background: C.green800,
          }}
        >
          {initials(t.name)}
        </div>
      )}
      <div
        style={{
          marginTop: 28,
          fontSize: 52,
          fontWeight: 800,
          lineHeight: 1,
          textAlign: "center",
          textTransform: "uppercase",
        }}
      >
        {t.name}
      </div>
      {t.sub && (
        <div style={{ marginTop: 10, fontSize: 36, fontWeight: 700, color: C.yellow }}>
          {t.sub.toUpperCase()}
        </div>
      )}
    </div>
  );

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "90px 60px 70px",
        background: `radial-gradient(ellipse at top, ${C.green800}, ${C.green950} 75%)`,
        color: C.white,
        fontFamily: "Barlow",
        position: "relative",
      }}
    >
      {/* Linije terena */}
      <div
        style={{
          position: "absolute",
          left: 140,
          right: 140,
          bottom: -380,
          height: 760,
          borderRadius: 999,
          border: "4px solid rgba(255,255,255,0.08)",
        }}
      />
      <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: 12, color: C.yellow }}>
        {eyebrow.toUpperCase()}
      </div>
      {meta && (
        <div style={{ marginTop: 14, fontSize: 34, fontWeight: 700, color: C.muted }}>
          {meta.toUpperCase()}
        </div>
      )}

      <div
        style={{
          marginTop: 110,
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        {side(home)}
        {side(away)}
      </div>

      {result ? (
        <div style={{ marginTop: 70, display: "flex", alignItems: "center", gap: 40 }}>
          <div
            style={{
              fontSize: 200,
              fontWeight: 800,
              lineHeight: 1,
              color: home === us && win ? C.orange : C.white,
            }}
          >
            {String(home.score)}
          </div>
          <div style={{ fontSize: 140, fontWeight: 800, color: C.muted, lineHeight: 1 }}>:</div>
          <div
            style={{
              fontSize: 200,
              fontWeight: 800,
              lineHeight: 1,
              color: away === us && win ? C.orange : C.white,
            }}
          >
            {String(away.score)}
          </div>
        </div>
      ) : (
        <div
          style={{
            marginTop: 80,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div style={{ fontSize: 64, fontWeight: 800 }}>
            {formatDateLong(m.starts_at).toUpperCase()}
          </div>
          {m.status === "scheduled" && (
            <div style={{ marginTop: 8, fontSize: 120, fontWeight: 800, color: C.orange }}>
              {formatTime(m.starts_at)}
            </div>
          )}
        </div>
      )}

      <div
        style={{
          marginTop: "auto",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
        }}
      >
        {result && (
          <div style={{ fontSize: 34, fontWeight: 700, color: C.muted }}>
            {formatDateLong(m.starts_at).toUpperCase()}
          </div>
        )}
        {place && (
          <div style={{ fontSize: 34, fontWeight: 700, color: C.muted }}>{place.toUpperCase()}</div>
        )}
        <div style={{ marginTop: 18, height: 8, width: 200, background: C.orange }} />
      </div>

      {m.is_demo && (
        <div
          style={{
            position: "absolute",
            top: 30,
            right: 30,
            padding: "8px 22px",
            borderRadius: 999,
            background: C.yellow,
            color: C.green950,
            fontSize: 32,
            fontWeight: 800,
          }}
        >
          DEMO
        </div>
      )}
    </div>,
    { width: W, height: H, fonts },
  );
}
