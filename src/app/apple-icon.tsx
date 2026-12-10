import { ImageResponse } from "next/og";
import { LOGO_RATIO, logoDataUrl } from "@/lib/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Ikona za početni zaslon iPhonea: grb na tamnozelenoj kvadratnoj podlozi. */
export default async function AppleIcon() {
  const logo = await logoDataUrl();
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0a2219",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse podržava samo <img> */}
      <img src={logo} width={Math.round(150 * LOGO_RATIO)} height={150} alt="" />
    </div>,
    size,
  );
}
