// Video Embed block renderer.
// Contract: input { title?, videos: [{ id?, provider?, url?, videoId? }] }.

import { createElement, setText } from "../utils/dom.js";
import { safeUrl } from "../utils/urls.js";
import { blockShell, blockShellEmpty } from "./block-utils.js";

function constructEmbedUrl({ provider, videoId, url }) {
  if (videoId && /^[A-Za-z0-9_-]{6,12}$/.test(videoId)) {
    if (provider === "youtube") return `https://www.youtube.com/embed/${videoId}`;
    if (provider === "vimeo") return `https://player.vimeo.com/video/${videoId}`;
  }
  if (url && safeUrl(url)) {
    const u = new URL(url, "https://portfolio.invalid/");
    if (/youtube\.com\/watch/.test(u.hostname)) {
      const searchParams = new URLSearchParams(u.search);
      const id = searchParams.get("v");
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
    if (/vimeo\.com/.test(u.hostname)) {
      const id = u.pathname.replace(/^\//, "").replace(/\/.*$/, "");
      if (id) return `https://player.vimeo.com/video/${id}`;
    }
    return url;
  }
  return null;
}

export function renderVideoEmbed(input) {
  if (!input || !Array.isArray(input.videos) || input.videos.length === 0) {
    return blockShellEmpty("video-embed", input && input.title, "No video embed content available.");
  }
  const container = blockShell("video-embed", input.title);
  const videosDiv = createElement("div", "block-video-embed__videos");
  for (const video of input.videos) {
    if (!video || typeof video !== "object") continue;
    const embedUrl = constructEmbedUrl(video);
    if (embedUrl) {
      const videoEl = createElement("iframe", "block-video-embed__iframe");
      videoEl.setAttribute("src", embedUrl);
      videoEl.setAttribute("title", "Video");
      videoEl.setAttribute("allowfullscreen", "");
      videosDiv.appendChild(videoEl);
    } else {
      const note = createElement("p", "block-video-embed__unsupported");
      setText(note, `Unsupported video provider or invalid URL: ${typeof video.url === "string" ? video.url : "no URL"}`);
      videosDiv.appendChild(note);
    }
  }
  if (videosDiv.children.length === 0) {
    const note = createElement("p", "block__empty");
    setText(note, "No video content available.");
    container.appendChild(note);
  } else {
    container.appendChild(videosDiv);
  }
  return container;
}
