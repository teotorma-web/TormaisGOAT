import { ImageResponse } from "next/og";
import { LOGO_RATIO, logoDataUrl } from "@/lib/og";
import { site } from "@/lib/site";

export const alt = `${site.name} – grb kluba na zelenoj podlozi`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Zadana slika pri dijeljenju stranice (Facebook, WhatsApp, X…). */
export default async function Image() {
  const logo = await logoDataUrl();
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 64,
        background: "radial-gradient(ellipse at top, #144430, #0a2219 70%)",
        color: "white",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse podržava samo <img> */}
      <img src={logo} width={Math.round(340 * LOGO_RATIO)} height={340} alt="" />
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 34, letterSpacing: 10, color: "#EFE508", fontWeight: 700 }}>
          {`OD ${site.foundedYear}.`}
        </div>
        <div style={{ fontSize: 104, fontWeight: 800, lineHeight: 1 }}>KK KOPRIVNICA</div>
        <div style={{ marginTop: 24, height: 8, width: 260, background: "#F18519" }} />
      </div>
    </div>,
    size,
  );
}
