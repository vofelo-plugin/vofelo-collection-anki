const modelName = "VOFELO";
const fieldNames = [
    "Word", "Definition", "Senses", "Phonetic", "Audio", "PhoneticUK", "AudioUK",
    "PhoneticUS", "AudioUS", "Examples", "ExampleTranslations", "Source"
];

const css = [
    ".card{font:18px/1.55 system-ui,sans-serif;color:#243248;background:#f4f6fa;text-align:left;margin:0;padding:18px}",
    ".sheet{max-width:34em;margin:5vh auto;padding:1.4em;background:#fff;border:1px solid #dde4ef;border-radius:18px;overflow-wrap:anywhere}",
    ".word{font-size:1.75em;font-weight:650;line-height:1.3;text-align:center}",
    ".reading{display:flex;gap:1em;flex-wrap:wrap;justify-content:center;font-size:.95em;color:#426296}",
    ".reading>span{margin-top:.55em}.reading small{font-size:.72em;font-weight:650;margin-right:.35em}",
    "#answer{border:0;border-top:1px solid #dde4ef;margin:1.2em 0}",
    ".definition{font-size:1.18em;font-weight:600}.senses,.translations,.source{color:#52657d}",
    ".senses{margin-top:.45em}.senses b{color:#426296;font-weight:600;margin-right:.5em}",
    ".examples{border-left:3px solid #96b4e5;margin-top:1.2em;padding-left:.8em}",
    ".translations{margin-top:.6em;padding-left:1em;font-size:.92em}.source{margin-top:1.4em;text-align:right;font-size:.75em}",
    ".nightMode.card,.night_mode.card{background:#171a21;color:#e6ebf2}",
    ".nightMode .sheet,.night_mode .sheet{background:#222833;border-color:#394454}",
    ".nightMode #answer,.night_mode #answer{border-color:#394454}",
    ".nightMode .reading,.nightMode b,.night_mode .reading,.night_mode b{color:#a8caff}",
    ".nightMode .senses,.nightMode .translations,.nightMode .source,.night_mode .senses,.night_mode .translations,.night_mode .source{color:#bbc6d7}"
].join("\n");

const word = '<div class="word" dir="auto">{{Word}}</div>';
const block = (field, style) => '{{#' + field + '}}<div class="' + style + '" dir="auto">{{' + field + '}}</div>{{/' + field + '}}';
const reading = region => {
    const label = region ? '<small>' + region + '</small>' : '';
    const field = 'Phonetic' + region;
    return '{{#' + field + '}}<span>' + label + '{{' + field + '}} {{Audio' + region + '}}</span>{{/' + field + '}}' +
        '{{^' + field + '}}{{#Audio' + region + '}}<span>' + label + '{{Audio' + region + '}}</span>{{/Audio' + region + '}}{{/' + field + '}}';
};
const template = {
    Name: "VOFELO",
    Front: '<div class="sheet">' + word + '</div>',
    Back: '<div class="sheet">' + word + '<div class="reading">' + ["", "UK", "US"].map(reading).join("") +
        '</div>{{#Definition}}<hr id="answer">{{/Definition}}' + block("Definition", "definition") +
        block("Senses", "senses") + block("Examples", "examples") + block("ExampleTranslations", "translations") +
        block("Source", "source") + '</div>'
};

function asHtml(text) {
    return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
        .replace(/\[(?=sound:|latex\]|\/latex\])/gi, "&#91;").replace(/\r\n?|\n/g, "<br>");
}
const clean = value => typeof value === "string" ? asHtml(value.trim()) : "";
const array = value => Array.isArray(value) ? value : [];

