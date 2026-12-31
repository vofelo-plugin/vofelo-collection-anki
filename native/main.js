function asHtml(text) {
    return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
        .replace(/\r\n?|\n/g, "<br>");
}

function meaning(input) {
    const sections = [asHtml(input.target)];
    if (typeof input.phonetic === "string" && input.phonetic.trim())
        sections.push(asHtml(input.phonetic.trim()));
    if (Array.isArray(input.examples)) {
        const lines = input.examples.filter(s => typeof s === "string" && s.trim()).slice(0, 3);
        if (lines.length) sections.push(lines.map((s, i) => (i + 1) + ". " + asHtml(s.trim())).join("<br>"));
    }
    return sections.join("<br><br>");
}

function makeNote(config, input) {
    if (!input.source.trim() || typeof input.target !== "string") throw Error("Invalid note");
    const front = config.front?.trim() || "Front";
    const back = config.back?.trim() || "Back";
    if (front.toLowerCase() === back.toLowerCase()) throw Error("Note fields must differ");
    return {
        deckName: config.deck?.trim() || "Default",
        modelName: config.model?.trim() || "Basic",
        fields: { [front]: asHtml(input.source), [back]: meaning(input) },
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
