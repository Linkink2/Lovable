export type LocalMediaAsset = {
  id: string;
  name: string;
  type: string;
  createdAt: string;
};

export type LocalMediaRecord = LocalMediaAsset & { blob: Blob };

type LocalMediaLibrary = {
  list: () => Promise<LocalMediaAsset[]>;
  get: (id: string) => Promise<LocalMediaRecord | null>;
};

declare global {
  interface Window {
    MakerRowMedia?: LocalMediaLibrary;
  }
}

export function getLocalMediaLibrary(): LocalMediaLibrary {
  if (!window.MakerRowMedia) {
    throw new Error(
      "The local media library is unavailable. Reload the page and try again.",
    );
  }
  return window.MakerRowMedia;
}
