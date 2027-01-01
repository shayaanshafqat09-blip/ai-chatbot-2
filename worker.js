
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        const { message } = await request.json();

        if (!message) {
          return Response.json(
            { error: "Please enter a question." },
            { status: 400 }
          );
        }

        const response = await fetch(
         "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": env.GEMINI_API_KEY
            },
            body: JSON.stringify({
              contents: [{ parts: [{ text: message }] }]
            })
          }
        );

        const data = await response.json();

        if (!response.ok) {
          return Response.json({
            error: "Gemini request failed.",
            details: data.error?.message || "Unknown Gemini error"
          }, { status: 502 });
        }

        return Response.json({
          reply:
            data.candidates?.[0]?.content?.parts?.[0]?.text ||
            "No response received."
        });
      } catch (error) {
        return Response.json({
          error: "Something went wrong.",
          details: error.message
        }, { status: 500 });
      }
    }

    return env.ASSETS.fetch(request);
  }
};
