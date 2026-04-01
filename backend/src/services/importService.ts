export const importProfile = async (platform: "spotify" | "goodreads" | "letterboxd", payload: unknown) => {
  return {
    platform,
    imported: true,
    itemCount: Array.isArray(payload) ? payload.length : 1,
    summary: `Imported taste signals from ${platform}.`
  };
};

export const importSpotifyProfile = async (payload: unknown) => importProfile("spotify", payload);

export const exportTasteProfile = async (profile: unknown) => ({
  exportedAt: new Date().toISOString(),
  format: "nexus-taste-profile@1",
  profile
});
