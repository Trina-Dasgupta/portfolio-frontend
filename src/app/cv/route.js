// Serves the CV uploaded in the admin panel from the site's own address, so the
// link never changes and the browser's download button works.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/cv`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`CV request failed: ${res.status}`);
    return new Response(await res.arrayBuffer(), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": res.headers.get("content-disposition") ?? "inline",
        "Cache-Control": "no-cache",
      },
    });
  } catch (error) {
    console.error(error);
    return new Response("The CV isn't available right now. Please try again soon.", {
      status: 503,
    });
  }
}
