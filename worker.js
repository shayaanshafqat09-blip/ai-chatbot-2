export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        const { message } = await request.json();

        if (!message || typeof message !== "string") {
          return Response.json({ error: "Please enter a message." }, { status: 400 });
        }

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${env.GEMINI_API_KEY}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: message }] }]
            })
          }
        );

        const data = await response.json();

        if (!response.ok) {
          return Response.json({ error: "Gemini request failed." }, { status: 502 });
        }

        const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;

        return Response.json({ reply: reply || "I couldn't generate a response." });
      } catch {
        return Response.json({ error: "Something went wrong." }, { status: 500 });
      }
    }

    return env.ASSETS.fetch(request);
  }
};
