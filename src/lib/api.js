// Server-side read of the public API. A failed request returns null so that
// one bad response can't take down the whole layout.
export async function getData(path) {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/${path}`,
      { next: { revalidate: 60 } }
    );
    const json = await res.json();
    return res.ok && json.success ? json.data : null;
  } catch {
    return null;
  }
}
