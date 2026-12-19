const YOUTUBE_ID_PATTERN = /^[a-zA-Z0-9_-]{11}$/;
export const SAMPLE_YOUTUBE_VIDEO_ID = "M7lc1UVf-VE";

function getSourceUrl(value: string) {
  const iframeMatch = value.match(/^\s*<iframe\b[\s\S]*?\bsrc\s*=\s*(["'])(.*?)\1[\s\S]*?><\/iframe>\s*$/i);
  return iframeMatch ? iframeMatch[2].replace(/&amp;/g, "&") : value;
}

export function getYouTubeVideoId(videoUrl: string) {
  try {
    const url = new URL(getSourceUrl(videoUrl));
    const hostname = url.hostname.toLowerCase();
    const isYouTubeHost = [
      "youtube.com",
      "www.youtube.com",
      "m.youtube.com",
      "youtube-nocookie.com",
      "www.youtube-nocookie.com",
      "youtu.be",
      "www.youtu.be",
    ].includes(hostname);
    if (!isYouTubeHost) return null;

    const pathParts = url.pathname.split("/").filter(Boolean);
    const videoId = hostname.endsWith("youtu.be")
      ? pathParts[0]
      : url.pathname === "/watch"
        ? url.searchParams.get("v")
        : ["embed", "shorts", "live"].includes(pathParts[0] || "")
          ? pathParts[1]
          : null;

    return videoId && YOUTUBE_ID_PATTERN.test(videoId) ? videoId : null;
  } catch {
    return null;
  }
}
