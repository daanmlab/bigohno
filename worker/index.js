// The bigohno Worker. Static assets from dist/ serve the site.
// The Worker runs first only to send www.bigohno.dev to the apex domain.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === "www.bigohno.dev") {
      url.hostname = "bigohno.dev";
      return Response.redirect(url.toString(), 301);
    }
    return env.ASSETS.fetch(request);
  },
};
