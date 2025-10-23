// בקשה ל-URL חתום מהשרת (Vercel/Next.js)
export async function getSignedVideoUrl(path: string): Promise<{ url: string; expires: number }> {
  // אם בפיתוח מקומי – החלף ל: http://localhost:3000
  const base = process.env.EXPO_PUBLIC_SIGN_API_BASE ?? 'https://court-ai.com';
  const res = await fetch(`${base}/api/video/sign?path=${encodeURIComponent(path)}`, {
    method: 'GET',
  });
  if (!res.ok) throw new Error(`Sign failed (${res.status})`);
  return res.json();
}
