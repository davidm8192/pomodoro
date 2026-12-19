/** The parts of the Document Picture-in-Picture API used here. TypeScript doesn't ship them yet. */
interface DocumentPictureInPicture {
  requestWindow(options: { width: number; height: number }): Promise<Window>;
}

const documentPip = () =>
  (window as { documentPictureInPicture?: DocumentPictureInPicture }).documentPictureInPicture;

export type MiniWindowSupport =
  /** A real floating window that can hold anything. */
  | "document"
  /** Only a video can float, so the clock is drawn as one. */
  | "video"
  | "none";

export function miniWindowSupport(): MiniWindowSupport {
  if (documentPip()) return "document";
  return document.pictureInPictureEnabled ? "video" : "none";
}

/** Copies this page's styles across, and waits so the window never appears unstyled. */
async function copyStyles(target: Document) {
  const root = target.documentElement;
  root.lang = document.documentElement.lang;
  root.className = document.documentElement.className;
  root.style.cssText = document.documentElement.style.cssText;
  const loading = [...document.querySelectorAll<HTMLElement>('link[rel="stylesheet"], style')].map((node) => {
    const copy = target.importNode(node, true);
    const loaded = new Promise<void>((resolve) => {
      if (node.tagName !== "LINK") return resolve();
      copy.onload = copy.onerror = () => resolve();
    });
    target.head.append(copy);
    return loaded;
  });
  await Promise.race([Promise.all(loading), new Promise((resolve) => setTimeout(resolve, 1500))]);
}

/** Opens a floating window ready to be rendered into. Must be called from a click. */
export async function openFloatingWindow(size: { width: number; height: number }, title: string): Promise<Window> {
  const opened = await documentPip()!.requestWindow(size);
  opened.document.title = title;
  await copyStyles(opened.document);
  return opened;
}
