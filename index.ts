// Supabase Edge Function. Keep OPENAI_API_KEY in Supabase secrets only.
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors() });
  try {
    const { topic, difficulty = "Medium", count = 5, language = "en" } = await req.json();
    const n = Math.min(20, Math.max(3, Number(count) || 5));
    const lang = language === "hi" ? "Hindi" : language === "hing" ? "Hinglish" : "English";
    const key = Deno.env.get("OPENAI_API_KEY");
    if (!key) return new Response(JSON.stringify({ error: "Server AI key is not configured" }), { status: 500, headers: { ...cors(), "Content-Type": "application/json" } });
    const prompt = `Create ${n} original multiple-choice quiz questions about ${topic}, difficulty ${difficulty}, in ${lang}. Return JSON only: {"questions":[{"question":"...","options":["A","B","C","D"],"answer":0,"explanation":"..."}]}. answer is zero-based. Ensure one correct answer and age-appropriate educational content.`;
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST", headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: Deno.env.get("OPENAI_MODEL") || "gpt-4o-mini", temperature: 0.7, response_format: { type: "json_object" }, messages: [{ role: "system", content: "You create accurate educational quizzes. Output valid JSON only." }, { role: "user", content: prompt }] })
    });
    if (!response.ok) return new Response(JSON.stringify({ error: "AI provider request failed" }), { status: 502, headers: { ...cors(), "Content-Type": "application/json" } });
    const payload = await response.json();
    const parsed = JSON.parse(payload.choices?.[0]?.message?.content || "{}");
    const questions = (parsed.questions || []).slice(0, n).filter((q:any) => q.question && Array.isArray(q.options) && q.options.length === 4 && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4);
    return new Response(JSON.stringify({ questions }), { headers: { ...cors(), "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: "Invalid request" }), { status: 400, headers: { ...cors(), "Content-Type": "application/json" } });
  }
});
function cors(){ return { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" }; }
