// Sample posts use desktop measurements from a single newsletter, an X post,
// and a signed-in LinkedIn feed. Substack typography varies by publication.
// https://ronaldyu.substack.com/p/an-intuitive-intro-to-flow-matching
// https://x.com/baaadas/status/2133428987523154370
// https://support.substack.com/hc/en-us/articles/360037833231-Can-I-use-custom-fonts-on-Substack
const system = '-apple-system, system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const faces = {
  Spectral: '"Spectral", Georgia, serif',
  Chirp: '"TwitterChirp", "Chirp", ' + system,
  System: system,
  Rill: '"Rill Optical", ' + system,
};
type Style = {
  face: keyof typeof faces;
  size: number;
  leading: number;
  counts: boolean;
  above: boolean;
  replies: boolean;
};
const originals = {
  Substack: {face:"Spectral", size:19, leading:1.6, counts:true, above:true, replies:false},
  X: {face:"Chirp", size:17, leading:24/17, counts:true, above:false, replies:true},
  LinkedIn: {face:"System", size:14, leading:20/14, counts:true, above:false, replies:true},
} satisfies Record<string, Style>;
type Platform = keyof typeof originals;
type Choice = "A" | "B" | "Same" | "Skip" | "Halfway";
type Round = {
  key: keyof Style;
  question: string;
  alternative: (s:Style) => Partial<Style>;
  label: (s:Style) => string;
};
const rounds: Round[] = [
  {key:"face", question:"Which typeface would you keep?", alternative:()=>({face:"Rill"}),
    label:s=>({Spectral:"Default title + Spectral", Chirp:"X font stack", System:"System font", Rill:"Rill Optical"})[s.face]},
  {key:"size", question:"Which text size is easier to read?", alternative:s=>({size:s.size===19?17:s.size+2}),
    label:s=>s.size+" px"},
  {key:"leading", question:"Which line spacing feels better?", alternative:s=>({leading:s.leading>=1.6?1.35:1.75}),
    label:s=>Number((s.size*s.leading).toFixed(1))+" px per line"},
  {key:"counts", question:"Would you keep the counts visible?", alternative:()=>({counts:false}),
    label:s=>s.counts?"Show counts":"Hide counts"},
  {key:"above", question:"Where should the actions go?", alternative:s=>({above:!s.above}),
    label:s=>s.above?"Before the text":"After the text"},
  {key:"replies", question:"How should replies appear?", alternative:s=>({replies:!s.replies}),
    label:s=>s.replies?"Preview a reply":"Collapsed"},
];

export function pair(site:Platform, answers:Choice[]) {
  // Each round changes a different property. A tie or skip leaves that property alone.
  const current:Style = {...originals[site]};
  answers.forEach((answer, i) => {
    const change = rounds[i].alternative(current);
    if (answer === "B") Object.assign(current, change);
    if (answer === "Halfway" && change.leading) current.leading = (current.leading + change.leading)/2;
  });
  const round = rounds[answers.length];
  return {
    current, round,
    left: round ? current : originals[site],
    right: round ? {...current, ...round.alternative(current)} : current,
  };
}

export function agentPrompt(site:Platform, answers:Choice[]) {
  const {current:s} = pair(site,answers);
  const face = site === "Substack"
    ? (s.face === "Rill"
      ? 'Use Rill Optical for the article title (weight 500, "opsz" 27) and body (weight 400, "opsz" 12). Keep the title size and line height. Ask for the font file if needed.'
      : "Keep the existing article title and body typefaces.")
    : (s.face === "Rill" ? "Use Rill Optical for post text. Ask for the font file if needed." : "Keep the existing post typeface.");
  const descriptions = {
    face,
    size: "Set post text to "+s.size+" px at the default zoom, respecting browser text scaling.",
    leading: "Use a unitless line height of "+Number(s.leading.toFixed(4))+" for post text.",
    counts: (s.counts ? "Show" : "Hide")+" engagement counts while keeping the actions available.",
    above: "Put the action bar "+(s.above ? "before" : "after")+" the post text.",
    replies: s.replies ? "Show the existing reply preview where available." : "Hide the reply preview only if the site already has a way to open replies.",
  };
  const picks = answers.flatMap((answer,i) =>
    answer === "Skip" || answer === "Same" ? [] : ["- "+descriptions[rounds[i].key]]
  );
  return [
    "Use reversible local CSS to restyle "+site+". Keep other sites unchanged.",
    ...picks,
    "Preserve the content, existing behavior, controls, and all unlisted styles. Show me a before/after on a different post."
  ].join("\n");
}

