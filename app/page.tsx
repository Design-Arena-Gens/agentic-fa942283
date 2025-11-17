"use client";

import { useMemo, useState } from "react";
import { VideoComposer } from "../components/VideoComposer";
import { getRandomQuote } from "../lib/quotes";
import { DEFAULT_HASHTAGS } from "../lib/hashtags";

export default function Page() {
  const [q, setQ] = useState(() => getRandomQuote());
  const [caption, setCaption] = useState(() => `${q.text}\n? ${q.source || "Bhagavad Gita"}\n\n${DEFAULT_HASHTAGS}`);

  const inspirationLinks = useMemo(
    () => [
      { label: "vasudeva_shri_krishna (IG)", href: "https://www.instagram.com/vasudeva_shri_krishna" },
      { label: "krishnaa.sayys (IG)", href: "https://www.instagram.com/krishnaa.sayys" },
      { label: "kalkiyug55 (IG)", href: "https://www.instagram.com/kalkiyug55" },
      { label: ".conscious_ (IG)", href: "https://www.instagram.com/.conscious_" },
      { label: "5hiv_ae (IG)", href: "https://www.instagram.com/5hiv_ae" },
      { label: "@vasudeva_shri_krishna (YT)", href: "https://youtube.com/@vasudeva_shri_krishna" },
      { label: "@devotteyt (YT)", href: "https://youtube.com/@devotteyt" },
      { label: "@hd_creation3827 (YT)", href: "https://youtube.com/@hd_creation3827" },
      { label: "@tmdragon8591 (YT)", href: "https://youtube.com/@tmdragon8591" }
    ],
    []
  );

  const refreshQuote = () => {
    const nq = getRandomQuote();
    setQ(nq);
    setCaption(`${nq.text}\n? ${nq.source || "Bhagavad Gita"}\n\n${DEFAULT_HASHTAGS}`);
  };

  return (
    <div className="container">
      <div className="header">
        <div className="title">Krishna Reels Generator</div>
        <div className="badge"><span>1080?1920</span><span>?</span><span>10?15s</span></div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="row" style={{ alignItems: "flex-end" }}>
          <div style={{ flex: 1, minWidth: 280 }}>
            <label className="label">Post Caption</label>
            <textarea
              className="textarea"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Caption and hashtags"
            />
          </div>
          <button className="button" onClick={refreshQuote}>Random Quote</button>
        </div>
        <div className="small" style={{ marginTop: 8 }}>
          Includes hashtags: <kbd>#LordKrishna #BhagavadGita #krishna #harekrishna #radhakrishna #radhekrishna #jaishreekrishna #Krishnalove #krishnaconsciousness #krishnamotivation #krishnainspiration #gita</kbd>
        </div>
      </div>

      <VideoComposer />

      <hr />

      <div className="row">
        <div className="card" style={{ flex: 1, minWidth: 320 }}>
          <div className="label">Instagram Automation (optional)</div>
          <p className="small">
            To auto?post Reels, set environment variables: <kbd>IG_USER_ID</kbd> and <kbd>IG_ACCESS_TOKEN</kbd> (long?lived). Then call the API with a public MP4 URL and this caption.
          </p>
          <pre className="small" style={{ whiteSpace: "pre-wrap" }}>
POST /api/instagram
{`{
  "videoUrl": "https://your-public-mp4.example/reel.mp4",
  "caption": ${JSON.stringify(caption)}
}`}
          </pre>
        </div>
        <div className="card" style={{ flex: 1, minWidth: 320 }}>
          <div className="label">Inspiration</div>
          <ul className="small" style={{ paddingLeft: 18, margin: 0 }}>
            {inspirationLinks.map((i) => (
              <li key={i.href}><a href={i.href} target="_blank" rel="noreferrer">{i.label}</a></li>
            ))}
          </ul>
        </div>
      </div>

      <div className="footer">Made with love ? Lord Krishna motivation ? WebM export; convert to MP4 for Instagram if not using the automation.</div>
    </div>
  );
}
