import { useEffect, useState } from "react";
import QRCode from "qrcode";

/** Shown only on wide screens (the projector): a QR code so the room can open the same page on their phones. */
export function QrPanel() {
  const [svg, setSvg] = useState("");
  const url = typeof location !== "undefined" ? location.origin : "";
  useEffect(() => {
    QRCode.toString(url, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#1c1814", light: "#ffffff" } })
      .then(setSvg)
      .catch(() => setSvg(""));
  }, [url]);

  return (
    <aside className="side" aria-label="Open on your phone">
      <h2>Try it on <em>your</em> tray.</h2>
      <p>Scan with your phone camera, then photograph anything from today's canteen.</p>
      {svg ? (
        <div className="qr">
          <div dangerouslySetInnerHTML={{ __html: svg }} />
          <small>{url.replace(/^https?:\/\//, "")}</small>
        </div>
      ) : null}
    </aside>
  );
}
