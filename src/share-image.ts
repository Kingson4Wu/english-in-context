const images = new WeakMap<HTMLAnchorElement, { url: string; file: File }>();

export function clearImageDownload(link: HTMLAnchorElement) {
  const previous = images.get(link);
  if (previous) URL.revokeObjectURL(previous.url);
  images.delete(link);
  link.removeAttribute("href");
  link.hidden = true;
}

export async function setImageDownload(canvas: HTMLCanvasElement, link: HTMLAnchorElement, current: () => boolean) {
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(value => value ? resolve(value) : reject(new Error("PNG encoding failed")), "image/png"));
  if (!current()) return;
  clearImageDownload(link);
  const file = new File([blob], link.download, { type: "image/png" });
  const url = URL.createObjectURL(file);
  images.set(link, { url, file });
  link.href = url;
  link.hidden = false;
}

export function bindImageActions(
  link: HTMLAnchorElement,
  button: HTMLButtonElement,
  preview: () => void,
  status: (english: string, chinese: string) => void,
) {
  const refresh = () => {
    const file = images.get(link)?.file;
    try {
      button.hidden = !file || typeof navigator.share !== "function" || !navigator.canShare?.({ files: [file] });
    } catch {
      button.hidden = true;
    }
  };
  link.addEventListener("click", () => {
    preview();
    status("PNG ready. On iPhone, check Downloads in Files, or touch and hold the image below.", "PNG 已就绪。iPhone 可在「文件」的下载目录查看，或长按下方图片保存。");
  });
  button.onclick = async () => {
    const file = images.get(link)?.file;
    if (!file || button.disabled) return;
    button.disabled = true;
    try {
      await navigator.share({ files: [file], title: "SceneBento" });
    } catch (error) {
      if (error?.name !== "AbortError") {
        preview();
        status("Image sharing is unavailable. Download the PNG or touch and hold the preview.", "无法通过系统分享图片。可下载 PNG，或长按预览图保存。");
      }
    } finally {
      button.disabled = false;
      refresh();
    }
  };
  return refresh;
}
