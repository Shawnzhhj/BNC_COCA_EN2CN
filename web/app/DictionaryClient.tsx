"use client";

import { FormEvent, useState } from "react";

type Phrase = { headword: string; translation?: string };
type Sentence = { sentence: string; translation?: string };
type DictionaryEntry = {
  word: string;
  headword?: string;
  frequency?: string;
  list?: string;
  usPhone?: string;
  ukPhone?: string;
  examType?: string[];
  translations?: string[];
  phrs?: Phrase[];
  sentences?: Sentence[];
};

const initialEntry: DictionaryEntry = {
  word: "good",
  headword: "good",
  frequency: "82337",
  list: "1k",
  usPhone: "ɡʊd",
  ukPhone: "ɡʊd",
  examType: ["初中", "高中", "CET4", "CET6", "考研"],
  translations: [
    "adj.好的，优良的；能干的，擅长的；令人愉快的，合意的；有益的，有用的",
    "n.合乎道德的行为，善行；好事；好的方面；用处，益处",
    "adv.<非正式>好地；<美>彻底地，完全地",
  ],
  phrs: [
    { headword: "good at", translation: "善于" },
    { headword: "as good as", translation: "和……几乎一样" },
    { headword: "for good", translation: "永久地" },
    { headword: "do good", translation: "有益，有用" },
  ],
  sentences: [
    { sentence: "She speaks good English.", translation: "她英语说得很好。" },
    { sentence: "It was really good.", translation: "这非常好。" },
    { sentence: "I'm going to write good jokes and become a good comedian.", translation: "我要创作出好的笑话并成为一名优秀的喜剧演员。" },
  ],
};

const suggestions = ["hello", "curious", "beautiful"];

function splitTranslation(value: string) {
  const match = value.match(/^([a-z]+\.|【名】)\s*/i);
  return match
    ? { part: match[1].replace(".", "").toUpperCase(), text: value.slice(match[0].length) }
    : { part: "释义", text: value };
}

export default function DictionaryClient() {
  const [query, setQuery] = useState("good");
  const [entry, setEntry] = useState<DictionaryEntry>(initialEntry);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [message, setMessage] = useState("");

  async function lookup(candidate: string) {
    const normalized = candidate.trim().toLowerCase();
    if (!normalized) {
      setStatus("error");
      setMessage("先输入一个英文单词吧。");
      return;
    }

    setQuery(normalized);
    setStatus("loading");
    setMessage("");

    try {
      const url = `https://cdn.jsdelivr.net/gh/Shawnzhhj/BNC_COCA_EN2CN@main/data/${encodeURIComponent(normalized)}.json`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("not-found");
      const result = (await response.json()) as DictionaryEntry;
      if (!result?.word) throw new Error("invalid-data");
      setEntry(result);
      setStatus("idle");
      window.setTimeout(() => document.getElementById("word-result")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } catch {
      setStatus("error");
      setMessage(`没有找到 “${normalized}”，请检查拼写或换一个词试试。`);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void lookup(query);
  }

  function speak() {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(entry.word);
    utterance.lang = "en-US";
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
  }

  const translations = entry.translations ?? [];
  const phrases = entry.phrs ?? [];
  const sentences = entry.sentences ?? [];

  return (
    <main className="site-shell">
      <nav className="topbar" aria-label="主导航">
        <a className="brand" href="#top" aria-label="词屿首页">
          <span className="brand-mark">词</span>
          <span><strong>词屿</strong><small>BNC · COCA LEXICON</small></span>
        </a>
        <div className="nav-note">76,000+ 英汉词条</div>
      </nav>

      <section className="hero" id="top">
        <div className="eyebrow"><span /> 让高频词汇变得清晰</div>
        <h1>查一个词，<em>真正懂它。</em></h1>
        <p className="hero-copy">词频、音标、中文释义、常用短语与双语例句，一次看全。</p>

        <form className="search-box" role="search" onSubmit={submit}>
          <span className="search-icon" aria-hidden="true">⌕</span>
          <label className="sr-only" htmlFor="word-search">输入英文单词</label>
          <input id="word-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="输入英文单词，例如 serendipity" autoComplete="off" spellCheck="false" />
          <button type="submit" disabled={status === "loading"}>{status === "loading" ? "查询中…" : <>查询单词 <span aria-hidden="true">→</span></>}</button>
        </form>
        <div className="quick-words" aria-label="热门单词">
          <span>试试：</span>
          {suggestions.map((word) => <button key={word} type="button" onClick={() => void lookup(word)}>{word}</button>)}
        </div>
        {status === "error" && <p className="search-message" role="alert">{message}</p>}
      </section>

      <section className={`word-card ${status === "loading" ? "is-loading" : ""}`} id="word-result" aria-labelledby="current-word" aria-busy={status === "loading"}>
        <div className="card-accent" />
        <header className="word-head">
          <div>
            <div className="word-line">
              <h2 id="current-word">{entry.word}</h2>
              <button className="sound-button" type="button" onClick={speak} aria-label={`播放 ${entry.word} 的发音`}>◖))</button>
            </div>
            <div className="phonetics">
              {entry.usPhone && <><span>US</span> /{entry.usPhone}/</>}
              {entry.usPhone && entry.ukPhone && <i />}
              {entry.ukPhone && <><span>UK</span> /{entry.ukPhone}/</>}
            </div>
          </div>
          <div className="word-stats">
            <div><small>词频等级</small><strong>{(entry.list ?? "—").toUpperCase()}</strong></div>
            <div><small>语料频次</small><strong>{entry.frequency ? Number(entry.frequency).toLocaleString("en-US") : "—"}</strong></div>
          </div>
        </header>

        {!!entry.examType?.length && <div className="exam-tags">{entry.examType.map((exam) => <span key={exam}>{exam.replace("CET", "CET-")}</span>)}</div>}

        <div className="definition-block">
          <div className="section-kicker">核心释义</div>
          <div className="translation-list">
            {translations.length ? translations.map((value, index) => {
              const translation = splitTranslation(value);
              return <div className="translation-item" key={`${translation.part}-${index}`}><b>{translation.part}</b><p>{translation.text}</p></div>;
            }) : <p className="empty-copy">该词条暂时没有中文释义。</p>}
          </div>
        </div>

        {!!phrases.length && <footer className="card-footer">
          <span>常用搭配</span>
          <div>{phrases.slice(0, 12).map((phrase) => <button type="button" key={phrase.headword} onClick={() => setQuery(phrase.headword)}>
            <strong>{phrase.headword}</strong>
            <small>{phrase.translation || "暂无中文释义"}</small>
          </button>)}</div>
        </footer>}

        {!!sentences.length && <section className="examples-block">
          <div className="section-kicker">双语例句</div>
          <div className="example-list">{sentences.slice(0, 3).map((sentence, index) => <article key={`${sentence.sentence}-${index}`}><b>{String(index + 1).padStart(2, "0")}</b><div><p>{sentence.sentence}</p><span>{sentence.translation}</span></div></article>)}</div>
        </section>}
      </section>

      <section className="feature-strip" aria-label="词典特点">
        <div><b>01</b><span><strong>真实词频</strong>来自 BNC / COCA 语料</span></div>
        <div><b>02</b><span><strong>中英对照</strong>释义与例句一目了然</span></div>
        <div><b>03</b><span><strong>轻量开放</strong>七万余词条即查即用</span></div>
      </section>

      <footer className="site-footer"><span>词屿 · BNC COCA 英汉词典</span><small>数据来自公开词频语料与词典整理</small></footer>
    </main>
  );
}