function typography(target:HTMLElement, prefix:string, style?:Style) {
  const values = {
    face: style && faces[style.face],
    size: style && style.size/16+"rem",
    weight: style && "400",
    leading: style && String(style.leading),
    axes: style && (style.face==="Rill"?'"opsz" 12':"normal"),
  };
  for(const [name,value] of Object.entries(values)){
    const key = "--"+prefix+"-"+name;
    if(value) target.style.setProperty(key,value);
    else target.style.removeProperty(key);
  }
}

export function setupComparison(study:HTMLElement) {
  const find = <T extends HTMLElement = HTMLElement>(selector:string) => study.querySelector<T>(selector)!;
  const article = study.closest("article")!;
  const tabs = Array.from(study.querySelectorAll<HTMLButtonElement>("[data-site]"));
  const cards = Array.from(study.querySelectorAll<HTMLElement>(".variant"));
  const histories:Record<Platform,Choice[]> = {Substack:[], X:[], LinkedIn:[]};
  const status = find("[role=status]");
  const copy = find<HTMLButtonElement>("[data-copy]");
  const prompt = find<HTMLTextAreaElement>("textarea");
  const reset = find<HTMLButtonElement>("[data-reset]");
  const undo = find<HTMLButtonElement>("[data-undo]");
  const title = find("[data-question]");
  let site:Platform = "Substack";

  function draw(){
    const answers = histories[site];
    const {current,round,left,right} = pair(site, answers);
    const complete = !round;
    study.dataset.platform = site;
    study.dataset.step = round?.key ?? "result";
    for (const tab of tabs) tab.setAttribute("aria-pressed", String(tab.dataset.site===site));
    title.textContent = round?.question ?? "Your choices on a fresh post";
    find("[data-progress]").textContent = (complete ? rounds.length : answers.length+1)+" / "+rounds.length;
    find("[data-choice=Halfway]").hidden = round?.key !== "leading";
    find("[data-other]").hidden = complete;
    undo.disabled = reset.disabled = !answers.length;
    copy.hidden = !complete || answers.every(answer=>answer==="Skip" || answer==="Same");
    prompt.hidden = true;
    copy.textContent = "Copy for agent";
    const hasType = answers.slice(0,3).some(v=>v!=="Same" && v!=="Skip");
    typography(article, "reader", hasType ? current : undefined);
    for(const [index,style] of [left,right].entries()){
      const card = cards[index];
      card.dataset.face = style.face;
      typography(card, "post", style);
      card.classList.toggle("above", style.above);
      card.classList.toggle("no-counts", !style.counts);
      card.classList.toggle("collapsed", !style.replies);
      const button = card.querySelector<HTMLButtonElement>("[data-choice]")!;
      button.hidden = complete;
      const option = index ? "B" : "A";
      const label = round ? round.label(style) : index ? "Your version" : "Starting layout";
      card.querySelector("[data-label]")!.textContent = label;
      card.querySelector("[data-letter]")!.textContent = complete ? "" : option;
      button.setAttribute("aria-label","Choose " + option + ", " + label);
      card.querySelectorAll<HTMLElement>("[data-story]").forEach(n=>{
        n.hidden = n.dataset.story !== (complete ? "fresh" : "first");
      });
    }
    if(complete){
      const changes = answers.filter(v=>v==="B"||v==="Halfway").length;
      status.textContent = changes ? "You changed "+changes+" of "+rounds.length+" settings." : "You kept the starting layout.";
    }else{
      status.textContent = !answers.length ? "Tap a sample to vote." :
        round.key==="leading" ? "Halfway splits the difference between A and B." :
        "A keeps your choices. B changes one thing.";
    }
  }

  function advance(focus:boolean) {
    draw();
    if (focus) title.focus({preventScroll:true});
    // On a phone the selected lower sample can occupy the entire screen.
    if (study.getBoundingClientRect().top < 54) study.scrollIntoView({block:"start"});
  }
  for (const tab of tabs) tab.onclick = () => {
    site = tab.dataset.site as Platform;
    draw();
  };
  for(const button of study.querySelectorAll<HTMLButtonElement>("[data-choice]")){
    button.onclick = event => {
      const answers = histories[site];
      if(answers.length>=rounds.length) return;
      answers.push(button.dataset.choice as Choice);
      advance(!event.detail || answers.length===rounds.length);
    };
  }
  undo.onclick = () => { histories[site].pop(); advance(true); };
  reset.onclick = () => { histories[site]=[]; advance(true); };
  copy.onclick = async () => {
    prompt.value = agentPrompt(site,histories[site]);
    try {
      await navigator.clipboard.writeText(prompt.value);
      copy.textContent = "Copied";
    } catch {
      prompt.hidden = false;
      prompt.select();
    }
  };
  draw();
  study.hidden = false;
}
