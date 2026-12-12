// Isabella de' Medici: the isabella-web Worker.
// It serves the static site (index.html, assets/) and handles one route of its own: the reservation form at /api/enquiry.
import { handleEnquiry } from "./enquiry.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/enquiry") return handleEnquiry(request, env);
    return env.ASSETS.fetch(request);
  },
};