function wordFields(input) {
    const fields = Object.fromEntries(fieldNames.map(name => [name, ""]));
    fields.Word = asHtml(input.source);
    fields.Definition = asHtml(input.target);
    fields.Source = clean(input.provider);
    fields.Senses = array(input.senses).slice(0, 6).map(group => {
        const label = clean(group?.partOfSpeech);
        const terms = array(group?.meanings).slice(0, 6).map(clean).filter(Boolean).join(", ");
        return terms ? (label ? "<b>" + label + "</b>" : "") + terms : "";
    }).filter(Boolean).join("<br>");
    const audio = [];
    for (const item of array(input.pronunciations)) {
        const region = item?.region || "";
        if (!["", "UK", "US"].includes(region)) continue;
        const key = "Phonetic" + region;
        if (!fields[key]) fields[key] = clean(item?.symbol);
        const data = item?.audio;
        if (typeof data === "string" && data.length <= 131072 && data.length % 4 === 0 &&
            /^(?:SUQz|\/\/)[A-Za-z0-9+/]+={0,2}$/.test(data) && !audio.some(a => a.fields[0] === "Audio" + region)) {
            audio.push({ data, fields: ["Audio" + region], filename: "vofelo-" + Date.now() + "-" + (region || "word") + ".mp3" });
        }
    }
    if (!fields.Phonetic && !fields.PhoneticUK && !fields.PhoneticUS) fields.Phonetic = clean(input.phonetic);
    const sentences = array(input.sentences).length ? input.sentences : array(input.examples).map(source => ({ source }));
    const examples = [], translations = [];
    for (const line of sentences) {
        const source = clean(line?.source);
        if (!source) continue;
        const index = (examples.length + 1) + ". ";
        examples.push(index + source);
        const translation = clean(line.translation);
        if (translation) translations.push(index + translation);
        if (examples.length === 3) break;
    }
    fields.Examples = examples.join("<br>");
    fields.ExampleTranslations = translations.join("<br>");
    return { fields, audio };
}

function makeNote(config, input) {
    if (!input.source.trim() || typeof input.target !== "string") throw Error("Invalid note");
    const note = { deckName: config.deck?.trim() || "Default", options: { allowDuplicate: false } };
    const custom = config.model?.trim() || config.front?.trim() || config.back?.trim();
    const automatic = !config.template || config.template === "auto";
    if (config.template === "vofelo" || (automatic && (!custom || config.model?.trim() === modelName))) {
        return { ...note, modelName, ...wordFields(input) };
    }
    const front = config.front?.trim() || "Front";
    const back = config.back?.trim() || "Back";
    if (front.toLowerCase() === back.toLowerCase()) throw Error("Note fields must differ");
    const sections = [asHtml(input.target), clean(input.phonetic)];
    const examples = array(input.examples).map(clean).filter(Boolean).slice(0, 3);
    sections.push(examples.map((s, i) => (i + 1) + ". " + s).join("<br>"));
    return { ...note, modelName: config.model?.trim() || "Basic",
        fields: { [front]: asHtml(input.source), [back]: sections.filter(Boolean).join("<br><br>") } };
}

async function ensureModel(call) {
    const names = await call("modelNames", {});
    if (names.error !== null || !Array.isArray(names.result)) throw Error("Cannot list note types");
    if (!names.result.includes(modelName)) {
        const added = await call("createModel", { modelName, inOrderFields: fieldNames, css, isCloze: false, cardTemplates: [template] });
        if (added.error !== null || added.result?.name !== modelName) throw Error("Cannot create VOFELO note type");
    }
    const fields = await call("modelFieldNames", { modelName });
    if (fields.error !== null || !Array.isArray(fields.result) || fields.result[0] !== "Word" ||
        !fieldNames.every(name => fields.result.includes(name))) throw Error("Incompatible VOFELO note type");
}

export async function collection(ctx, input) {
    const note = makeNote(ctx.config, input);
    const call = (action, params) => ctx.http.json({
        method: "POST", url: "http://127.0.0.1:8765", json: { action, version: 6, params }
    });
    if (note.audio !== undefined) {
        await ensureModel(call);
        if (!note.audio.length) delete note.audio;
    }
    const { result, error } = await call("addNote", { note });
    if (result === null && error === "cannot create note because it is a duplicate") {
        return { saved: false, duplicate: true };
    }
    if (error !== null || !Number.isSafeInteger(result) || result <= 0) throw Error("Note not confirmed");
    return { saved: true };
}
