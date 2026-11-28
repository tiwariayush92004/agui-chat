export async function GET() {
  try {
    const res = await fetch("http://127.0.0.1:9000/docs", {
      cache: "no-store",
      signal: AbortSignal.timeout(2000),
    });
    return Response.json({ ok: res.status < 500 });
  } catch {
    return Response.json({ ok: false });
  }
}
