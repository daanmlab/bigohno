// GitHub avatar URLs at a given size. Only the GitHub avatar host passes, so the og renderer
// never fetches an address that came from somewhere else.
export function avatarAt(url, size) {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" || u.hostname !== "avatars.githubusercontent.com") return null;
    u.searchParams.set("s", String(size));
    return u.toString();
  } catch {
    return null;
  }
}
