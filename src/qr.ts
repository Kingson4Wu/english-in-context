import { clearImageDownload, setImageDownload } from "./share-image.js";
import QRCode from "qrcode";

let logo: Promise<HTMLImageElement> | undefined;
function loadLogo() {
  const image = new Image();
  return new Promise<HTMLImageElement>((resolve, reject) => {
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = new URL("./icon-192.png", import.meta.url).href;
  });
}

export async function renderQr(value: string, image: HTMLImageElement, download: HTMLAnchorElement, isCurrent: () => boolean) {
  image.hidden = true;
  clearImageDownload(download);
  image.removeAttribute("src");
  const canvas = await QRCode.toCanvas(value, {
    scale: 8, margin: 4, errorCorrectionLevel: "H",
    color: { dark: "#183329", light: "#ffffff" },
  });
  logo ??= loadLogo().catch(error => { logo = undefined; throw error; });
  const mark = await logo.catch(() => null);
  if (!isCurrent()) return;

  // Keep the logo plate inside a small fraction of the QR symbol.
  const size = Math.round((canvas.width - 64) * 0.14);
  const padding = 5;
  const start = Math.round((canvas.width - size) / 2);
  const context = canvas.getContext("2d");
  if (mark) {
    context.fillStyle = "#fff";
    context.fillRect(start - padding, start - padding, size + padding * 2, size + padding * 2);
    context.drawImage(mark, start, start, size, size);
  }
  await setImageDownload(canvas, download, isCurrent);
  if (!isCurrent()) return;
  image.src = download.href;
  image.hidden = false;
}
