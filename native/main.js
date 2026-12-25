function asHtml(text) {
    return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
        .replace(/\r\n?|\n/g, "<br>");
}

function makeNote(config, input) {
    if (!input.source.trim() || typeof input.target !== "string") throw Error("Invalid note");
    const front = config.front?.trim() || "Front";
    const back = config.back?.trim() || "Back";
    if (front.toLowerCase() === back.toLowerCase()) throw Error("Note fields must differ");
    return {
        deckName: config.deck?.trim() || "Default",
        modelName: config.model?.trim() || "Basic",
        fields: { [front]: asHtml(input.source), [back]: asHtml(input.target) },
        options: { allowDuplicate: false }
    };
}

export async function collection(ctx, input) {
    const note = makeNote(ctx.config, input);
    const { result, error } = await ctx.http.json({
        method: "POST", url: "http://127.0.0.1:8765",
        json: { action: "addNote", version: 6, params: { note } }
    });
    if (result === null && error === "cannot create note because it is a duplicate") {
        return { saved: false, duplicate: true };
    }
    if (error !== null || !Number.isSafeInteger(result) || result <= 0) throw Error("Note not confirmed");
    return { saved: true };
}
