import React, { useState, useEffect, useRef, useMemo } from "react";
import { Scanner } from '@yudiel/react-qr-scanner';
import { collection, addDoc, getDocs, query, where, deleteDoc, doc, setDoc, onSnapshot } from "firebase/firestore";
import { db } from "./firebase";

// --- PASSWORDS (ഇവിടെ നിങ്ങളുടെ ഇഷ്ടമുള്ള പാസ്‌വേർഡുകൾ നൽകുക) ---
const ADMIN_PASS = "offi27"; // Master Admin Panel (നിങ്ങൾക്ക് മാത്രം)
const ENTRY_PASS = "entry2027"; // Data Entry Panel (Add, Edit & Single-Result Delete മാത്രം)

const CATEGORIES = ["Nova", "Viva", "Alta", "Magna", "General"];
const DEFAULT_TEAMS = ["Qasi Alba", "Thwari Legado", "Fathi Destino"];

// --- HERO TITLE & TAGLINE ---
const GULZAR_LETTERS = Array.from("Gulzar");
const TAGLINE_TEXT = "Essence of Cessation";
const TAGLINE_CHARS = Array.from(TAGLINE_TEXT);
const ESSENCE_PREFIX_LENGTH = "Essence of ".length;

// --- FULL THEME NOTE SECTIONS (ESSENCE OF CESSATION) ---
const FULL_THEME_SECTIONS = [
  {
    text: "Everything in this universe has an end of its own. But an end does not always mean that something has simply come to a close. Sometimes, it marks the completion of something; at other times, it makes room for something else to exist. Some endings reveal the true nature of a life, while others open the way for a new chapter in history. An ending, therefore, is not just about what has passed. It can also carry meanings that go far beyond the moment of its conclusion."
  },
  {
    lead: "The Prophet Muhammad ﷺ said:",
    arabic: "«وَإِنَّمَا الأَعْمَالُ بِالخَوَاتِيمِ»",
    translation: "“Indeed, deeds are judged by their final outcomes.” (Sahih al-Bukhari: 6493)",
    text: "It is often at the end of a person's life that the true picture of their deeds and journey becomes clear. What a person does and stands for throughout life gains its ultimate significance through the way it all concludes. The final moments of a person's life can even lead us to look back and reconsider what we once thought about them. In this sense, the end of a life is not merely its final stage; it is the point at which its deeper meaning becomes clear."
  },
  {
    text: "Endings also have a special place in language and literature. Just as the final word or punctuation mark can change the meaning of a sentence, the last chapter of a book brings its ideas together and gives them a sense of completion. It is often in the closing pages of a literary work that the connection between its story and its underlying ideas becomes clear. An ending, in this context, is not simply where writing stops; it is where ideas find their fulfilment."
  },
  {
    text: "The natural world offers many examples of how one ending can make way for another beginning. The death of a deer becomes a source of nourishment for a lion. A bud reaches its full beauty when it blossoms into a flower. A river begins as a small stream, travels through different landscapes and eventually flows into the sea. While this brings its journey to an end, the water cycle allows water to return and sustain another natural process. In this way, many endings in nature are closely connected to the survival, growth and continuity of other forms of life."
  },
  {
    text: "In the Islamic worldview, the idea of an end carries a much deeper meaning. The Hereafter is the ultimate place where justice is fulfilled, especially for matters that remain unresolved in this world. The end of earthly life does not mean the end of human existence. Rather, it marks the beginning of another stage, one of accountability, judgement and recompense. Likewise, with Prophet Muhammad ﷺ being sent as the final Messenger, the long chain of prophethood reached its conclusion, and the completion of the religion was declared. Here, the end of a great divine mission marks not a loss, but its perfection."
  },
  {
    text: "The idea of an ending also finds its place in philosophy and Islamic theology (Aqidah). In Ilm al-Kalam, the principle “التسلسل باطل” (the impossibility of infinite regress) explains why an endless chain of dependent causes cannot exist. The existence of the universe ultimately points towards a Necessary Existent, one who exists by Himself and depends on nothing else. Thus, when human reason follows the chain of creation and causality to its ultimate point, it arrives at the existence of Allah, the True Creator. In this sense, the end of an intellectual search is the discovery of the fundamental truth behind existence itself."
  },
  {
    lead: "Imam Ibn Ata'illah al-Iskandari (رحمه الله), in his renowned work Al-Hikam al-Ata'iyyah, writes:",
    arabic: "«ادْفِنْ وُجُودَكَ فِي أَرْضِ الخُمُولِ، فَمَا نَبَتَ مِمَّا لَمْ يُدْفَنْ لَا يَتِمُّ نَتَاجُهُ»",
    translation: "“Bury your existence in the soil of obscurity, for that which grows without being buried never reaches the perfection of its yield.”",
    text: "The word Al-Khumul (الخمول) refers to a state of remaining away from fame and public attention, allowing oneself to grow quietly without seeking recognition. A seed stays hidden beneath the soil, developing its roots before growing into a tree and bearing fruit. In much the same way, a person must move beyond the desire for fame and the urge to show off, focusing instead on self-development through sincerity (Ikhlas) and spiritual purification (Tazkiyah). Being unseen or unrecognised is not the end of growth. It can, in fact, be the very condition that allows genuine growth to take place. Sometimes, remaining hidden at one stage is what makes greater growth and fulfilment possible at the next."
  },
  {
    text: "Nothing comes to an end without carrying some meaning. Some endings bring things to completion; some make room for other forms of existence; and some reveal meanings that were hidden all along. GULZAR '27, organised under the aegis of the Students' Union, is an exploration of the essence of such endings and the philosophical, intellectual and spiritual meanings that lie beyond them."
  }
];

const FEST_STATS = [
  { target: 3, suffix: "", label: "Teams" },
  { target: 4, suffix: "", label: "Categories" },
  { target: 180, suffix: "+", label: "Students" },
  { target: 130, suffix: "+", label: "Programs" },
  { target: 3, suffix: "", label: "Stages" }
];

const SOCIAL_LINKS = {
  instagram: "https://www.instagram.com/gulzar_ics?gwpx=dndhaDJ0dW1zdGl0",
  youtube: "https://youtube.com/@zainstudentsassembly?si=Z5y6Il3hd2fepSwp"
};

const STARS = [
  { top: "12%", left: "18%", size: 2, delay: "0s", dur: "7.5s" },
  { top: "20%", left: "78%", size: 2.5, delay: "2.2s", dur: "8.2s" },
  { top: "15%", left: "48%", size: 1.8, delay: "1.4s", dur: "6.8s" },
  { top: "28%", left: "25%", size: 2, delay: "3.1s", dur: "8.5s" },
  { top: "24%", left: "62%", size: 1.5, delay: "2.5s", dur: "7.2s" },
  { top: "35%", left: "84%", size: 2, delay: "0.8s", dur: "9.0s" },
  { top: "38%", left: "12%", size: 2.2, delay: "4.0s", dur: "7.9s" },
  { top: "45%", left: "72%", size: 1.8, delay: "2.8s", dur: "8.1s" },
  { top: "10%", left: "88%", size: 2, delay: "1.9s", dur: "6.6s" },
  { top: "30%", left: "40%", size: 1.5, delay: "4.5s", dur: "8.4s" }
];

// 5 overlapping broad hibiscus petals (back-to-front draw order)
const HIBISCUS_PETALS = [
  { bud: -16, open: -144, scale: 0.96, delay: "1.52s", fill: "url(#hibiscusPetalDeep)" },
  { bud: 16, open: 144, scale: 0.96, delay: "1.56s", fill: "url(#hibiscusPetalDeep)" },
  { bud: -9, open: -72, scale: 1.0, delay: "1.64s", fill: "url(#hibiscusPetalMain)" },
  { bud: 9, open: 72, scale: 1.0, delay: "1.68s", fill: "url(#hibiscusPetalMain)" },
  { bud: 0, open: 0, scale: 1.02, delay: "1.76s", fill: "url(#hibiscusPetalBright)" }
];

// Radiating filaments & golden pollen along curved stamen Q(0,0 -> 14,-28 -> 44,-58)
const STAMEN_ANTHERS = [
  { x: 15.4, y: -25.0, dx: -7, dy: -4, d: "2.52s" },
  { x: 15.4, y: -25.0, dx: 6, dy: 4, d: "2.55s" },
  { x: 20.2, y: -31.4, dx: -8, dy: -5, d: "2.59s" },
  { x: 20.2, y: -31.4, dx: 8, dy: 5, d: "2.62s" },
  { x: 25.5, y: -37.8, dx: -9, dy: -6, d: "2.66s" },
  { x: 25.5, y: -37.8, dx: 9, dy: 5, d: "2.69s" },
  { x: 30.5, y: -43.7, dx: -9, dy: -6, d: "2.73s" },
  { x: 30.5, y: -43.7, dx: 9, dy: 5, d: "2.76s" },
  { x: 35.9, y: -49.6, dx: -8, dy: -5, d: "2.80s" },
  { x: 35.9, y: -49.6, dx: 8, dy: 5, d: "2.83s" },
  { x: 40.5, y: -54.4, dx: -6, dy: -5, d: "2.87s" },
  { x: 40.5, y: -54.4, dx: 6, dy: 4, d: "2.90s" }
];

// 5 velvet stigma pads at apex of stamen (44, -58)
const STIGMA_PADS = [
  { cx: 44, cy: -61.8, r: 2.3, d: "2.92s" },
  { cx: 47.6, cy: -60.2, r: 2.2, d: "2.95s" },
  { cx: 47.4, cy: -56.4, r: 2.2, d: "2.98s" },
  { cx: 43.2, cy: -54.8, r: 2.1, d: "3.01s" },
  { cx: 40.4, cy: -58.4, r: 2.2, d: "3.04s" }
];

const normalizeKey = (str) => String(str ?? "").toLowerCase().trim().replace(/\s+/g, " ");
const isGroupFlag = (val) => val === true || String(val).trim().toLowerCase() === "true";

// --- CANONICALIZE TEAM NAMES (TITLE CASE ONLY, REMOVING LOWERCASE DUPLICATES) ---
function canonicalizeTeamName(raw) {
  const trimmed = String(raw ?? "").trim().replace(/\s+/g, " ");
  if (!trimmed) return "";
  const lower = trimmed.toLowerCase();
  const matchedDefault = DEFAULT_TEAMS.find((t) => t.toLowerCase() === lower);
  if (matchedDefault) return matchedDefault;
  return trimmed
    .split(" ")
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : ""))
    .join(" ");
}

function mergeScoresByTeam(list) {
  const totals = new Map();
  (list || []).forEach((item) => {
    const name = canonicalizeTeamName(item?.team);
    if (!name) return;
    totals.set(name, (totals.get(name) || 0) + (Number(item?.score) || 0));
  });
  return Array.from(totals.entries())
    .map(([team, score]) => ({ team, score }))
    .sort((a, b) => b.score - a.score);
}

function sortResultsAscending(list) {
  return [...list].sort((a, b) => {
    const numA = parseInt(a.resultNumber, 10) || 999999;
    const numB = parseInt(b.resultNumber, 10) || 999999;
    if (numA !== numB) return numA - numB;
    return String(a.event ?? "").localeCompare(String(b.event ?? ""));
  });
}

function splitIntoChunks(text) {
  const words = text.split(" ");
  const chunks = [];
  for (let i = 0; i < words.length; i += 2) {
    chunks.push(words.slice(i, i + 2).join(" ") + (i + 2 < words.length ? " " : ""));
  }
  return chunks;
}

// --- SMOOTH 60FPS PROGRESS HOOK FOR LEADERBOARD COUNT-UP & BARS ---
function useAnimatedProgress(activeKey, delay = 0, duration = 1650) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setProgress(0);
    let rafId = null;
    const timer = setTimeout(() => {
      const startTime = performance.now();
      const step = (now) => {
        const raw = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - raw, 3);
        setProgress(eased);
        if (raw < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          setProgress(1);
        }
      };
      rafId = window.requestAnimationFrame(step);
    }, delay);

    return () => {
      clearTimeout(timer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [activeKey, delay, duration]);

  return progress;
}

function LeaderboardPodiumOrb({ rank, team, score, maxScore, animKey, delay }) {
  const numericScore = Math.max(0, Number(score) || 0);
  const progress = useAnimatedProgress(`${animKey}-${numericScore}`, delay, 1650);
  const displayScore = numericScore === 0
    ? 0
    : Math.max(1, Math.round(progress * numericScore));

  const isFirst = rank === 1;
  const isSecond = rank === 2;

  const orbStyle = isFirst
    ? {
        size: "clamp(102px, 29vw, 134px)",
        bg: "radial-gradient(circle at 38% 30%, #fffdf2 0%, #fef08a 48%, #f5b96b 100%)",
        numColor: "#5c3306",
        halo: "0 0 38px rgba(253, 224, 71, 0.42), 0 0 70px rgba(251, 146, 60, 0.24)",
        ringColor: "rgba(254, 243, 199, 0.42)",
        nameSize: "clamp(15px, 4.2vw, 18px)"
      }
    : isSecond
    ? {
        size: "clamp(78px, 22vw, 102px)",
        bg: "radial-gradient(circle at 38% 30%, #fff1f5 0%, #f9c6d6 52%, #e69fb5 100%)",
        numColor: "#9d5a72",
        halo: "0 0 28px rgba(244, 114, 182, 0.34), 0 0 54px rgba(244, 114, 182, 0.16)",
        ringColor: "rgba(252, 231, 243, 0.36)",
        nameSize: "clamp(13px, 3.6vw, 15px)"
      }
    : {
        size: "clamp(78px, 22vw, 102px)",
        bg: "radial-gradient(circle at 38% 30%, #eef2ff 0%, #c7d2fe 52%, #9aa9f7 100%)",
        numColor: "#596bbd",
        halo: "0 0 28px rgba(129, 140, 248, 0.36), 0 0 54px rgba(99, 102, 241, 0.18)",
        ringColor: "rgba(224, 231, 255, 0.34)",
        nameSize: "clamp(13px, 3.6vw, 15px)"
      };

  const scaleVal = 0.78 + progress * 0.22;

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      flex: isFirst ? "1.18" : "0.91",
      minWidth: 0,
      marginBottom: isFirst ? "12px" : "0px"
    }}>
      {isFirst && (
        <div style={{
          fontFamily: "'Archivo', sans-serif",
          fontSize: "10.5px",
          fontWeight: "600",
          letterSpacing: "3px",
          color: "#fde68a",
          textTransform: "uppercase",
          lineHeight: "1.35",
          marginBottom: "8px",
          textShadow: "0 0 12px rgba(253, 230, 138, 0.55)",
          opacity: 0.3 + progress * 0.7
        }}>
          THE<br />LIGHT
        </div>
      )}

      <div style={{
        width: orbStyle.size,
        height: orbStyle.size,
        borderRadius: "50%",
        background: orbStyle.bg,
        boxShadow: `${orbStyle.halo}, inset 0 -8px 18px rgba(0, 0, 0, 0.08)`,
        border: `1.5px solid ${orbStyle.ringColor}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `scale(${scaleVal.toFixed(3)})`,
        opacity: 0.35 + progress * 0.65,
        position: "relative"
      }}>
        <span style={{
          fontFamily: "'Archivo', 'Plus Jakarta Sans', sans-serif",
          fontSize: isFirst ? "clamp(38px, 11vw, 52px)" : "clamp(26px, 7.6vw, 34px)",
          fontWeight: "800",
          color: orbStyle.numColor,
          lineHeight: 1,
          userSelect: "none"
        }}>
          {rank}
        </span>
      </div>

      <div style={{
        marginTop: isFirst ? "12px" : "10px",
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        fontStyle: "italic",
        fontWeight: "700",
        fontSize: orbStyle.nameSize,
        color: "#f8fafc",
        textAlign: "center",
        lineHeight: "1.2",
        maxWidth: "100%",
        wordBreak: "break-word",
        textShadow: "0 2px 10px rgba(0,0,0,0.45)"
      }}>
        {team}
      </div>

      <div style={{
        marginTop: "4px",
        fontFamily: "'Archivo', sans-serif",
        fontSize: isFirst ? "12.5px" : "11.5px",
        fontWeight: "600",
        letterSpacing: "1.4px",
        color: "rgba(254, 243, 199, 0.88)",
        fontVariantNumeric: "tabular-nums"
      }}>
        {displayScore} PTS
      </div>
    </div>
  );
}

function LeaderboardRankRow({ rank, team, score, maxScore, animKey, delay }) {
  const numericScore = Math.max(0, Number(score) || 0);
  const progress = useAnimatedProgress(`${animKey}-${numericScore}`, delay, 1650);
  const displayScore = numericScore === 0
    ? 0
    : Math.max(1, Math.round(progress * numericScore));

  const targetPct = maxScore > 0 && numericScore > 0
    ? Math.min(94, Math.max(10, (numericScore / maxScore) * 92))
    : 0;
  const barPct = targetPct * progress;

  return (
    <div style={{
      borderRadius: "16px",
      background: "linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%)",
      border: "1px solid rgba(255, 255, 255, 0.22)",
      backdropFilter: "blur(10px)",
      WebkitBackdropFilter: "blur(10px)",
      padding: "14px 16px 16px 16px",
      boxShadow: "0 8px 24px rgba(5, 4, 18, 0.38)",
      opacity: 0.25 + progress * 0.75,
      transform: `translateY(${((1 - progress) * 12).toFixed(1)}px)`
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "14px", minWidth: 0, flex: 1 }}>
          <span style={{
            width: "22px",
            textAlign: "center",
            fontFamily: "'Archivo', sans-serif",
            fontSize: "20px",
            fontWeight: "800",
            fontStyle: "italic",
            color: rank === 1 ? "#fde68a" : "rgba(248, 250, 252, 0.92)",
            lineHeight: 1,
            flexShrink: 0
          }}>
            {rank}
          </span>
          <span style={{
            fontFamily: "'Plus Jakarta Sans', 'Archivo', sans-serif",
            fontSize: "clamp(15px, 4.2vw, 17px)",
            fontWeight: "700",
            color: "#ffffff",
            letterSpacing: "0.2px",
            wordBreak: "break-word",
            textAlign: "left"
          }}>
            {team}
          </span>
        </div>

        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <div style={{
            fontFamily: "'Archivo', sans-serif",
            fontSize: "clamp(20px, 5.4vw, 24px)",
            fontWeight: "800",
            color: "#fde68a",
            lineHeight: 1,
            fontVariantNumeric: "tabular-nums",
            textShadow: "0 0 14px rgba(253, 224, 71, 0.38)"
          }}>
            {displayScore}
          </div>
          <div style={{
            fontFamily: "'Archivo', sans-serif",
            fontSize: "10px",
            fontWeight: "600",
            letterSpacing: "1.4px",
            color: "rgba(226, 232, 240, 0.72)",
            marginTop: "3px"
          }}>
            PTS
          </div>
        </div>
      </div>

      {/* Synced glowing horizontal progress track + knob */}
      <div style={{
        position: "relative",
        height: "5px",
        width: "100%",
        marginTop: "10px",
        borderRadius: "999px",
        backgroundColor: "rgba(255, 255, 255, 0.14)"
      }}>
        <div style={{
          height: "100%",
          width: `${barPct.toFixed(2)}%`,
          borderRadius: "999px",
          background: "linear-gradient(90deg, rgba(244, 114, 182, 0.78) 0%, rgba(251, 182, 206, 0.9) 46%, #fde68a 100%)",
          boxShadow: "0 0 10px rgba(253, 230, 138, 0.45)"
        }} />
        {barPct > 1 && (
          <div style={{
            position: "absolute",
            left: `${barPct.toFixed(2)}%`,
            top: "50%",
            width: "12px",
            height: "12px",
            borderRadius: "50%",
            transform: "translate(-50%, -50%)",
            background: "radial-gradient(circle, #fffbeb 0%, #fde68a 65%, #f59e0b 100%)",
            boxShadow: "0 0 12px rgba(253, 230, 138, 0.95), 0 0 22px rgba(251, 146, 60, 0.65)"
          }} />
        )}
      </div>
    </div>
  );
}

function TwilightLeaderboardView({ scores, title, isVisible }) {
  const sortedScores = useMemo(() => mergeScoresByTeam(scores), [scores]);

  const animKey = useMemo(
    () => sortedScores.map((t) => `${t.team}:${t.score}`).join("|"),
    [sortedScores]
  );

  const maxScore = sortedScores.length > 0
    ? Math.max(0, ...sortedScores.map((t) => Number(t.score) || 0))
    : 0;

  return (
    <div style={{
      maxWidth: "480px",
      margin: "4px auto 0 auto",
      padding: "10px 4px 12px 4px",
      position: "relative",
      textAlign: "center"
    }}>
      {/* Faint concentric orbital rings behind header & podium */}
      <div aria-hidden="true" style={{
        position: "absolute",
        top: "54px",
        left: "50%",
        transform: "translateX(-50%)",
        width: "100%",
        height: "300px",
        pointerEvents: "none",
        overflow: "visible",
        zIndex: 0
      }}>
        <div style={{
          position: "absolute",
          top: "54%",
          left: "50%",
          width: "210px",
          height: "210px",
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          border: "1px solid rgba(255, 255, 255, 0.09)"
        }} />
        <div style={{
          position: "absolute",
          top: "54%",
          left: "50%",
          width: "305px",
          height: "305px",
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          border: "1px solid rgba(255, 255, 255, 0.07)"
        }} />
        <div style={{
          position: "absolute",
          top: "56%",
          left: "14%",
          width: "145px",
          height: "145px",
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          border: "1px solid rgba(249, 168, 212, 0.09)"
        }} />
        <div style={{
          position: "absolute",
          top: "56%",
          left: "86%",
          width: "145px",
          height: "145px",
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          border: "1px solid rgba(165, 180, 252, 0.1)"
        }} />
      </div>

      {/* Header */}
      <div style={{ position: "relative", zIndex: 1, marginBottom: "18px" }}>
        <h2 style={{
          fontFamily: "'Archivo', sans-serif",
          fontSize: "clamp(30px, 8.8vw, 40px)",
          fontWeight: "800",
          letterSpacing: "4px",
          color: "#ffffff",
          margin: "0 0 6px 0",
          textTransform: "uppercase",
          textShadow: "0 4px 20px rgba(0, 0, 0, 0.45)"
        }}>
          Leaderboard
        </h2>

        {/* Matching main Hero 'Essence of Cessation' font & colors (NO animation) */}
        <p style={{
          fontFamily: "'Archivo', 'Plus Jakarta Sans', sans-serif",
          fontSize: "clamp(18px, 4.8vw, 23px)",
          margin: 0,
          letterSpacing: "0.8px",
          lineHeight: "1.25",
          whiteSpace: "nowrap"
        }}>
          <span style={{
            fontWeight: 400,
            color: "#fde68a",
            textShadow: "0 2px 16px rgba(245, 158, 11, 0.5), 0 3px 14px rgba(0, 0, 0, 0.68)"
          }}>
            Essence of{" "}
          </span>
          <span style={{
            fontWeight: 700,
            color: "#ffffff",
            textShadow: "0 2px 18px rgba(234, 88, 12, 0.72), 0 4px 18px rgba(0, 0, 0, 0.72)"
          }}>
            Cessation
          </span>
        </p>

        {title && isVisible && (
          <div style={{
            display: "inline-block",
            marginTop: "10px",
            padding: "4px 12px",
            borderRadius: "999px",
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: "11.5px",
            fontWeight: "600",
            color: "#fde68a",
            backgroundColor: "rgba(255, 255, 255, 0.08)",
            border: "1px solid rgba(253, 230, 138, 0.3)"
          }}>
            {title}
          </div>
        )}
      </div>

      {!isVisible ? (
        <div style={{
          position: "relative",
          zIndex: 1,
          marginTop: "24px",
          padding: "32px 20px",
          borderRadius: "20px",
          background: "rgba(255, 255, 255, 0.06)",
          border: "1.5px dashed rgba(251, 146, 60, 0.5)",
          backdropFilter: "blur(10px)",
          color: "#fde68a",
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontWeight: "700"
        }}>
          <span style={{ fontSize: "30px", display: "block", marginBottom: "8px" }}>🔒</span>
          Result Coming Soon
        </div>
      ) : sortedScores.length === 0 ? (
        <div style={{
          position: "relative",
          zIndex: 1,
          marginTop: "24px",
          padding: "36px 20px",
          borderRadius: "20px",
          background: "rgba(255, 255, 255, 0.06)",
          border: "1px dashed rgba(255, 255, 255, 0.24)",
          backdropFilter: "blur(10px)",
          color: "rgba(226, 232, 240, 0.85)",
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontWeight: "600"
        }}>
          Result Coming Soon
        </div>
      ) : (
        <div style={{ position: "relative", zIndex: 1 }}>
          {/* 2 — 1 — 3 Podium Spheres */}
          <div style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            gap: "10px",
            marginTop: "6px",
            marginBottom: "28px",
            padding: "0 2px"
          }}>
            {sortedScores[1] && (
              <LeaderboardPodiumOrb
                rank={2}
                team={sortedScores[1].team}
                score={sortedScores[1].score}
                maxScore={maxScore}
                animKey={animKey}
                delay={140}
              />
            )}
            <LeaderboardPodiumOrb
              rank={1}
              team={sortedScores[0].team}
              score={sortedScores[0].score}
              maxScore={maxScore}
              animKey={animKey}
              delay={0}
            />
            {sortedScores[2] && (
              <LeaderboardPodiumOrb
                rank={3}
                team={sortedScores[2].team}
                score={sortedScores[2].score}
                maxScore={maxScore}
                animKey={animKey}
                delay={280}
              />
            )}
          </div>

          {/* Ranked Glass Progress Bar Cards */}
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {sortedScores.map((team, idx) => (
              <LeaderboardRankRow
                key={`${team.team}-${idx}`}
                rank={idx + 1}
                team={team.team}
                score={team.score}
                maxScore={maxScore}
                animKey={animKey}
                delay={120 + idx * 130}
              />
            ))}
          </div>

          <div style={{
            marginTop: "24px",
            fontFamily: "'Archivo', sans-serif",
            fontSize: "13px",
            fontWeight: "700",
            letterSpacing: "4px",
            color: "rgba(254, 243, 199, 0.45)",
            textTransform: "uppercase"
          }}>
            GULZAR '27
          </div>
        </div>
      )}
    </div>
  );
}

// --- PLAIN CLEAN FALLBACK EMBLEM (NO GLOW) ---
function GulzarFallbackEmblem() {
  const petals = [0, 60, 120, 180, 240, 300];
  return (
    <svg
      viewBox="0 0 200 200"
      className="round-fest-logo"
      style={{
        width: "clamp(64px, 16vw, 88px)",
        height: "clamp(64px, 16vw, 88px)",
        opacity: 0.88
      }}
    >
      <g transform="translate(100, 100)">
        {petals.map((deg) => (
          <g key={deg} transform={`rotate(${deg})`}>
            <path
              d="M 0,-12 C -26,-30 -28,-74 0,-86 C 28,-74 26,-30 0,-12 Z"
              fill="none"
              stroke="rgba(255, 255, 255, 0.9)"
              strokeWidth="4.4"
              strokeLinejoin="round"
            />
            <path
              d="M 0,-26 C -14,-38 -14,-62 0,-70 C 14,-62 14,-38 0,-26 Z"
              fill="none"
              stroke="rgba(255, 255, 255, 0.68)"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </g>
        ))}
        <circle cx="0" cy="0" r="8" fill="rgba(255, 255, 255, 0.9)" />
      </g>
    </svg>
  );
}

// --- POSTER-MATCHED HIBISCUS FLOWER WITH STEM-TO-BLOOM ANIMATION ---
function BloomingFlower({ visible, onReplay }) {
  return (
    <div
      onClick={onReplay}
      title="Tap to replay bloom"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        userSelect: "none"
      }}
    >
      <div style={{ width: "240px", height: "256px", position: "relative" }}>
        <svg viewBox="0 0 260 280" width="100%" height="100%" style={{ overflow: "visible" }}>
          <defs>
            <linearGradient id="hibiscusPetalDeep" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#6b0606" />
              <stop offset="22%" stopColor="#b91c1c" />
              <stop offset="58%" stopColor="#dc2626" />
              <stop offset="86%" stopColor="#ea580c" />
              <stop offset="100%" stopColor="#fb923c" />
            </linearGradient>
            <linearGradient id="hibiscusPetalMain" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#7f0a0a" />
              <stop offset="20%" stopColor="#c81e1e" />
              <stop offset="56%" stopColor="#ea580c" />
              <stop offset="86%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#fdba74" />
            </linearGradient>
            <linearGradient id="hibiscusPetalBright" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#880e0e" />
              <stop offset="22%" stopColor="#dc2626" />
              <stop offset="58%" stopColor="#f97316" />
              <stop offset="88%" stopColor="#fb923c" />
              <stop offset="100%" stopColor="#fde68a" />
            </linearGradient>
            <radialGradient id="hibiscusThroatGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#450a0a" />
              <stop offset="52%" stopColor="#7f1d1d" />
              <stop offset="84%" stopColor="#b91c1c" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#ea580c" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="hibiscusLeafGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#14532d" />
              <stop offset="48%" stopColor="#15803d" />
              <stop offset="85%" stopColor="#4d7c0f" />
              <stop offset="100%" stopColor="#65a30d" />
            </linearGradient>
            <linearGradient id="hibiscusStamenGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#b91c1c" />
              <stop offset="28%" stopColor="#ea580c" />
              <stop offset="68%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#fef08a" />
            </linearGradient>
            <radialGradient id="hibiscusCoreGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(251, 146, 60, 0.38)" />
              <stop offset="50%" stopColor="rgba(220, 38, 38, 0.14)" />
              <stop offset="100%" stopColor="rgba(220, 38, 38, 0)" />
            </radialGradient>
            <linearGradient id="hibiscusStemGrad" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#14532d" />
              <stop offset="58%" stopColor="#3f6212" />
              <stop offset="100%" stopColor="#65a30d" />
            </linearGradient>
          </defs>

          <ellipse
            cx="130"
            cy="264"
            rx="24"
            ry="5"
            fill="rgba(251, 191, 36, 0.2)"
            style={{
              transformOrigin: "130px 264px",
              transform: visible ? "scale(1)" : "scale(0.1)",
              opacity: visible ? 1 : 0,
              transition: "transform 0.55s ease-out 0s, opacity 0.45s ease-out 0s"
            }}
          />

          <circle
            cx="130"
            cy="120"
            r="102"
            fill="url(#hibiscusCoreGlow)"
            style={{
              transformOrigin: "130px 120px",
              opacity: visible ? 1 : 0,
              transform: visible ? "scale(1)" : "scale(0.2)",
              transition: "opacity 1.5s ease 1.45s, transform 1.8s cubic-bezier(0.22, 1, 0.36, 1) 1.35s"
            }}
          />

          <path
            d="M 130 264 Q 122 204 130 122"
            fill="none"
            stroke="url(#hibiscusStemGrad)"
            strokeWidth="5.2"
            strokeLinecap="round"
            style={{
              strokeDasharray: 155,
              strokeDashoffset: visible ? 0 : 155,
              transition: "stroke-dashoffset 1.12s cubic-bezier(0.22, 1, 0.36, 1) 0s"
            }}
          />

          <path
            d="M 129 260 Q 121 204 129 126"
            fill="none"
            stroke="rgba(163, 230, 53, 0.38)"
            strokeWidth="1.2"
            strokeLinecap="round"
            style={{
              strokeDasharray: 148,
              strokeDashoffset: visible ? 0 : 148,
              transition: "stroke-dashoffset 1.12s cubic-bezier(0.22, 1, 0.36, 1) 0.05s"
            }}
          />

          <g transform="translate(126, 208)">
            <g
              style={{
                transformOrigin: "0px 0px",
                transform: visible ? "scale(1) rotate(0deg)" : "scale(0.05) rotate(40deg)",
                opacity: visible ? 1 : 0,
                transition: "transform 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.42s, opacity 0.45s ease 0.42s"
              }}
            >
              <path
                d="M 0,0 C -10,-2 -18,-6 -24,-10 L -22,-14 L -31,-17 L -29,-22 L -39,-26 L -36,-32 L -46,-37 L -43,-42 L -54,-48 C -41,-45 -34,-44 -29,-39 L -26,-43 L -19,-35 L -16,-38 L -10,-28 L -7,-30 C -4,-20 -2,-10 0,0 Z"
                fill="url(#hibiscusLeafGrad)"
                stroke="rgba(163, 230, 53, 0.45)"
                strokeWidth="0.85"
                strokeLinejoin="round"
              />
              <path d="M -2,-2 Q -22,-18 -47,-42" fill="none" stroke="rgba(190, 242, 100, 0.62)" strokeWidth="1" strokeLinecap="round" />
              <path d="M -14,-11 L -26,-11" fill="none" stroke="rgba(190, 242, 100, 0.38)" strokeWidth="0.7" />
              <path d="M -22,-18 L -36,-22" fill="none" stroke="rgba(190, 242, 100, 0.38)" strokeWidth="0.7" />
              <path d="M -17,-15 L -18,-29" fill="none" stroke="rgba(190, 242, 100, 0.38)" strokeWidth="0.7" />
              <path d="M -26,-23 L -28,-36" fill="none" stroke="rgba(190, 242, 100, 0.36)" strokeWidth="0.7" />
            </g>
          </g>

          <g transform="translate(129, 180)">
            <g
              style={{
                transformOrigin: "0px 0px",
                transform: visible ? "scale(1) rotate(0deg)" : "scale(0.05) rotate(-40deg)",
                opacity: visible ? 1 : 0,
                transition: "transform 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.68s, opacity 0.45s ease 0.68s"
              }}
            >
              <g transform="scale(-1, 1)">
                <path
                  d="M 0,0 C -10,-2 -18,-6 -24,-10 L -22,-14 L -31,-17 L -29,-22 L -39,-26 L -36,-32 L -46,-37 L -43,-42 L -54,-48 C -41,-45 -34,-44 -29,-39 L -26,-43 L -19,-35 L -16,-38 L -10,-28 L -7,-30 C -4,-20 -2,-10 0,0 Z"
                  fill="url(#hibiscusLeafGrad)"
                  stroke="rgba(163, 230, 53, 0.45)"
                  strokeWidth="0.85"
                  strokeLinejoin="round"
                />
                <path d="M -2,-2 Q -22,-18 -47,-42" fill="none" stroke="rgba(190, 242, 100, 0.62)" strokeWidth="1" strokeLinecap="round" />
                <path d="M -14,-11 L -26,-11" fill="none" stroke="rgba(190, 242, 100, 0.38)" strokeWidth="0.7" />
                <path d="M -22,-18 L -36,-22" fill="none" stroke="rgba(190, 242, 100, 0.38)" strokeWidth="0.7" />
                <path d="M -17,-15 L -18,-29" fill="none" stroke="rgba(190, 242, 100, 0.38)" strokeWidth="0.7" />
                <path d="M -26,-23 L -28,-36" fill="none" stroke="rgba(190, 242, 100, 0.36)" strokeWidth="0.7" />
              </g>
            </g>
          </g>

          <g transform="translate(130, 124)">
            <path
              d="M 0,6 C -14,2 -22,-10 -26,-22 C -12,-14 -4,-4 0,6 Z"
              fill="#15803d"
              style={{
                transformOrigin: "0px 6px",
                transform: visible ? "scale(1) rotate(0deg)" : "scale(0.05) rotate(28deg)",
                opacity: visible ? 1 : 0,
                transition: "transform 0.65s cubic-bezier(0.22, 1, 0.36, 1) 0.96s, opacity 0.35s ease 0.96s"
              }}
            />
            <path
              d="M 0,6 C 14,2 22,-10 26,-22 C 12,-14 4,-4 0,6 Z"
              fill="#15803d"
              style={{
                transformOrigin: "0px 6px",
                transform: visible ? "scale(1) rotate(0deg)" : "scale(0.05) rotate(-28deg)",
                opacity: visible ? 1 : 0,
                transition: "transform 0.65s cubic-bezier(0.22, 1, 0.36, 1) 0.98s, opacity 0.35s ease 0.98s"
              }}
            />
          </g>

          <g transform="translate(130, 122)">
            <g
              style={{
                transformOrigin: "0px 0px",
                transform: visible ? "scale(1)" : "scale(0.06)",
                opacity: visible ? 1 : 0,
                transition: "transform 0.62s cubic-bezier(0.22, 1, 0.36, 1) 1.05s, opacity 0.38s ease 1.05s"
              }}
            >
              <g className={visible ? "bloom-head-sway" : ""} style={{ transformOrigin: "0px 0px" }}>
                {HIBISCUS_PETALS.map((p, idx) => (
                  <g
                    key={`hib-petal-${idx}`}
                    style={{
                      transformOrigin: "0px 0px",
                      transform: visible
                        ? `rotate(${p.open}deg) scale(${p.scale}, ${p.scale})`
                        : `rotate(${p.bud}deg) scale(0.26, 0.64)`,
                      opacity: visible ? 0.97 : 0.85,
                      transition: `transform 1.3s cubic-bezier(0.19, 1, 0.22, 1) ${p.delay}, opacity 0.6s ease ${p.delay}`
                    }}
                  >
                    <path
                      d="M 0,0 C -20,-6 -48,-24 -50,-52 C -52,-68 -40,-78 -28,-79 C -20,-90 -6,-86 0,-84 C 6,-86 20,-90 28,-79 C 40,-78 52,-68 50,-52 C 48,-24 20,-6 0,0 Z"
                      fill={p.fill}
                      stroke="rgba(254, 215, 170, 0.42)"
                      strokeWidth="0.95"
                      strokeLinejoin="round"
                    />
                    <path d="M 0,-6 Q -3,-40 -2,-76" fill="none" stroke="rgba(124, 10, 2, 0.32)" strokeWidth="0.9" strokeLinecap="round" />
                    <path d="M -2,-6 Q -14,-38 -19,-72" fill="none" stroke="rgba(124, 10, 2, 0.28)" strokeWidth="0.8" strokeLinecap="round" />
                    <path d="M 2,-6 Q 14,-38 19,-72" fill="none" stroke="rgba(124, 10, 2, 0.28)" strokeWidth="0.8" strokeLinecap="round" />
                    <path d="M -4,-7 Q -26,-32 -36,-62" fill="none" stroke="rgba(124, 10, 2, 0.24)" strokeWidth="0.7" strokeLinecap="round" />
                    <path d="M 4,-7 Q 26,-32 36,-62" fill="none" stroke="rgba(124, 10, 2, 0.24)" strokeWidth="0.7" strokeLinecap="round" />
                    <path d="M -1,-10 Q -8,-42 -11,-74" fill="none" stroke="rgba(254, 243, 199, 0.16)" strokeWidth="0.65" strokeLinecap="round" />
                    <path d="M 1,-10 Q 8,-42 11,-74" fill="none" stroke="rgba(254, 243, 199, 0.16)" strokeWidth="0.65" strokeLinecap="round" />
                  </g>
                ))}

                <circle
                  cx="0"
                  cy="0"
                  r="24"
                  fill="url(#hibiscusThroatGrad)"
                  style={{
                    transformOrigin: "0px 0px",
                    transform: visible ? "scale(1)" : "scale(0.15)",
                    opacity: visible ? 1 : 0,
                    transition: "transform 0.75s ease 1.92s, opacity 0.6s ease 1.82s"
                  }}
                />

                <path
                  d="M 0,0 Q 14,-28 44,-58"
                  fill="none"
                  stroke="url(#hibiscusStamenGrad)"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  style={{
                    strokeDasharray: 82,
                    strokeDashoffset: visible ? 0 : 82,
                    transition: "stroke-dashoffset 0.85s ease-out 2.2s"
                  }}
                />

                {STAMEN_ANTHERS.map((a, idx) => (
                  <g key={`anther-${idx}`}>
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={a.x + a.dx}
                      y2={a.y + a.dy}
                      stroke="rgba(254, 240, 138, 0.82)"
                      strokeWidth="0.85"
                      strokeLinecap="round"
                      style={{
                        opacity: visible ? 1 : 0,
                        transition: `opacity 0.3s ease ${a.d}`
                      }}
                    />
                    <circle
                      cx={a.x + a.dx}
                      cy={a.y + a.dy}
                      r="1.95"
                      fill="#fde047"
                      style={{
                        transformBox: "fill-box",
                        transformOrigin: "50% 50%",
                        transform: visible ? "scale(1)" : "scale(0)",
                        opacity: visible ? 1 : 0,
                        transition: `transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) ${a.d}, opacity 0.3s ease ${a.d}`
                      }}
                    />
                  </g>
                ))}

                {STIGMA_PADS.map((st, idx) => (
                  <circle
                    key={`stigma-${idx}`}
                    cx={st.cx}
                    cy={st.cy}
                    r={st.r}
                    fill="#dc2626"
                    stroke="#fed7aa"
                    strokeWidth="0.6"
                    style={{
                      transformBox: "fill-box",
                      transformOrigin: "50% 50%",
                      transform: visible ? "scale(1)" : "scale(0)",
                      opacity: visible ? 1 : 0,
                      transition: `transform 0.42s cubic-bezier(0.34, 1.56, 0.64, 1) ${st.d}, opacity 0.3s ease ${st.d}`
                    }}
                  />
                ))}

                {[
                  { cx: -60, cy: -58, r: 1.7 },
                  { cx: 66, cy: -52, r: 1.6 },
                  { cx: -68, cy: 14, r: 1.4 },
                  { cx: 62, cy: 26, r: 1.6 }
                ].map((sp, idx) => (
                  <circle
                    key={`spark-${idx}`}
                    cx={sp.cx}
                    cy={sp.cy}
                    r={sp.r}
                    fill="#fde68a"
                    className={visible ? "bloom-sparkle" : ""}
                    style={{
                      transformBox: "fill-box",
                      transformOrigin: "50% 50%",
                      opacity: 0,
                      animationDelay: `${3.1 + idx * 0.45}s`
                    }}
                  />
                ))}
              </g>
            </g>
          </g>
        </svg>
      </div>

      <p style={{
        margin: "6px 0 0 0",
        maxWidth: "320px",
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        fontSize: "12px",
        lineHeight: "1.6",
        textAlign: "center",
        color: visible ? "rgba(254, 243, 199, 0.88)" : "rgba(255, 255, 255, 0)",
        transform: visible ? "translateY(0)" : "translateY(10px)",
        transition: "opacity 0.9s ease 2.4s, color 0.9s ease 2.4s, transform 0.9s ease 2.4s",
        letterSpacing: "0.2px"
      }}>
        “A bud reaches its full beauty when it blossoms into a flower.”
      </p>
    </div>
  );
}

// --- UNIFY MAIN CATEGORY & GENERAL CHEST NUMBERS FOR EACH STUDENT ---
function buildUnifiedStudents(studentsList) {
  const dedupMap = new Map();
  studentsList.forEach((s) => {
    const chest = String(s.chestNumber ?? "").trim();
    if (!chest) return;
    const prev = dedupMap.get(chest);
    const isMain = String(s.category ?? "").trim().toLowerCase() !== "general";
    const prevIsMain = prev ? String(prev.category ?? "").trim().toLowerCase() !== "general" : false;
    if (!prev || (isMain && !prevIsMain) || (isMain === prevIsMain && !prev.linkedChest && s.linkedChest)) {
      dedupMap.set(chest, {
        ...s,
        chestNumber: chest,
        category: String(s.category ?? "").trim(),
        name: String(s.name ?? "").trim(),
        team: canonicalizeTeamName(s.team),
        linkedChest: s.linkedChest !== undefined && s.linkedChest !== null ? String(s.linkedChest).trim() : ""
      });
    }
  });

  const cleanList = Array.from(dedupMap.values());
  const mainRows = [];
  const generalRows = [];

  cleanList.forEach((s) => {
    if (s.category.toLowerCase() === "general") {
      generalRows.push(s);
    } else {
      mainRows.push(s);
    }
  });

  mainRows.sort((a, b) => a.chestNumber.localeCompare(b.chestNumber, undefined, { numeric: true }));

  const unifiedList = [];
  const mainByChest = new Map();
  const mainByNameTeam = new Map();
  const chestToUnified = new Map();

  mainRows.forEach((m) => {
    const profile = {
      ...m,
      mainChest: m.chestNumber,
      generalChests: [],
      allChests: [m.chestNumber],
      isUnlinkedGeneral: false
    };
    unifiedList.push(profile);
    mainByChest.set(m.chestNumber, profile);
    chestToUnified.set(m.chestNumber, profile);

    const key = `${normalizeKey(m.name)}||${normalizeKey(m.team)}`;
    if (!mainByNameTeam.has(key)) mainByNameTeam.set(key, []);
    mainByNameTeam.get(key).push(profile);
  });

  const generalStatusList = [];
  const unlinkedGeneralList = [];
  const manualLinkedList = [];

  generalRows.forEach((g) => {
    const explicit = String(g.linkedChest ?? "").trim();
    const key = `${normalizeKey(g.name)}||${normalizeKey(g.team)}`;
    const nameMatches = mainByNameTeam.get(key) || [];

    let target = null;
    let status = "unlinked";

    if (explicit && mainByChest.has(explicit)) {
      target = mainByChest.get(explicit);
      status = "manual";
    } else if (nameMatches.length === 1) {
      target = nameMatches[0];
      status = "auto";
    } else if (nameMatches.length > 1) {
      status = "ambiguous";
    }

    if (target) {
      if (!target.generalChests.includes(g.chestNumber)) {
        target.generalChests.push(g.chestNumber);
        target.allChests.push(g.chestNumber);
      }
      chestToUnified.set(g.chestNumber, target);

      const statusObj = { ...g, status, linkedTo: target, candidates: nameMatches };
      generalStatusList.push(statusObj);
      if (status === "manual") manualLinkedList.push(statusObj);
    } else {
      const standalone = {
        ...g,
        mainChest: g.chestNumber,
        generalChests: [g.chestNumber],
        allChests: [g.chestNumber],
        isUnlinkedGeneral: true
      };
      unifiedList.push(standalone);
      chestToUnified.set(g.chestNumber, standalone);

      const statusObj = { ...g, status, linkedTo: null, candidates: nameMatches };
      generalStatusList.push(statusObj);
      unlinkedGeneralList.push(statusObj);
    }
  });

  return { unifiedList, mainRows, generalStatusList, unlinkedGeneralList, manualLinkedList, chestToUnified };
}

// --- ANIMATED COUNT-UP NUMBER + SWEEPING ACCENT LINE ---
function StatCounter({ target, suffix, label, started, fullWidth, delay = 0 }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!started) {
      setCount(0);
      return;
    }

    let rafId = null;
    const duration = 1500;
    const startTimer = setTimeout(() => {
      const startTime = performance.now();
      const animate = (now) => {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        setCount(Math.round(eased * target));
        if (progress < 1) {
          rafId = window.requestAnimationFrame(animate);
        } else {
          setCount(target);
        }
      };
      rafId = window.requestAnimationFrame(animate);
    }, delay);

    return () => {
      clearTimeout(startTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [started, target, delay]);

  return (
    <div style={{
      gridColumn: fullWidth ? "1 / -1" : "auto",
      width: fullWidth ? "100%" : "auto",
      maxWidth: fullWidth ? "260px" : "none",
      margin: fullWidth ? "0 auto" : "0",
      boxSizing: "border-box",
      background: "rgba(255, 255, 255, 0.05)",
      border: "1px solid rgba(255, 255, 255, 0.12)",
      backdropFilter: "blur(8px)",
      WebkitBackdropFilter: "blur(8px)",
      borderRadius: "18px",
      padding: "20px 14px",
      textAlign: "center",
      boxShadow: "0 8px 24px rgba(0, 0, 0, 0.25)",
      opacity: started ? 1 : 0,
      transform: started ? "translateY(0)" : "translateY(14px)",
      transition: `opacity 0.55s ease ${delay}ms, transform 0.55s cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`
    }}>
      <div style={{
        fontFamily: "'Quantico', sans-serif",
        fontSize: "clamp(32px, 8.5vw, 42px)",
        fontWeight: "700",
        color: "#fb923c",
        lineHeight: 1.1,
        textShadow: "0 0 16px rgba(234, 88, 12, 0.35)"
      }}>
        {count}{suffix}
      </div>
      <div style={{
        fontSize: "12px",
        color: "rgba(255, 255, 255, 0.8)",
        marginTop: "6px",
        letterSpacing: "1.6px",
        textTransform: "uppercase",
        fontWeight: "600"
      }}>
        {label}
      </div>
      <div style={{
        height: "2.5px",
        width: "68%",
        margin: "12px auto 0 auto",
        borderRadius: "999px",
        background: "rgba(255, 255, 255, 0.08)",
        overflow: "hidden"
      }}>
        <div style={{
          height: "100%",
          width: "100%",
          background: "linear-gradient(90deg, #ea580c 0%, #fbbf24 65%, #fef3c7 100%)",
          transformOrigin: "left center",
          transform: started ? "scaleX(1)" : "scaleX(0)",
          transition: `transform 1.5s cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`
        }} />
      </div>
    </div>
  );
}

export default function App() {
  // Navigation & Menu States
  const [activePage, setActivePage] = useState("home"); // 'home' | 'leaderboard' | 'results' | 'points'
  const [adminRole, setAdminRole] = useState(null); // null | 'master' | 'entry'
  const [adminTab, setAdminTab] = useState("leaderboard"); // 'leaderboard' | 'results' | 'registration' | 'print'
  const [menuOpen, setMenuOpen] = useState(false);

  // Hero logo fallback state
  const [roundLogoFailed, setRoundLogoFailed] = useState(false);

  // Scroll Reveal & Theme Song States
  const [bloomVisible, setBloomVisible] = useState(false);
  const [bloomKey, setBloomKey] = useState(0);
  const [statsVisible, setStatsVisible] = useState(false);
  const [datesVisible, setDatesVisible] = useState(false);
  const [isPlayingSong, setIsPlayingSong] = useState(false);
  const [showSongButton, setShowSongButton] = useState(false);

  const aboutRef = useRef(null);
  const firstArabicRef = useRef(null);
  const bloomRef = useRef(null);
  const statsRef = useRef(null);
  const datesRef = useRef(null);
  const audioRef = useRef(null);
  const phraseRefs = useRef([]);
  const quoteBoxRefs = useRef([]);

  // Public Results Feed States (Live + Search + Category + Accordion)
  const [publicResultSearch, setPublicResultSearch] = useState("");
  const [publicResultCat, setPublicResultCat] = useState("All");
  const [expandedPublicResult, setExpandedPublicResult] = useState(null);

  // Individual Points States
  const [chestNumber, setChestNumber] = useState("");
  const [displayPoint, setDisplayPoint] = useState(null);
  const [showScanner, setShowScanner] = useState(false);

  const [isDarkMode, setIsDarkMode] = useState(false);

  const [leaderboard, setLeaderboard] = useState([]);
  const [publicLeaderboard, setPublicLeaderboard] = useState([]);
  const [leaderboardTitle, setLeaderboardTitle] = useState("");
  const [adminTitleInput, setAdminTitleInput] = useState("");

  const [isLeaderboardVisible, setIsLeaderboardVisible] = useState(true);

  const [allStudents, setAllStudents] = useState([]);
  const [allParticipants, setAllParticipants] = useState([]);
  const [allResults, setAllResults] = useState([]);

  const [categorizedEvents, setCategorizedEvents] = useState({
    "Nova": [], "Viva": [], "Alta": [], "Magna": [], "General": []
  });

  const [bulkData, setBulkData] = useState("");
  const [bulkEventCat, setBulkEventCat] = useState("Nova");
  const [bulkEventsData, setBulkEventsData] = useState("");
  const [linkDrafts, setLinkDrafts] = useState({});

  // Add / Edit Result States
  const [resCat, setResCat] = useState("Nova");
  const [resEvent, setResEvent] = useState("");
  const [resNumber, setResNumber] = useState("");
  const [eventType, setEventType] = useState("Stage");
  const [isGroupEvent, setIsGroupEvent] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [editingResultId, setEditingResultId] = useState(null);
  const [originalEditEvent, setOriginalEditEvent] = useState("");
  const [originalEditCreatedAt, setOriginalEditCreatedAt] = useState(null);
  const [resultSearchTerm, setResultSearchTerm] = useState("");

  const [printCategory, setPrintCategory] = useState("Nova");

  const [firstWinners, setFirstWinners] = useState([{ chest: "", points: 5, grade: "A" }]);
  const [secondWinners, setSecondWinners] = useState([{ chest: "", points: 3, grade: "A" }]);
  const [thirdWinners, setThirdWinners] = useState([{ chest: "", points: 1, grade: "B" }]);
  const [otherParticipants, setOtherParticipants] = useState([]);

  // Kala Prathibha & Sarga Prathibha States
  const [topStudentsCat, setTopStudentsCat] = useState("All");
  const [championTab, setChampionTab] = useState("kala");
  const [expandedTopStudent, setExpandedTopStudent] = useState(null);

  // Custom Team Points States
  const [customTeam, setCustomTeam] = useState("");
  const [customPoints, setCustomPoints] = useState("");
  const [customReason, setCustomReason] = useState("");

  const showAdmin = adminRole !== null;
  const isMaster = adminRole === "master";
  const isEntry = adminRole === "entry";
  const isHomeView = !showAdmin && activePage === "home";
  const isPointsPage = !showAdmin && activePage === "points";
  const isTwilightPublicPage = !showAdmin && (activePage === "leaderboard" || activePage === "results" || activePage === "points");

  // Memoized unified student mapping (Main Chest + General Chest)
  const {
    unifiedList,
    mainRows,
    generalStatusList,
    unlinkedGeneralList,
    manualLinkedList,
    chestToUnified
  } = useMemo(() => buildUnifiedStudents(allStudents), [allStudents]);

  // Deduplicated canonical Title Case team list (removes lowercase duplicates)
  const uniqueTeams = useMemo(() => {
    const seen = new Map();
    [
      ...DEFAULT_TEAMS,
      ...allStudents.map((s) => s.team),
      ...allParticipants.map((p) => p.team)
    ].forEach((t) => {
      const canon = canonicalizeTeamName(t);
      if (!canon) return;
      const key = canon.toLowerCase();
      if (!seen.has(key)) seen.set(key, canon);
    });
    return Array.from(seen.values());
  }, [allStudents, allParticipants]);

  // Master Admin Bottom Overview Statistics (Students, General Chests, Events, Results)
  const adminStats = useMemo(() => {
    const eventsByCat = {};
    let totalEvents = 0;
    CATEGORIES.forEach((cat) => {
      const count = categorizedEvents[cat]?.length || 0;
      eventsByCat[cat] = count;
      totalEvents += count;
    });

    const studentsByCat = { Nova: 0, Viva: 0, Alta: 0, Magna: 0, General: generalStatusList.length };
    let otherCategoryStudents = 0;
    mainRows.forEach((m) => {
      const matched = CATEGORIES.slice(0, 4).find(
        (c) => c.toLowerCase() === String(m.category ?? "").trim().toLowerCase()
      );
      if (matched) studentsByCat[matched] += 1;
      else otherCategoryStudents += 1;
    });

    const studentsByTeam = {};
    uniqueTeams.forEach((t) => {
      studentsByTeam[t] = 0;
    });
    mainRows.forEach((m) => {
      const t = canonicalizeTeamName(m.team);
      if (t) studentsByTeam[t] = (studentsByTeam[t] || 0) + 1;
    });

    const uniqueChestEntries = mainRows.length + generalStatusList.length;
    const duplicateDbRows = Math.max(0, allStudents.length - uniqueChestEntries);
    const linkedGeneralCount = generalStatusList.length - unlinkedGeneralList.length;

    return {
      totalEvents,
      eventsByCat,
      studentsByCat,
      otherCategoryStudents,
      studentsByTeam,
      uniqueChestEntries,
      duplicateDbRows,
      linkedGeneralCount
    };
  }, [allStudents, mainRows, generalStatusList, unlinkedGeneralList, categorizedEvents, uniqueTeams]);

  // Live filtered & newest-first public results feed
  const publicResultsList = useMemo(() => {
    const q = publicResultSearch.trim().toLowerCase();
    const catLower = publicResultCat.trim().toLowerCase();

    return allResults
      .filter((r) => {
        const rCat = String(r.category ?? "").trim().toLowerCase();
        if (catLower !== "all" && rCat !== catLower) return false;
        if (!q) return true;
        return (
          String(r.event ?? "").toLowerCase().includes(q) ||
          rCat.includes(q) ||
          String(r.resultNumber ?? "").toLowerCase().includes(q) ||
          String(r.first ?? "").toLowerCase().includes(q) ||
          String(r.second ?? "").toLowerCase().includes(q) ||
          String(r.third ?? "").toLowerCase().includes(q) ||
          (r.isGroupEvent ? "group" : "individual").includes(q) ||
          String(r.eventType ?? "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const numA = parseInt(a.resultNumber, 10);
        const numB = parseInt(b.resultNumber, 10);
        const validA = !isNaN(numA);
        const validB = !isNaN(numB);
        if (validA && validB && numA !== numB) return numB - numA;
        if (validA && !validB) return -1;
        if (!validA && validB) return 1;
        const timeA = Number(a.createdAt) || 0;
        const timeB = Number(b.createdAt) || 0;
        if (timeA !== timeB) return timeB - timeA;
        return String(a.event ?? "").localeCompare(String(b.event ?? ""));
      });
  }, [allResults, publicResultSearch, publicResultCat]);

  // Scroll-Linked Line-by-Line Illumination + Theme Song + Stats Count-Up + Blooming Flower + Dates
  useEffect(() => {
    if (!isHomeView) {
      setShowSongButton(false);
      return;
    }

    let ticking = false;

    const updateScrollEffects = () => {
      const vh = window.innerHeight;

      if (firstArabicRef.current) {
        const rect = firstArabicRef.current.getBoundingClientRect();
        setShowSongButton(rect.top <= vh * 0.78);
      } else {
        setShowSongButton(false);
      }

      if (statsRef.current) {
        const rect = statsRef.current.getBoundingClientRect();
        if (rect.top <= vh * 0.88) {
          setStatsVisible(true);
        } else if (rect.top > vh * 1.05) {
          setStatsVisible(false);
        }
      }

      const startY = vh * 0.88;
      const endY = vh * 0.50;
      const range = Math.max(1, startY - endY);

      phraseRefs.current.forEach((el) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const progress = Math.min(1, Math.max(0, (startY - rect.top) / range));
        const alpha = 0.24 + progress * 0.76;
        el.style.color = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
      });

      quoteBoxRefs.current.forEach((el) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const progress = Math.min(1, Math.max(0, (startY - rect.top) / range));
        el.style.opacity = (0.28 + progress * 0.72).toFixed(3);
      });

      ticking = false;
    };

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScrollEffects);
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    updateScrollEffects();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (entry.target === bloomRef.current) setBloomVisible(true);
            if (entry.target === datesRef.current) setDatesVisible(true);
          }
        });
      },
      { threshold: 0.15 }
    );

    if (bloomRef.current) observer.observe(bloomRef.current);
    if (datesRef.current) observer.observe(datesRef.current);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      observer.disconnect();
    };
  }, [isHomeView]);

  const replayBloom = () => {
    setBloomVisible(false);
    setBloomKey((k) => k + 1);
    setTimeout(() => setBloomVisible(true), 80);
  };

  const toggleThemeSong = () => {
    if (!audioRef.current) {
      audioRef.current = new Audio("/theme-song.mp3");
      audioRef.current.loop = true;
      audioRef.current.onended = () => setIsPlayingSong(false);
    }
    if (isPlayingSong) {
      audioRef.current.pause();
      setIsPlayingSong(false);
    } else {
      audioRef.current.play()
        .then(() => setIsPlayingSong(true))
        .catch(() => {
          setIsPlayingSong(false);
          alert("🎵 Theme Song ഉടൻ വരുന്നു! (public ഫോൾഡറിൽ theme-song.mp3 അപ്‌ലോഡ് ചെയ്യുക)");
        });
    }
  };

  const resetAddForm = () => {
    setIsEditing(false);
    setEditingResultId(null);
    setOriginalEditEvent("");
    setOriginalEditCreatedAt(null);
    setResEvent("");
    setResNumber("");
    setEventType("Stage");
    setIsGroupEvent(false);
    setFirstWinners([{ chest: "", points: 5, grade: "A" }]);
    setSecondWinners([{ chest: "", points: 3, grade: "A" }]);
    setThirdWinners([{ chest: "", points: 1, grade: "B" }]);
    setOtherParticipants([]);
  };

  const closeAdminPanel = () => {
    setAdminRole(null);
    setExpandedTopStudent(null);
    setMenuOpen(false);
    resetAddForm();
  };

  const navigateTo = (page) => {
    setActivePage(page);
    closeAdminPanel();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const switchAdminTab = (tab) => {
    if (!isMaster) return;
    setAdminTab(tab);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const fetchData = async () => {
    try {
      const evtSnap = await getDocs(collection(db, "events"));
      const eventsObj = { "Nova": [], "Viva": [], "Alta": [], "Magna": [], "General": [] };
      evtSnap.forEach(d => {
        const data = d.data();
        const catKey = CATEGORIES.find(
          c => c.toLowerCase() === String(data.category ?? "").trim().toLowerCase()
        );
        if (catKey && data.eventName) eventsObj[catKey].push(data.eventName);
      });
      setCategorizedEvents(eventsObj);

      const stuSnap = await getDocs(collection(db, "students"));
      const studentsData = [];
      stuSnap.forEach(d => {
        const raw = d.data();
        studentsData.push({
          id: d.id,
          ...raw,
          team: canonicalizeTeamName(raw.team)
        });
      });
      setAllStudents(studentsData);

      const querySnapshot = await getDocs(collection(db, "participants"));
      const teams = {};
      const pData = [];
      querySnapshot.forEach((d) => {
        const data = d.data();
        const canonTeam = canonicalizeTeamName(data.team);
        pData.push({ ...data, team: canonTeam });
        if (canonTeam) {
          teams[canonTeam] = (teams[canonTeam] || 0) + (Number(data.points) || 0);
        }
      });
      setAllParticipants(pData);

      const sorted = Object.keys(teams).map(t => ({ team: t, score: teams[t] })).sort((a, b) => b.score - a.score);
      setLeaderboard(sorted);

      const resSnap = await getDocs(collection(db, "results"));
      const resultsData = [];
      resSnap.forEach(d => resultsData.push({ id: d.id, ...d.data() }));
      setAllResults(sortResultsAscending(resultsData));
    } catch (e) {
      console.log("Error fetching data:", e);
    }
  };

  useEffect(() => {
    fetchData();

    const unsubConfig = onSnapshot(doc(db, "settings", "config"), (docSnapshot) => {
      if (docSnapshot.exists()) {
        const data = docSnapshot.data();
        setIsLeaderboardVisible(data.showLeaderboard);
        setPublicLeaderboard(mergeScoresByTeam(data.publishedScores || []));
        setLeaderboardTitle(data.leaderboardTitle || "");
        setAdminTitleInput(prev => prev || data.leaderboardTitle || "");
      } else {
        setDoc(doc(db, "settings", "config"), { showLeaderboard: true, publishedScores: [], leaderboardTitle: "" });
      }
    }, (e) => console.log("Config snapshot error:", e));

    // Real-time listener so newly uploaded results appear automatically
    const unsubResults = onSnapshot(collection(db, "results"), (resSnap) => {
      const resultsData = [];
      resSnap.forEach(d => resultsData.push({ id: d.id, ...d.data() }));
      setAllResults(sortResultsAscending(resultsData));
    }, (e) => console.log("Results snapshot error:", e));

    return () => {
      unsubConfig();
      unsubResults();
    };
  }, []);

  const filteredResults = allResults.filter(r =>
    String(r.event ?? "").toLowerCase().includes(resultSearchTerm.toLowerCase()) ||
    String(r.category ?? "").toLowerCase().includes(resultSearchTerm.toLowerCase()) ||
    (r.resultNumber && r.resultNumber.toString().includes(resultSearchTerm))
  );

  const printResultsList = allResults.filter(
    r => String(r.category ?? "").trim().toLowerCase() === printCategory.toLowerCase()
  );

  const findStudentForCategory = (chest, targetCat) => {
    const clean = String(chest ?? "").trim();
    if (!clean) return null;
    const catLower = String(targetCat ?? "").trim().toLowerCase();
    return (
      allStudents.find(
        st =>
          String(st.chestNumber ?? "").trim() === clean &&
          String(st.category ?? "").trim().toLowerCase() === catLower
      ) ||
      allStudents.find(st => String(st.chestNumber ?? "").trim() === clean) ||
      null
    );
  };

  const formatPrintWinner = (winnersArray) => {
    if (!winnersArray || winnersArray.length === 0) return "-";
    const validWinners = winnersArray.filter(w => String(w.chest ?? "").trim() !== "");
    if (validWinners.length === 0) return "-";
    return validWinners.map(w => {
      const s = findStudentForCategory(w.chest, printCategory);
      const gradeStr = w.grade ? ` [Grade: ${w.grade}]` : "";
      return s ? `${s.name} (Chest: ${w.chest})${gradeStr} - ${w.points} Pts` : `Chest: ${w.chest}${gradeStr} - ${w.points} Pts`;
    }).join(" | ");
  };

  // Case-insensitive & whitespace-safe category filter for Champions
  const filteredChampionStudents = topStudentsCat === "All"
    ? unifiedList
    : unifiedList.filter(
        s => String(s.category ?? "").trim().toLowerCase() === topStudentsCat.trim().toLowerCase()
      );

  // --- KALA PRATHIBHA (Main + linked General individual events; Stage A or A+ required) ---
  const kalaPrathibhaList = filteredChampionStudents
    .map(s => {
      const chestSet = new Set(s.allChests);
      let totalPoints = 0;
      let hasStageAGrade = false;
      let details = [];
      allParticipants.forEach(p => {
        const pChest = String(p.chestNumber ?? "").trim();
        if (chestSet.has(pChest) && !isGroupFlag(p.isGroup)) {
          const pts = Number(p.points) || 0;
          const pType = String(p.eventType ?? "").trim().toLowerCase();
          const pGrade = String(p.grade ?? "").trim().toUpperCase();
          totalPoints += pts;
          if (pType === "stage" && (pGrade === "A+" || pGrade === "A")) {
            hasStageAGrade = true;
          }
          details.push({
            event: p.event || "Individual Event",
            points: pts,
            grade: pGrade,
            eventType: p.eventType || "Stage",
            eventCat: String(p.category ?? "").trim(),
            chestNumber: pChest
          });
        }
      });
      return { ...s, totalPoints, hasStageAGrade, details };
    })
    .filter(s => s.totalPoints > 0 && s.hasStageAGrade)
    .sort((a, b) => b.totalPoints - a.totalPoints)
    .slice(0, 3);

  // --- SARGA PRATHIBHA (Main + linked General Off-Stage individual events) ---
  const sargaPrathibhaList = filteredChampionStudents
    .map(s => {
      const chestSet = new Set(s.allChests);
      let totalPoints = 0;
      let details = [];
      allParticipants.forEach(p => {
        const pChest = String(p.chestNumber ?? "").trim();
        const pType = String(p.eventType ?? "").trim().toLowerCase().replace(/[\s_-]+/g, "");
        if (chestSet.has(pChest) && !isGroupFlag(p.isGroup) && pType === "offstage") {
          const pts = Number(p.points) || 0;
          totalPoints += pts;
          details.push({
            event: p.event || "Off-Stage Event",
            points: pts,
            grade: String(p.grade ?? "").trim().toUpperCase(),
            eventType: "Off-Stage",
            eventCat: String(p.category ?? "").trim(),
            chestNumber: pChest
          });
        }
      });
      return { ...s, totalPoints, details };
    })
    .filter(s => s.totalPoints > 0)
    .sort((a, b) => b.totalPoints - a.totalPoints)
    .slice(0, 3);

  const activeChampionList = championTab === "kala" ? kalaPrathibhaList : sargaPrathibhaList;

  // --- SINGLE LOGIN HANDLER FOR BOTH PANELS ---
  const handleAdminLogin = () => {
    setMenuOpen(false);
    if (showAdmin) {
      closeAdminPanel();
      return;
    }
    const password = window.prompt("Enter Admin / Data Entry Password:");
    if (password === ADMIN_PASS) {
      setAdminRole("master");
      setAdminTab("leaderboard");
      setExpandedTopStudent(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (password === ENTRY_PASS) {
      setAdminRole("entry");
      setAdminTab("results");
      setExpandedTopStudent(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (password !== null) {
      alert("Incorrect Password! ❌");
    }
  };

  const handlePublishLeaderboard = async () => {
    if (!window.confirm("ഇപ്പോഴത്തെ ലൈവ് സ്കോറുകൾ പബ്ലിക് ലീഡർബോർഡിൽ പബ്ലിഷ് ചെയ്യണോ?")) return;
    try {
      await setDoc(doc(db, "settings", "config"), {
        showLeaderboard: isLeaderboardVisible,
        publishedScores: mergeScoresByTeam(leaderboard),
        leaderboardTitle: adminTitleInput
      }, { merge: true });
      alert("Public Leaderboard Updated Successfully! ✅");
    } catch (e) { alert("Error: " + e.message); }
  };

  const handleClearPointsOnly = async () => {
    if (!window.confirm("⚠️ Warning! Delete ONLY results and points? (Students & events remain safe)")) return;
    const pass = window.prompt("Enter Master Admin Password to confirm deletion:");
    if (pass !== ADMIN_PASS) return alert("Incorrect Password! ❌");
    try {
      for (const col of ["results", "participants"]) {
        const snap = await getDocs(collection(db, col));
        await Promise.all(snap.docs.map(d => deleteDoc(doc(db, col, d.id))));
      }
      await setDoc(doc(db, "settings", "config"), { showLeaderboard: isLeaderboardVisible, publishedScores: [], leaderboardTitle: "" }, { merge: true });
      alert("Results and points deleted!");
      setLeaderboard([]); setPublicLeaderboard([]); setAllParticipants([]); setAllResults([]); setDisplayPoint(null); setExpandedPublicResult(null);
      fetchData();
    } catch (e) { alert("Error: " + e.message); }
  };

  const handleResetDatabase = async () => {
    if (!window.confirm("⚠️ Warning! Delete ALL data including students and events?")) return;
    const pass = window.prompt("Enter Master Admin Password to confirm complete deletion:");
    if (pass !== ADMIN_PASS) return alert("Incorrect Password! ❌");
    try {
      for (const col of ["students", "results", "participants", "events"]) {
        const snap = await getDocs(collection(db, col));
        await Promise.all(snap.docs.map(d => deleteDoc(doc(db, col, d.id))));
      }
      await setDoc(doc(db, "settings", "config"), { showLeaderboard: isLeaderboardVisible, publishedScores: [], leaderboardTitle: "" }, { merge: true });
      alert("All data deleted!");
      setAllStudents([]); setLeaderboard([]); setPublicLeaderboard([]); setAllParticipants([]); setAllResults([]); setDisplayPoint(null); setExpandedPublicResult(null);
      fetchData();
    } catch (e) { alert("Error: " + e.message); }
  };

  const handleClearEvents = async () => {
    if (!window.confirm("⚠️ Delete all previously added events?")) return;
    const pass = window.prompt("Enter Master Admin Password to confirm deletion:");
    if (pass !== ADMIN_PASS) return alert("Incorrect Password! ❌");
    try {
      const snap = await getDocs(collection(db, "events"));
      await Promise.all(snap.docs.map(d => deleteDoc(doc(db, "events", d.id))));
      alert("All events deleted!");
      fetchData();
    } catch (e) { alert("Error: " + e.message); }
  };

  const handleBulkAddEvents = async () => {
    if (!bulkEventsData.trim()) return alert("Please enter event names!");
    try {
      const lines = bulkEventsData.split(/[\n,]+/);
      const addPromises = [];
      let count = 0;
      for (let line of lines) {
        const eName = line.trim();
        if (eName === "") continue;
        addPromises.push(addDoc(collection(db, "events"), { category: bulkEventCat, eventName: eName }));
        count++;
      }
      await Promise.all(addPromises);
      setBulkEventsData("");
      await fetchData();
      alert(`${count} events added successfully!`);
    } catch (e) { alert("Error: " + e.message); }
  };

  const handleBulkRegister = async () => {
    if (!bulkData.trim()) return alert("Please enter student details!");
    try {
      const lines = bulkData.split('\n');
      const addPromises = [];
      let count = 0;
      for (let line of lines) {
        const parts = line.split(',');
        if (parts.length >= 4 && parts[0].trim() !== "") {
          const docData = {
            chestNumber: parts[0].trim(),
            name: parts[1].trim(),
            category: parts[2].trim(),
            team: canonicalizeTeamName(parts[3])
          };
          if (parts[4] && parts[4].trim() !== "") {
            docData.linkedChest = parts[4].trim();
          }
          addPromises.push(addDoc(collection(db, "students"), docData));
          count++;
        }
      }
      await Promise.all(addPromises);
      setBulkData("");
      await fetchData();
      alert(`${count} students successfully registered! ✅`);
    } catch (e) { alert("Error: " + e.message); }
  };

  const handleLinkGeneralStudent = async (generalDocId, targetMainChest) => {
    if (!generalDocId) return;
    const cleanTarget = String(targetMainChest ?? "").trim();
    try {
      await setDoc(doc(db, "students", generalDocId), { linkedChest: cleanTarget }, { merge: true });
      alert(cleanTarget ? `Successfully linked to Chest #${cleanTarget}! ✅` : "Link removed!");
      setLinkDrafts(prev => ({ ...prev, [generalDocId]: "" }));
      await fetchData();
    } catch (e) {
      alert("Error: " + e.message);
    }
  };

  const handlePointSearch = async (searchNumber = chestNumber) => {
    const cleanNum = String(searchNumber ?? "").trim();
    if (!cleanNum) return alert("Please enter a Chest Number!");
    try {
      const unified = chestToUnified.get(cleanNum);
      const targetChests = unified ? unified.allChests.slice(0, 30) : [cleanNum];

      const q = targetChests.length === 1
        ? query(collection(db, "participants"), where("chestNumber", "==", targetChests[0]))
        : query(collection(db, "participants"), where("chestNumber", "in", targetChests));

      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        let totalPoints = 0;
        let studentName = unified ? unified.name : "";
        let studentTeam = unified ? canonicalizeTeamName(unified.team) : "";
        let details = [];

        querySnapshot.forEach((d) => {
          const data = d.data();
          if (!studentName) studentName = data.name;
          if (!studentTeam) studentTeam = canonicalizeTeamName(data.team);
          const isGrp = isGroupFlag(data.isGroup);
          const pts = Number(data.points) || 0;
          if (isGrp) {
            details.push({
              event: data.event || "Group Event",
              points: pts,
              grade: data.grade || "",
              eventType: data.eventType || "",
              eventCat: String(data.category ?? "").trim(),
              chestNumber: String(data.chestNumber ?? "").trim(),
              isGroup: true
            });
          } else {
            totalPoints += pts;
            details.push({
              event: data.event || "Individual Event",
              points: pts,
              grade: data.grade || "",
              eventType: data.eventType || "",
              eventCat: String(data.category ?? "").trim(),
              chestNumber: String(data.chestNumber ?? "").trim(),
              isGroup: false
            });
          }
        });

        setDisplayPoint({
          name: studentName,
          team: studentTeam,
          category: unified ? unified.category : "",
          mainChest: unified ? unified.mainChest : cleanNum,
          generalChests: unified && !unified.isUnlinkedGeneral ? unified.generalChests : [],
          points: totalPoints,
          details
        });
      } else {
        setDisplayPoint("Not Found");
      }
    } catch (e) {
      alert("Error: " + e.message);
    }
  };

  const handleAddCustomPoints = async () => {
    if (!customTeam || !customPoints) return alert("Please select a team and enter points.");
    const canonTeam = canonicalizeTeamName(customTeam);
    if (!window.confirm(`${canonTeam}-ന് ${customPoints} പോയിന്റ് ചേർക്കണോ?`)) return;
    try {
      await addDoc(collection(db, "participants"), {
        chestNumber: "",
        name: "Custom / Team Points",
        team: canonTeam,
        category: "Custom",
        points: Number(customPoints),
        event: customReason || "Custom Bonus",
        isGroup: true
      });
      alert(`Successfully added ${customPoints} points to ${canonTeam}! ✅`);
      setCustomTeam(""); setCustomPoints(""); setCustomReason("");
      fetchData();
    } catch (e) { alert("Error: " + e.message); }
  };

  const handleEditClick = async (res) => {
    setIsEditing(true);
    setEditingResultId(res.id);
    setOriginalEditEvent(res.event);
    setOriginalEditCreatedAt(res.createdAt || null);
    setResCat(res.category);
    setResEvent(res.event);
    setResNumber(res.resultNumber || "");
    setEventType(res.eventType || "Stage");
    setIsGroupEvent(Boolean(res.isGroupEvent));

    if (res.rawWinners) {
      setFirstWinners(res.rawWinners.first?.length > 0 ? res.rawWinners.first : [{ chest: "", points: 5, grade: "A" }]);
      setSecondWinners(res.rawWinners.second?.length > 0 ? res.rawWinners.second : [{ chest: "", points: 3, grade: "A" }]);
      setThirdWinners(res.rawWinners.third?.length > 0 ? res.rawWinners.third : [{ chest: "", points: 1, grade: "B" }]);
      setOtherParticipants(res.rawWinners.others || []);
    } else {
      setFirstWinners([{ chest: "", points: 5, grade: "A" }]);
      setSecondWinners([{ chest: "", points: 3, grade: "A" }]);
      setThirdWinners([{ chest: "", points: 1, grade: "B" }]);
      setOtherParticipants([]);
    }

    const el = document.getElementById('add-result-form');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDeleteResult = async () => {
    if (!window.confirm(`⚠️ "${originalEditEvent}" (${resCat}) എന്ന ഈ റിസൾട്ടും അതിന്റെ പോയിന്റുകളും മാത്രം ഡിലീറ്റ് ചെയ്യണോ?\n(മറ്റ് റിസൾട്ടുകളൊന്നും പോകില്ല)`)) return;
    try {
      await deleteDoc(doc(db, "results", editingResultId));
      const pQuery = query(collection(db, "participants"), where("event", "==", originalEditEvent));
      const pSnap = await getDocs(pQuery);
      const deletePromises = [];
      const resCatLower = String(resCat ?? "").trim().toLowerCase();
      pSnap.forEach(d => {
        const data = d.data();
        const dataCatLower = String(data.category ?? "").trim().toLowerCase();
        const studentInfo = findStudentForCategory(data.chestNumber, resCat);
        const stuCatLower = studentInfo ? String(studentInfo.category ?? "").trim().toLowerCase() : "";
        if (dataCatLower === resCatLower || (!dataCatLower && stuCatLower === resCatLower)) {
          deletePromises.push(deleteDoc(doc(db, "participants", d.id)));
        }
      });
      await Promise.all(deletePromises);
      alert("Result and points deleted successfully! 🗑️");
      resetAddForm();
      fetchData();
    } catch (e) { alert("Error: " + e.message); }
  };

  const updateWinner = (place, index, field, value) => {
    let newW;
    if (place === 1) { newW = [...firstWinners]; newW[index][field] = value; setFirstWinners(newW); }
    if (place === 2) { newW = [...secondWinners]; newW[index][field] = value; setSecondWinners(newW); }
    if (place === 3) { newW = [...thirdWinners]; newW[index][field] = value; setThirdWinners(newW); }
    if (place === 4) { newW = [...otherParticipants]; newW[index][field] = value; setOtherParticipants(newW); }
  };

  const addWinnerRow = (place) => {
    if (place === 1) setFirstWinners([...firstWinners, { chest: "", points: 5, grade: "A" }]);
    if (place === 2) setSecondWinners([...secondWinners, { chest: "", points: 3, grade: "A" }]);
    if (place === 3) setThirdWinners([...thirdWinners, { chest: "", points: 1, grade: "B" }]);
    if (place === 4) setOtherParticipants([...otherParticipants, { chest: "", points: 1, grade: "C" }]);
  };

  const removeWinnerRow = (place, index) => {
    if (place === 1) { const newW = [...firstWinners]; newW.splice(index, 1); setFirstWinners(newW); }
    if (place === 2) { const newW = [...secondWinners]; newW.splice(index, 1); setSecondWinners(newW); }
    if (place === 3) { const newW = [...thirdWinners]; newW.splice(index, 1); setThirdWinners(newW); }
    if (place === 4) { const newW = [...otherParticipants]; newW.splice(index, 1); setOtherParticipants(newW); }
  };

  const formatResultString = (winnersArray) => {
    return winnersArray
      .filter(w => String(w.chest ?? "").trim() !== "")
      .map(w => {
        const cleanChest = String(w.chest ?? "").trim();
        const student = findStudentForCategory(cleanChest, resCat);
        const gradeBadge = w.grade ? ` [Grade: ${w.grade}]` : "";
        return student ? `${cleanChest} - ${student.name} (${canonicalizeTeamName(student.team)})${gradeBadge}` : `${cleanChest}${gradeBadge}`;
      }).join(", ");
  };

  const handleAddResult = async () => {
    if (isSaving) return;

    const cleanEvent = resEvent.trim();
    const firstStr = formatResultString(firstWinners);
    const secondStr = formatResultString(secondWinners);
    const thirdStr = formatResultString(thirdWinners);

    if (!cleanEvent || !firstStr) return alert("Please provide complete details! 1st place is mandatory.");

    const allEntries = [...firstWinners, ...secondWinners, ...thirdWinners, ...otherParticipants].filter(w => String(w.chest ?? "").trim() !== "");
    const invalidEntries = allEntries.filter(w => !findStudentForCategory(w.chest, resCat));
    if (invalidEntries.length > 0) {
      return alert(`Invalid Chest Numbers (Not registered): ${invalidEntries.map(w => w.chest).join(", ")}`);
    }

    setIsSaving(true);
    try {
      const resCatLower = String(resCat ?? "").trim().toLowerCase();
      if (!isEditing) {
        const dupLocal = allResults.some(
          r =>
            String(r.category ?? "").trim().toLowerCase() === resCatLower &&
            String(r.event ?? "").trim().toLowerCase() === cleanEvent.toLowerCase()
        );
        const dupQuery = query(
          collection(db, "results"),
          where("category", "==", resCat),
          where("event", "==", cleanEvent)
        );
        const dupSnap = await getDocs(dupQuery);

        if (dupLocal || !dupSnap.empty) {
          alert(`⚠️ "${cleanEvent}" (${resCat}) എന്ന പരിപാടിയുടെ റിസൾട്ട് ഇതിനകം ചേർത്തിട്ടുണ്ട്!\nമാറ്റങ്ങൾ വരുത്താൻ മുകളിലെ ലിസ്റ്റിൽ നിന്ന് 'Edit' ചെയ്യുക.`);
          setIsSaving(false);
          return;
        }
      }

      if (isEditing && editingResultId) {
        await deleteDoc(doc(db, "results", editingResultId));
        const pQuery = query(collection(db, "participants"), where("event", "==", originalEditEvent));
        const pSnap = await getDocs(pQuery);
        const deletePromises = [];
        pSnap.forEach(d => {
          const data = d.data();
          const dataCatLower = String(data.category ?? "").trim().toLowerCase();
          const studentInfo = findStudentForCategory(data.chestNumber, resCat);
          const stuCatLower = studentInfo ? String(studentInfo.category ?? "").trim().toLowerCase() : "";
          if (dataCatLower === resCatLower || (!dataCatLower && stuCatLower === resCatLower)) {
            deletePromises.push(deleteDoc(doc(db, "participants", d.id)));
          }
        });
        await Promise.all(deletePromises);
      }

      await addDoc(collection(db, "results"), {
        category: resCat,
        event: cleanEvent,
        resultNumber: resNumber,
        eventType: eventType,
        first: firstStr,
        second: secondStr,
        third: thirdStr,
        isGroupEvent: isGroupEvent,
        createdAt: isEditing && originalEditCreatedAt ? originalEditCreatedAt : Date.now(),
        rawWinners: {
          first: firstWinners.filter(w => String(w.chest ?? "").trim() !== "").map(w => ({ ...w, chest: String(w.chest).trim() })),
          second: secondWinners.filter(w => String(w.chest ?? "").trim() !== "").map(w => ({ ...w, chest: String(w.chest).trim() })),
          third: thirdWinners.filter(w => String(w.chest ?? "").trim() !== "").map(w => ({ ...w, chest: String(w.chest).trim() })),
          others: otherParticipants.filter(w => String(w.chest ?? "").trim() !== "").map(w => ({ ...w, chest: String(w.chest).trim() }))
        }
      });

      const pointPromises = allEntries.map(w => {
        const cleanChest = String(w.chest ?? "").trim();
        const student = findStudentForCategory(cleanChest, resCat);
        return addDoc(collection(db, "participants"), {
          chestNumber: cleanChest,
          name: student.name,
          team: canonicalizeTeamName(student.team),
          category: resCat,
          points: Number(w.points) || 0,
          grade: w.grade || "",
          eventType: eventType,
          event: cleanEvent,
          isGroup: isGroupEvent
        });
      });
      await Promise.all(pointPromises);

      alert(isEditing ? "Result and points UPDATED successfully! ✅" : "Result and points SAVED successfully! ✅");
      resetAddForm();
      await fetchData();
    } catch (e) {
      alert("Error: " + e.message);
    } finally {
      setIsSaving(false);
    }
  };

  // --- ADMIN THEME ---
  const theme = {
    bg: isDarkMode ? "#0b1120" : "#f8fafc",
    text: isDarkMode ? "#f1f5f9" : "#1e293b",
    subtext: isDarkMode ? "#94a3b8" : "#64748b",
    cardBg: isDarkMode ? "#1e293b" : "#ffffff",
    cardBorder: isDarkMode ? "#334155" : "#e2e8f0",
    inputBg: isDarkMode ? "#0f172a" : "#f8fafc",
    inputBorder: isDarkMode ? "#475569" : "#cbd5e1",
    primary: "#ea580c",
    secondary: "#1d4ed8",
    accentBg: isDarkMode ? "#172554" : "#eff6ff",
    accentBorder: isDarkMode ? "#1e40af" : "#bfdbfe",
    goldBg: isDarkMode ? "#431407" : "#fff7ed",
    listBg: isDarkMode ? "#0f172a" : "#ffffff",
    listBorder: isDarkMode ? "#334155" : "#e2e8f0"
  };

  const cardStyle = {
    backgroundColor: theme.cardBg,
    padding: "24px",
    margin: "20px auto",
    maxWidth: "480px",
    borderRadius: "18px",
    boxShadow: isDarkMode ? "0 10px 30px rgba(0,0,0,0.4)" : "0 10px 30px rgba(15, 23, 42, 0.06)",
    border: `1px solid ${theme.cardBorder}`,
    color: theme.text,
    transition: "all 0.3s ease"
  };

  const inputStyle = {
    padding: "11px 12px",
    width: "100%",
    boxSizing: "border-box",
    borderRadius: "10px",
    border: `1px solid ${theme.inputBorder}`,
    fontSize: "14px",
    backgroundColor: theme.inputBg,
    color: theme.text,
    outline: "none"
  };

  const btnStyle = {
    padding: "12px 20px",
    width: "100%",
    color: "white",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
    fontSize: "15px",
    fontWeight: "700",
    boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
    transition: "opacity 0.2s ease"
  };

  const renderWinnerInputs = (winnersList, place, title, accentColor, bgTint) => (
    <div style={{ backgroundColor: bgTint, padding: "14px", borderRadius: "12px", marginBottom: "12px", border: `1px solid ${theme.cardBorder}` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
        <h4 style={{ margin: 0, color: accentColor, fontSize: "14px" }}>{title}</h4>
        <button onClick={() => addWinnerRow(place)} style={{ padding: "5px 10px", backgroundColor: accentColor, color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "11px", fontWeight: "bold" }}>
          + Add Row
        </button>
      </div>
      {winnersList.map((w, idx) => {
        const cleanChest = String(w.chest ?? "").trim();
        const s = cleanChest ? findStudentForCategory(cleanChest, resCat) : null;
        const isCatMatch = s && String(s.category ?? "").trim().toLowerCase() === resCat.toLowerCase();
        const unifiedMatch = cleanChest ? chestToUnified.get(cleanChest) : null;
        const isGeneralEvent = resCat === "General";
        return (
          <div key={idx} style={{ marginBottom: "10px", paddingBottom: idx < winnersList.length - 1 ? "10px" : "0", borderBottom: idx < winnersList.length - 1 ? `1px dashed ${theme.inputBorder}` : "none" }}>
            <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
              <input type="text" placeholder="Chest" value={w.chest} onChange={(e) => updateWinner(place, idx, 'chest', e.target.value)} style={{ ...inputStyle, width: "38%" }} />
              <input type="number" placeholder="Pts" value={w.points} onChange={(e) => updateWinner(place, idx, 'points', e.target.value)} style={{ ...inputStyle, width: "22%" }} />
              <select value={w.grade || ""} onChange={(e) => updateWinner(place, idx, 'grade', e.target.value)} style={{ ...inputStyle, width: "28%", padding: "11px 6px" }}>
                <option value="">No Grade</option>
                <option value="A+">A+</option>
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="C">C</option>
              </select>
              {(winnersList.length > 1 || place === 4) && (
                <button onClick={() => removeWinnerRow(place, idx)} style={{ width: "12%", padding: "10px 0", backgroundColor: "#ef4444", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "bold" }}>X</button>
              )}
            </div>
            {cleanChest !== "" && !s && <p style={{ margin: "4px 0 0 0", color: "#ef4444", fontSize: "12px", fontWeight: "bold" }}>❌ Chest not registered</p>}
            {cleanChest !== "" && s && !isCatMatch && (
              <p style={{ margin: "4px 0 0 0", color: "#f59e0b", fontSize: "12px", fontWeight: "bold" }}>
                ⚠️ Category mismatch ({s.category}){isGeneralEvent ? " — General chest no. ആണോ എന്ന് പരിശോധിക്കുക" : ""}
              </p>
            )}
            {cleanChest !== "" && isCatMatch && (
              <p style={{ margin: "4px 0 0 0", color: "#10b981", fontSize: "12px", fontWeight: "bold" }}>
                ✅ {s.name} ({canonicalizeTeamName(s.team)}
                {isGeneralEvent && unifiedMatch && !unifiedMatch.isUnlinkedGeneral ? ` • General → ${unifiedMatch.category} #${unifiedMatch.mainChest}` : ""}
                {isGeneralEvent && unifiedMatch && unifiedMatch.isUnlinkedGeneral ? " • General (Unlinked)" : ""}
                )
              </p>
            )}
          </div>
        );
      })}
    </div>
  );

  const publicMenuItems = [
    { id: "home", label: "🏠 Home" },
    { id: "leaderboard", label: "📊 Leaderboard" },
    { id: "results", label: "🏅 Results" },
    { id: "points", label: "👤 Individual Points" }
  ];

  const adminMenuItems = [
    { id: "leaderboard", label: "📊 Leaderboard Control" },
    { id: "results", label: "📝 Add & Edit Results" },
    { id: "registration", label: "👥 Registration" },
    { id: "print", label: "🖨️ Print & Download" }
  ];

  let phraseCounter = 0;

  return (
    <div style={{
      backgroundColor: isHomeView ? "#080d1a" : isPointsPage ? "#261d4f" : isTwilightPublicPage ? "#0b0a21" : theme.bg,
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      fontFamily: "'Inter', 'Segoe UI', sans-serif",
      color: isHomeView || isTwilightPublicPage ? "#ffffff" : theme.text,
      colorScheme: isDarkMode || isHomeView || isTwilightPublicPage ? "dark" : "light",
      transition: "background-color 0.3s ease, color 0.3s ease"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Archivo:wght@300;400;500;600;700;800&family=Berkshire+Swash&family=Cormorant+Garamond:ital,wght@0,600;1,600;1,700&family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Quantico:wght@700&display=swap');

        @keyframes gulzarLetterIn {
          0% {
            opacity: 0;
            transform: perspective(500px) translateY(24px) scale(0.86) rotateX(55deg);
            filter: blur(6px) brightness(1) drop-shadow(0 4px 10px rgba(0, 0, 0, 0.65));
          }
          65% {
            opacity: 1;
            transform: perspective(500px) translateY(-4px) scale(1.04) rotateX(0deg);
            filter: blur(0px) brightness(1.12) drop-shadow(0 5px 12px rgba(0, 0, 0, 0.62));
          }
          100% {
            opacity: 1;
            transform: perspective(500px) translateY(0) scale(1) rotateX(0deg);
            filter: blur(0px) brightness(1) drop-shadow(0 4px 10px rgba(0, 0, 0, 0.65));
          }
        }
        @keyframes gulzarLetterWave {
          0%, 58%, 100% {
            transform: translateY(0px) scale(1);
            filter: brightness(1) drop-shadow(0 4px 10px rgba(0, 0, 0, 0.65));
          }
          22% {
            transform: translateY(-4px) scale(1.035);
            filter: brightness(1.24) drop-shadow(0 6px 14px rgba(0, 0, 0, 0.68));
          }
          40% {
            transform: translateY(1px) scale(1);
            filter: brightness(1.06) drop-shadow(0 4px 10px rgba(0, 0, 0, 0.65));
          }
        }
        @keyframes lineExpand {
          0% { width: 0; opacity: 0; }
          100% { width: 150px; opacity: 0.92; }
        }
        @keyframes taglineLetterCycle {
          0% {
            opacity: 0;
            transform: translateY(12px) scale(0.9);
            filter: blur(4px) brightness(1);
          }
          6% {
            opacity: 1;
            transform: translateY(0) scale(1);
            filter: blur(0px) brightness(1.05);
          }
          28% {
            opacity: 1;
            transform: translateY(0) scale(1);
            filter: blur(0px) brightness(1.1);
          }
          48% {
            opacity: 0.48;
            transform: translateY(0) scale(0.99);
            filter: blur(0px) brightness(0.88);
          }
          68% {
            opacity: 1;
            transform: translateY(0) scale(1.02);
            filter: blur(0px) brightness(1.22);
          }
          78% {
            opacity: 1;
            transform: translateY(0) scale(1);
            filter: blur(0px) brightness(1.05);
          }
          85% {
            opacity: 0;
            transform: translateY(-6px) scale(0.94);
            filter: blur(3px) brightness(0.95);
          }
          100% {
            opacity: 0;
            transform: translateY(12px) scale(0.9);
            filter: blur(4px) brightness(1);
          }
        }
        @keyframes softFadeIn {
          0% { opacity: 0; transform: translateY(16px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes bgBreathe {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.025); }
        }
        @keyframes horizonRing {
          0% { transform: translate(-50%, -50%) scale(0.18); opacity: 0; }
          22% { opacity: 0.32; }
          100% { transform: translate(-50%, -50%) scale(3.1); opacity: 0; }
        }
        @keyframes sunBreathe {
          0%, 100% { transform: translate(-50%, -50%) scale(0.95); opacity: 0.28; }
          50% { transform: translate(-50%, -50%) scale(1.12); opacity: 0.52; }
        }
        @keyframes starTwinkle {
          0%, 100% { opacity: 0.12; transform: scale(0.85); }
          50% { opacity: 0.68; transform: scale(1.15); }
        }
        @keyframes spinSlow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes bounceScroll {
          0%, 100% { transform: translateY(0); opacity: 0.55; }
          50% { transform: translateY(6px); opacity: 1; }
        }
        @keyframes flowerSway {
          0%, 100% { transform: rotate(0deg) scale(1); }
          50% { transform: rotate(2.6deg) scale(1.025); }
        }
        @keyframes sparkleFloat {
          0%, 100% { opacity: 0; transform: translateY(4px) scale(0.6); }
          50% { opacity: 0.92; transform: translateY(-10px) scale(1.2); }
        }

        .gulzar-letter {
          display: inline-block;
          opacity: 0;
          padding: 4px 4px 8px 4px;
          margin: 0 -2px;
          background-image: linear-gradient(180deg, #fff7d6 0%, #fcd34d 24%, #fb923c 54%, #ea580c 82%, #fde68a 100%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          color: transparent;
          animation:
            gulzarLetterIn 0.85s cubic-bezier(0.22, 1, 0.36, 1) forwards,
            gulzarLetterWave 6.5s ease-in-out infinite;
          will-change: transform, opacity, filter;
        }
        .cessation-line {
          height: 2px;
          background: linear-gradient(90deg, transparent, rgba(251, 191, 36, 0.85), rgba(234, 88, 12, 0.9), transparent);
          margin: 10px auto 12px auto;
          animation: lineExpand 1.4s ease-out 0.9s forwards;
          width: 0;
          opacity: 0;
        }
        .tagline-letter {
          display: inline-block;
          opacity: 0;
          animation: taglineLetterCycle 13s cubic-bezier(0.22, 1, 0.36, 1) infinite backwards;
          will-change: opacity, transform, filter;
        }
        .cessation-actions { opacity: 0; animation: softFadeIn 1.3s ease-out 1.5s forwards; }
        .hero-bg-layer { animation: bgBreathe 36s ease-in-out infinite; }
        .round-fest-logo {
          animation: spinSlow 34s linear infinite;
          will-change: transform;
        }
        .scroll-indicator { animation: bounceScroll 2.4s ease-in-out infinite; }
        .bloom-head-sway {
          animation: flowerSway 5.6s ease-in-out 3.1s infinite;
        }
        .bloom-sparkle {
          animation: sparkleFloat 3.6s ease-in-out infinite;
        }

        .horizon-ring {
          position: absolute;
          left: 50%;
          top: 77%;
          width: 240px;
          height: 240px;
          border-radius: 50%;
          border: 1.2px solid rgba(255, 224, 178, 0.45);
          box-shadow: 0 0 14px rgba(251, 146, 60, 0.15);
          pointer-events: none;
          opacity: 0;
          animation: horizonRing 16s cubic-bezier(0.2, 0.5, 0.3, 1) infinite;
        }
        .horizon-glow {
          position: absolute;
          left: 50%;
          top: 77%;
          width: 280px;
          height: 280px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(255, 215, 150, 0.38) 0%, rgba(234, 88, 12, 0.12) 45%, transparent 72%);
          pointer-events: none;
          animation: sunBreathe 14s ease-in-out infinite;
        }
        .star-dot {
          position: absolute;
          border-radius: 50%;
          background: #ffffff;
          box-shadow: 0 0 5px rgba(255, 255, 255, 0.65);
          pointer-events: none;
          animation: starTwinkle ease-in-out infinite;
        }
        .social-btn {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.18);
          color: #ffffff;
          text-decoration: none;
          transition: transform 0.2s ease, background 0.2s ease;
        }
        .social-btn:hover {
          transform: translateY(-2px);
          background: rgba(234, 88, 12, 0.85);
        }

        /* HERO DUSK BUTTONS — VERSION 1 (GOLD + DEEP INDIGO + DUSK GLASS) */
        .hero-btn {
          border-radius: 12px;
          font-weight: 700;
          cursor: pointer;
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          transition: transform 0.25s ease, box-shadow 0.25s ease, background 0.25s ease, border-color 0.25s ease;
        }
        .hero-btn:hover {
          transform: translateY(-2px);
        }
        .hero-btn:active {
          transform: translateY(0px) scale(0.98);
        }
        .hero-btn-gold {
          padding: 11px 16px;
          font-size: 13px;
          border: 1px solid rgba(254, 243, 199, 0.72);
          background: linear-gradient(135deg, #fde68a 0%, #f59e0b 55%, #d97706 100%);
          color: #1f1103;
          box-shadow: 0 6px 20px rgba(245, 158, 11, 0.42);
        }
        .hero-btn-gold:hover {
          box-shadow: 0 10px 26px rgba(251, 191, 36, 0.58);
        }
        .hero-btn-indigo {
          padding: 12px 26px;
          font-size: 14px;
          border: 1.5px solid rgba(251, 191, 36, 0.78);
          background: rgba(15, 23, 58, 0.84);
          color: #fef3c7;
          box-shadow: 0 8px 22px rgba(8, 13, 26, 0.5), inset 0 1px 0 rgba(251, 191, 36, 0.2);
        }
        .hero-btn-indigo:hover {
          background: rgba(23, 34, 78, 0.94);
          border-color: #fcd34d;
          box-shadow: 0 10px 26px rgba(245, 158, 11, 0.26);
        }
        .hero-btn-dusk-glass {
          padding: 11px 14px;
          font-size: 13px;
          border: 1px solid rgba(253, 230, 138, 0.42);
          background: rgba(24, 18, 52, 0.56);
          color: #f8fafc;
          box-shadow: 0 6px 18px rgba(8, 13, 26, 0.34);
        }
        .hero-btn-dusk-glass:hover {
          border-color: rgba(253, 230, 138, 0.75);
          background: rgba(36, 26, 72, 0.72);
        }

        /* TWILIGHT PUBLIC PAGES BACKGROUND (LEADERBOARD & RESULTS) */
        .twilight-page-bg {
          background:
            radial-gradient(ellipse 68% 36% at 50% 94%, rgba(251, 146, 60, 0.42) 0%, rgba(244, 114, 182, 0.16) 36%, rgba(24, 21, 62, 0) 72%),
            radial-gradient(circle at 18% 22%, rgba(99, 102, 241, 0.22) 0%, transparent 48%),
            radial-gradient(circle at 84% 26%, rgba(168, 85, 247, 0.2) 0%, transparent 46%),
            linear-gradient(180deg, #0b0a21 0%, #15143b 32%, #1d1b4d 68%, #242156 100%);
        }

        /* INDIGO-ROSE BACKGROUND (INDIVIDUAL POINTS PAGE) */
        .indigo-rose-page-bg {
          background:
            radial-gradient(ellipse 80% 65% at 88% 92%, rgba(204, 114, 152, 0.72) 0%, rgba(146, 68, 122, 0.42) 38%, rgba(64, 34, 92, 0) 74%),
            radial-gradient(circle at 12% 16%, rgba(34, 48, 120, 0.55) 0%, transparent 56%),
            linear-gradient(138deg, #1b2256 0%, #2d245e 36%, #522e6b 68%, #8f4a79 100%);
        }

        .twilight-input::placeholder {
          color: rgba(203, 213, 225, 0.62);
        }

        /* PUBLIC RESULTS ACCORDION CARDS */
        .result-acc-card {
          transition: border-color 0.22s ease, transform 0.2s ease, box-shadow 0.22s ease;
        }
        .result-acc-card:hover {
          transform: translateY(-1px);
        }
        .result-chevron {
          transition: transform 0.25s ease;
        }

        @media print {
          body * { visibility: hidden; }
          #print-section, #print-section * { visibility: visible; }
          #print-section { position: absolute; left: 0; top: 0; width: 100%; color: black !important; background: white !important; border: none !important; }
        }
      `}</style>

      <datalist id="admin-event-list">{resCat && categorizedEvents[resCat]?.map((evt, idx) => <option key={idx} value={evt} />)}</datalist>

      {/* TOP NAVIGATION BAR */}
      <div style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "12px 16px",
        background: isHomeView
          ? "rgba(8, 13, 26, 0.45)"
          : "linear-gradient(90deg, #0b0a21 0%, #1a1845 55%, #242156 100%)",
        borderBottom: isHomeView ? "none" : "1px solid rgba(253, 230, 138, 0.2)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        color: "#fff",
        boxShadow: isHomeView ? "none" : "0 4px 20px rgba(7, 6, 22, 0.45)"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          {showAdmin && (
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              title={isDarkMode ? "Light Mode" : "Dark Mode"}
              style={{
                background: "rgba(255,255,255,0.14)",
                border: "1px solid rgba(255,255,255,0.24)",
                borderRadius: "50%",
                width: "26px",
                height: "26px",
                fontSize: "12px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                padding: 0
              }}
            >
              {isDarkMode ? "☀️" : "🌙"}
            </button>
          )}
          <span
            onClick={() => !showAdmin && navigateTo("home")}
            style={{ fontFamily: "'Quantico', sans-serif", fontSize: "18px", fontWeight: "700", letterSpacing: "2px", color: "#ffffff", cursor: showAdmin ? "default" : "pointer" }}
          >
            {isMaster ? "GULZAR ADMIN" : isEntry ? "GULZAR DATA ENTRY" : "GULZAR"}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px", position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", marginRight: isEntry ? "0px" : "4px" }}>
            <img src="/fest-logo.png" alt="Gulzar" onError={(e) => e.target.style.display = 'none'} style={{ height: "32px", width: "32px", objectFit: "contain", backgroundColor: "#fff", borderRadius: "8px", padding: "2px", boxShadow: "0 2px 6px rgba(0,0,0,0.28)" }} />
            <img src="/academy-logo.png" alt="ICS Academy" onError={(e) => e.target.style.display = 'none'} style={{ height: "32px", width: "32px", objectFit: "contain", backgroundColor: "#fff", borderRadius: "8px", padding: "2px", boxShadow: "0 2px 6px rgba(0,0,0,0.28)" }} />
          </div>

          {!isEntry && (
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Menu"
              style={{
                background: "rgba(255,255,255,0.14)",
                border: "1px solid rgba(253, 230, 138, 0.34)",
                borderRadius: "10px",
                width: "36px",
                height: "34px",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "4px",
                padding: "0"
              }}
            >
              <span style={{ width: "16px", height: "2px", backgroundColor: "#fef3c7", borderRadius: "2px" }} />
              <span style={{ width: "16px", height: "2px", backgroundColor: "#fef3c7", borderRadius: "2px" }} />
              <span style={{ width: "16px", height: "2px", backgroundColor: "#fef3c7", borderRadius: "2px" }} />
            </button>
          )}

          {menuOpen && !isEntry && (
            <div style={{
              position: "absolute",
              top: "44px",
              right: 0,
              width: "220px",
              backgroundColor: isTwilightPublicPage ? "#16143a" : theme.cardBg,
              color: isTwilightPublicPage ? "#f8fafc" : theme.text,
              borderRadius: "14px",
              boxShadow: "0 14px 35px rgba(0,0,0,0.45)",
              border: `1px solid ${isTwilightPublicPage ? "rgba(253, 230, 138, 0.28)" : theme.cardBorder}`,
              overflow: "hidden",
              zIndex: 200
            }}>
              {isMaster
                ? adminMenuItems.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => switchAdminTab(item.id)}
                    style={{
                      padding: "13px 16px",
                      cursor: "pointer",
                      fontSize: "14px",
                      fontWeight: adminTab === item.id ? "700" : "500",
                      backgroundColor: adminTab === item.id ? theme.goldBg : "transparent",
                      color: adminTab === item.id ? theme.primary : theme.text,
                      borderBottom: `1px solid ${theme.cardBorder}`
                    }}
                  >
                    {item.label}
                  </div>
                ))
                : publicMenuItems.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => navigateTo(item.id)}
                    style={{
                      padding: "13px 16px",
                      cursor: "pointer",
                      fontSize: "14px",
                      fontWeight: activePage === item.id ? "700" : "500",
                      backgroundColor: activePage === item.id ? (isTwilightPublicPage ? "rgba(251, 191, 36, 0.16)" : theme.goldBg) : "transparent",
                      color: activePage === item.id ? (isTwilightPublicPage ? "#fde68a" : theme.primary) : (isTwilightPublicPage ? "#f8fafc" : theme.text),
                      borderBottom: `1px solid ${isTwilightPublicPage ? "rgba(255,255,255,0.08)" : theme.cardBorder}`
                    }}
                  >
                    {item.label}
                  </div>
                ))
              }
            </div>
          )}
        </div>
      </div>

      {/* VERTICAL STORYTELLING HOME PAGE */}
      {isHomeView && (
        <div onClick={() => menuOpen && setMenuOpen(false)}>

          {/* SECTION 1: FULL-SCREEN HERO */}
          <div style={{
            position: "relative",
            minHeight: "100vh",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            alignItems: "center",
            textAlign: "center",
            padding: "84px 18px 28px 18px",
            boxSizing: "border-box",
            color: "#ffffff"
          }}>
            <div
              className="hero-bg-layer"
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage: `linear-gradient(180deg, rgba(8, 13, 26, 0.62) 0%, rgba(154, 52, 18, 0.45) 55%, rgba(8, 13, 26, 0.94) 100%), url('/hero-bg.jpg')`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                zIndex: 0
              }}
            />

            <div style={{ position: "absolute", inset: 0, zIndex: 1, pointerEvents: "none", overflow: "hidden" }}>
              {STARS.map((star, idx) => (
                <span
                  key={idx}
                  className="star-dot"
                  style={{
                    top: star.top,
                    left: star.left,
                    width: `${star.size}px`,
                    height: `${star.size}px`,
                    animationDelay: star.delay,
                    animationDuration: star.dur
                  }}
                />
              ))}
              <div className="horizon-glow" />
              <div className="horizon-ring" style={{ animationDelay: "0s" }} />
              <div className="horizon-ring" style={{ animationDelay: "5.3s" }} />
              <div className="horizon-ring" style={{ animationDelay: "10.6s" }} />
            </div>

            {/* CENTER BRANDING: PLAIN SPINNING FLOWER LOGO SLIGHTLY CLOSER ABOVE 'Gulzar' */}
            <div style={{ position: "relative", zIndex: 3, maxWidth: "480px", width: "100%", marginTop: "4vh" }}>
              <div
                aria-hidden="true"
                style={{
                  position: "relative",
                  zIndex: 1,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  marginBottom: "-4px",
                  pointerEvents: "none"
                }}
              >
                {!roundLogoFailed ? (
                  <img
                    src="/round-logo.png"
                    alt=""
                    className="round-fest-logo"
                    onError={() => setRoundLogoFailed(true)}
                    style={{
                      width: "clamp(64px, 16vw, 88px)",
                      height: "clamp(64px, 16vw, 88px)",
                      objectFit: "contain",
                      opacity: 0.92
                    }}
                  />
                ) : (
                  <GulzarFallbackEmblem />
                )}
              </div>

              <h1
                aria-label="Gulzar"
                style={{
                  position: "relative",
                  zIndex: 2,
                  fontFamily: "'Berkshire Swash', cursive",
                  fontSize: "clamp(62px, 17vw, 102px)",
                  margin: "0",
                  fontWeight: "400",
                  letterSpacing: "1px",
                  lineHeight: "1.08",
                  perspective: "500px"
                }}
              >
                {GULZAR_LETTERS.map((ch, idx) => (
                  <span
                    key={idx}
                    className="gulzar-letter"
                    style={{
                      animationDelay: `${0.12 + idx * 0.13}s, ${1.9 + idx * 0.2}s`
                    }}
                  >
                    {ch}
                  </span>
                ))}
              </h1>

              <div className="cessation-line" />

              <p
                aria-label={TAGLINE_TEXT}
                style={{
                  fontFamily: "'Archivo', 'Plus Jakarta Sans', sans-serif",
                  fontSize: "clamp(20px, 5.5vw, 29px)",
                  margin: "8px 0 10px 0",
                  letterSpacing: "0.8px",
                  lineHeight: "1.25",
                  whiteSpace: "nowrap"
                }}
              >
                {TAGLINE_CHARS.map((char, idx) => {
                  const isCessation = idx >= ESSENCE_PREFIX_LENGTH;
                  return (
                    <span
                      key={idx}
                      className="tagline-letter"
                      style={{
                        fontWeight: isCessation ? 700 : 400,
                        color: isCessation ? "#ffffff" : "#fde68a",
                        textShadow: isCessation
                          ? "0 2px 18px rgba(234, 88, 12, 0.72), 0 4px 18px rgba(0, 0, 0, 0.72)"
                          : "0 2px 16px rgba(245, 158, 11, 0.5), 0 3px 14px rgba(0, 0, 0, 0.68)",
                        animationDelay: `${1.0 + idx * 0.07}s`
                      }}
                    >
                      {char === " " ? "\u00A0" : char}
                    </span>
                  );
                })}
              </p>

              <p className="cessation-actions" style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontSize: "10.5px",
                margin: "0",
                color: "rgba(255, 255, 255, 0.85)",
                letterSpacing: "1.8px",
                textTransform: "uppercase"
              }}>
                Results Portal • ICS Academy, MANHAPPATTA
              </p>
            </div>

            {/* NAVIGATION BUTTONS AROUND THE SUN + SCROLL HINT */}
            <div className="cessation-actions" style={{ position: "relative", zIndex: 3, maxWidth: "420px", width: "100%", marginTop: "auto", paddingTop: "24px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", gap: "16px" }}>
                <button
                  onClick={() => navigateTo("results")}
                  className="hero-btn hero-btn-gold"
                >
                  🏅 Results
                </button>

                <button
                  onClick={() => navigateTo("points")}
                  className="hero-btn hero-btn-dusk-glass"
                >
                  👤 Individual Points
                </button>
              </div>

              <div style={{ marginTop: "42px", display: "flex", justifyContent: "center" }}>
                <button
                  onClick={() => navigateTo("leaderboard")}
                  className="hero-btn hero-btn-indigo"
                >
                  📊 Leaderboard
                </button>
              </div>

              <div className="scroll-indicator" style={{ marginTop: "24px", fontSize: "11px", letterSpacing: "2px", color: "rgba(255,255,255,0.65)", textTransform: "uppercase" }}>
                Scroll ↓
              </div>
            </div>
          </div>

          {/* SECTION 2: ABOUT / ESSENCE OF CESSATION (ALIGNED GLASS CARD) */}
          <section
            ref={aboutRef}
            style={{
              position: "relative",
              padding: "74px 18px 66px 18px",
              backgroundColor: "#0b1324",
              backgroundImage: `linear-gradient(180deg, rgba(8, 13, 26, 0.86) 0%, rgba(8, 13, 26, 0.42) 12%, rgba(8, 13, 26, 0.56) 86%, rgba(15, 23, 42, 0.96) 100%), url('/about-bg.jpg'), url('/about-bg.png'), url('/about-bg.jpeg'), url('/about-bg.webp')`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat"
            }}
          >
            <div style={{
              maxWidth: "540px",
              margin: "0 auto",
              position: "relative",
              zIndex: 1,
              background: "rgba(11, 15, 28, 0.72)",
              border: "1px solid rgba(255, 255, 255, 0.14)",
              borderRadius: "24px",
              backdropFilter: "blur(12px)",
              WebkitBackdropFilter: "blur(12px)",
              padding: "32px 24px 36px 24px",
              boxShadow: "0 20px 50px rgba(0, 0, 0, 0.46)",
              textAlign: "left"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px" }}>
                <span style={{ display: "inline-block", width: "26px", height: "2px", backgroundColor: "#fb7185", borderRadius: "2px" }} />
                <p style={{
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontSize: "11px",
                  letterSpacing: "2.4px",
                  color: "#fda4af",
                  textTransform: "uppercase",
                  fontWeight: "600",
                  margin: 0
                }}>
                  Gulzar '27 • Concept Note
                </p>
              </div>

              <h2 style={{
                fontFamily: "'Plus Jakarta Sans', 'Archivo', sans-serif",
                margin: "0 0 24px 0",
                lineHeight: "1.08",
                textAlign: "left"
              }}>
                <span style={{
                  display: "block",
                  fontSize: "clamp(30px, 8vw, 40px)",
                  fontWeight: "700",
                  color: "#ffffff",
                  letterSpacing: "-0.5px"
                }}>
                  Essence of
                </span>
                <span style={{
                  display: "block",
                  fontSize: "clamp(32px, 8.5vw, 42px)",
                  fontWeight: "700",
                  color: "#fb7185",
                  letterSpacing: "-0.5px"
                }}>
                  Cessation
                </span>
              </h2>

              <div style={{
                display: "flex",
                flexDirection: "column",
                gap: "18px",
                textAlign: "left"
              }}>
                {FULL_THEME_SECTIONS.map((sec, sIdx) => {
                  const chunks = splitIntoChunks(sec.text);
                  return (
                    <div key={sIdx} style={{ width: "100%" }}>
                      {sec.lead && (
                        <p style={{
                          margin: "4px 0 8px 0",
                          fontFamily: "'Plus Jakarta Sans', sans-serif",
                          fontSize: "clamp(13px, 3.3vw, 14.5px)",
                          color: "#fed7aa",
                          fontWeight: "600",
                          letterSpacing: "0.1px"
                        }}>
                          {sec.lead}
                        </p>
                      )}

                      {sec.arabic && (
                        <div
                          ref={(el) => {
                            quoteBoxRefs.current[sIdx] = el;
                            if (sIdx === 1) firstArabicRef.current = el;
                          }}
                          style={{
                            padding: "16px 16px",
                            margin: "6px 0 16px 0",
                            borderRadius: "14px",
                            background: "rgba(255, 255, 255, 0.04)",
                            borderLeft: "3px solid #fb923c",
                            borderTop: "1px solid rgba(255, 255, 255, 0.08)",
                            borderRight: "1px solid rgba(255, 255, 255, 0.08)",
                            borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
                            textAlign: "center",
                            opacity: 0.28,
                            transition: "opacity 0.15s linear"
                          }}
                        >
                          <p dir="rtl" style={{
                            margin: "0 0 8px 0",
                            fontFamily: "'Amiri', serif",
                            fontSize: "clamp(19px, 4.9vw, 22px)",
                            lineHeight: "1.85",
                            color: "#ffffff"
                          }}>
                            {sec.arabic}
                          </p>
                          <p style={{
                            margin: 0,
                            fontFamily: "'Plus Jakarta Sans', sans-serif",
                            fontSize: "clamp(12px, 3vw, 13.5px)",
                            fontStyle: "italic",
                            fontWeight: "400",
                            color: "#fed7aa",
                            lineHeight: "1.6"
                          }}>
                            {sec.translation}
                          </p>
                        </div>
                      )}

                      <p style={{
                        margin: 0,
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                        fontSize: "clamp(14px, 3.5vw, 15.5px)",
                        lineHeight: "1.78",
                        fontWeight: "400",
                        textAlign: "left",
                        wordBreak: "normal",
                        overflowWrap: "break-word"
                      }}>
                        {chunks.map((chunk, cIdx) => {
                          const idx = phraseCounter++;
                          return (
                            <span
                              key={cIdx}
                              ref={(el) => { phraseRefs.current[idx] = el; }}
                              style={{
                                color: "rgba(255, 255, 255, 0.24)",
                                transition: "color 0.12s linear"
                              }}
                            >
                              {chunk}
                            </span>
                          );
                        })}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div ref={bloomRef} style={{ maxWidth: "540px", margin: "44px auto 0 auto", paddingTop: "8px", position: "relative", zIndex: 1 }}>
              <BloomingFlower key={bloomKey} visible={bloomVisible} onReplay={replayBloom} />
            </div>
          </section>

          {/* SECTION 3: ANIMATED COUNT-UP STATS WITH SWEEPING LINES */}
          <section
            ref={statsRef}
            style={{
              padding: "60px 20px",
              background: "#0f172a",
              borderTop: "1px solid rgba(255,255,255,0.06)"
            }}
          >
            <div style={{ maxWidth: "520px", margin: "0 auto" }}>
              <p style={{
                textAlign: "center",
                fontSize: "11px",
                letterSpacing: "3px",
                color: "#93c5fd",
                textTransform: "uppercase",
                fontWeight: "700",
                margin: "0 0 10px 0"
              }}>
                Gulzar In Numbers
              </p>

              <div style={{
                height: "2px",
                width: "110px",
                margin: "0 auto 24px auto",
                borderRadius: "999px",
                background: "linear-gradient(90deg, transparent, #fb923c, #fde68a, #fb923c, transparent)",
                transformOrigin: "center center",
                transform: statsVisible ? "scaleX(1)" : "scaleX(0)",
                opacity: statsVisible ? 1 : 0,
                transition: "transform 0.9s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.6s ease"
              }} />

              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: "12px"
              }}>
                {FEST_STATS.map((stat, idx) => (
                  <StatCounter
                    key={idx}
                    target={stat.target}
                    suffix={stat.suffix}
                    label={stat.label}
                    started={statsVisible}
                    fullWidth={FEST_STATS.length % 2 === 1 && idx === FEST_STATS.length - 1}
                    delay={idx * 90}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* SECTION 4: FEST DATES (JANUARY 1, 2, 3) */}
          <section
            ref={datesRef}
            style={{
              padding: "64px 20px",
              background: "linear-gradient(180deg, #0f172a 0%, #0b1120 100%)",
              textAlign: "center",
              borderTop: "1px solid rgba(255,255,255,0.06)"
            }}
          >
            <div style={{ maxWidth: "480px", margin: "0 auto" }}>
              <p style={{
                fontSize: "11px",
                letterSpacing: "3px",
                color: "#fb923c",
                textTransform: "uppercase",
                fontWeight: "700",
                margin: "0 0 8px 0"
              }}>
                Save The Dates
              </p>
              <h2 style={{
                fontFamily: "'Quantico', sans-serif",
                fontSize: "24px",
                letterSpacing: "3px",
                margin: "0 0 26px 0",
                color: "#ffffff"
              }}>
                JANUARY 2027
              </h2>

              <div style={{ display: "flex", justifyContent: "center", gap: "14px", flexWrap: "wrap" }}>
                {[
                  { day: "01", label: "DAY 1" },
                  { day: "02", label: "DAY 2" },
                  { day: "03", label: "DAY 3" }
                ].map((d, idx) => (
                  <div
                    key={idx}
                    style={{
                      width: "96px",
                      height: "96px",
                      borderRadius: "50%",
                      background: "radial-gradient(circle at 30% 30%, rgba(234, 88, 12, 0.35), rgba(29, 78, 216, 0.22))",
                      border: "1.5px solid rgba(255, 255, 255, 0.25)",
                      backdropFilter: "blur(8px)",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: "0 10px 26px rgba(0, 0, 0, 0.35)",
                      opacity: datesVisible ? 1 : 0,
                      transform: datesVisible ? "scale(1)" : "scale(0.82)",
                      transition: `all 0.7s ease ${idx * 0.18}s`
                    }}
                  >
                    <span style={{ fontFamily: "'Quantico', sans-serif", fontSize: "28px", fontWeight: "700", color: "#ffffff", lineHeight: 1 }}>
                      {d.day}
                    </span>
                    <span style={{ fontSize: "10px", letterSpacing: "1.5px", color: "#fed7aa", marginTop: "4px", fontWeight: "700" }}>
                      {d.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SECTION 5: PROFESSIONAL FOOTER (LOGOS, ADDRESS, INSTAGRAM & YOUTUBE) */}
          <footer style={{
            padding: "52px 20px 26px 20px",
            background: "#060a14",
            borderTop: "1px solid rgba(255,255,255,0.08)",
            textAlign: "center"
          }}>
            <div style={{ maxWidth: "460px", margin: "0 auto" }}>
              <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "14px", marginBottom: "16px" }}>
                <img src="/fest-logo.png" alt="Gulzar" onError={(e) => e.target.style.display = 'none'} style={{ height: "48px", width: "48px", objectFit: "contain", backgroundColor: "#fff", borderRadius: "12px", padding: "4px" }} />
                <img src="/academy-logo.png" alt="ICS Academy" onError={(e) => e.target.style.display = 'none'} style={{ height: "48px", width: "48px", objectFit: "contain", backgroundColor: "#fff", borderRadius: "12px", padding: "4px" }} />
              </div>

              <h3 style={{ fontFamily: "'Quantico', sans-serif", fontSize: "22px", letterSpacing: "3px", margin: "0 0 6px 0", color: "#ffffff" }}>
                GULZAR
              </h3>
              <p style={{ fontSize: "13px", color: "rgba(255, 255, 255, 0.78)", margin: "0 0 22px 0", lineHeight: "1.6" }}>
                ICS Academy, Manhappatta,<br />
                Manjeri, Malappuram Dist, Kerala
              </p>

              <div style={{ display: "flex", justifyContent: "center", gap: "16px", marginBottom: "28px" }}>
                <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="social-btn">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                  </svg>
                </a>
                <a href={SOCIAL_LINKS.youtube} target="_blank" rel="noreferrer" aria-label="YouTube" className="social-btn">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path>
                    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon>
                  </svg>
                </a>
              </div>
            </div>
          </footer>

          {/* FLOATING THEME SONG BUTTON (SHOWS FROM FIRST ARABIC QUOTE ONWARDS) */}
          <button
            onClick={toggleThemeSong}
            style={{
              position: "fixed",
              bottom: "18px",
              left: "16px",
              zIndex: 90,
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "9px 14px",
              borderRadius: "999px",
              background: isPlayingSong ? "rgba(234, 88, 12, 0.92)" : "rgba(15, 23, 42, 0.78)",
              border: "1px solid rgba(255, 255, 255, 0.25)",
              backdropFilter: "blur(8px)",
              color: "#ffffff",
              fontSize: "12px",
              fontWeight: "600",
              cursor: showSongButton ? "pointer" : "default",
              boxShadow: "0 6px 20px rgba(0,0,0,0.35)",
              opacity: showSongButton ? 1 : 0,
              transform: showSongButton ? "translateY(0)" : "translateY(16px)",
              pointerEvents: showSongButton ? "auto" : "none",
              transition: "opacity 0.4s ease, transform 0.4s ease"
            }}
          >
            <span>{isPlayingSong ? "⏸" : "▶"}</span>
            <span>{isPlayingSong ? "Playing Theme" : "Theme Song"}</span>
          </button>
        </div>
      )}

      {/* SUB-PAGES & ADMIN / DATA ENTRY CONTAINER */}
      {!isHomeView && (
        <div
          onClick={() => menuOpen && setMenuOpen(false)}
          className={isPointsPage ? "indigo-rose-page-bg" : isTwilightPublicPage ? "twilight-page-bg" : ""}
          style={{
            flex: 1,
            padding: "82px 14px 36px 14px",
            boxSizing: "border-box",
            overflowX: "hidden"
          }}
        >

          {/* LEADERBOARD PAGE — TWILIGHT MODEL */}
          {!showAdmin && activePage === "leaderboard" && (
            <TwilightLeaderboardView
              scores={publicLeaderboard}
              title={leaderboardTitle}
              isVisible={isLeaderboardVisible}
            />
          )}

          {/* LIVE RESULTS FEED PAGE (TWILIGHT THEME + SEARCH + CATEGORY + ACCORDION) */}
          {!showAdmin && activePage === "results" && (
            <div style={{ maxWidth: "520px", margin: "8px auto 0 auto", padding: "0 2px" }}>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: "18px", padding: "0 2px" }}>
                <h2 style={{
                  fontFamily: "'Archivo', 'Plus Jakarta Sans', sans-serif",
                  fontSize: "clamp(30px, 8.5vw, 38px)",
                  fontWeight: "800",
                  margin: 0,
                  letterSpacing: "-0.6px",
                  color: "#ffffff",
                  textShadow: "0 4px 16px rgba(0, 0, 0, 0.35)"
                }}>
                  Results
                </h2>
                <span style={{
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontSize: "12px",
                  fontWeight: "600",
                  color: "rgba(254, 243, 199, 0.8)"
                }}>
                  {publicResultsList.length} {publicResultsList.length === 1 ? "result" : "results"}
                </span>
              </div>

              {/* Search Programme or Category */}
              <div style={{ position: "relative", marginBottom: "12px" }}>
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="rgba(226, 232, 240, 0.65)"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ position: "absolute", left: "15px", top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  type="text"
                  className="twilight-input"
                  placeholder="Search programme or category"
                  value={publicResultSearch}
                  onChange={(e) => { setPublicResultSearch(e.target.value); setExpandedPublicResult(null); }}
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "14px 40px 14px 44px",
                    borderRadius: "14px",
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                    backgroundColor: "rgba(18, 16, 44, 0.72)",
                    backdropFilter: "blur(10px)",
                    WebkitBackdropFilter: "blur(10px)",
                    color: "#f8fafc",
                    fontSize: "15px",
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    outline: "none",
                    boxShadow: "0 6px 18px rgba(5, 4, 18, 0.28)"
                  }}
                />
                {publicResultSearch && (
                  <button
                    onClick={() => setPublicResultSearch("")}
                    aria-label="Clear search"
                    style={{
                      position: "absolute",
                      right: "10px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "transparent",
                      border: "none",
                      color: "rgba(226, 232, 240, 0.72)",
                      fontSize: "16px",
                      cursor: "pointer",
                      padding: "4px 6px"
                    }}
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Category Filter Dropdown */}
              <div style={{ position: "relative", marginBottom: "20px" }}>
                <select
                  value={publicResultCat}
                  onChange={(e) => { setPublicResultCat(e.target.value); setExpandedPublicResult(null); }}
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "14px 42px 14px 16px",
                    borderRadius: "14px",
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                    backgroundColor: "rgba(26, 23, 58, 0.78)",
                    backdropFilter: "blur(10px)",
                    WebkitBackdropFilter: "blur(10px)",
                    color: "#f8fafc",
                    fontSize: "15px",
                    fontWeight: "600",
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    outline: "none",
                    appearance: "none",
                    WebkitAppearance: "none",
                    cursor: "pointer",
                    boxShadow: "0 6px 18px rgba(5, 4, 18, 0.28)"
                  }}
                >
                  <option value="All" style={{ backgroundColor: "#17153a", color: "#f8fafc" }}>All categories</option>
                  {CATEGORIES.map(c => (
                    <option key={c} value={c} style={{ backgroundColor: "#17153a", color: "#f8fafc" }}>{c}</option>
                  ))}
                </select>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#fde68a"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ position: "absolute", right: "14px", top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>

              {/* Live Stacked Accordion Result Cards */}
              {publicResultsList.length === 0 ? (
                <div style={{
                  padding: "36px 20px",
                  textAlign: "center",
                  borderRadius: "18px",
                  backgroundColor: "rgba(255, 255, 255, 0.06)",
                  border: "1px dashed rgba(255, 255, 255, 0.24)",
                  backdropFilter: "blur(10px)",
                  color: "rgba(226, 232, 240, 0.85)",
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontSize: "14px",
                  fontWeight: "600"
                }}>
                  {allResults.length === 0 ? "Result Coming Soon" : "No matching results found"}
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {publicResultsList.map((r) => {
                    const isOpen = expandedPublicResult === r.id;
                    const badgeText = r.resultNumber ? String(r.resultNumber).trim() : "#";
                    return (
                      <div
                        key={r.id}
                        className="result-acc-card"
                        style={{
                          borderRadius: "18px",
                          backgroundColor: isOpen ? "rgba(38, 33, 82, 0.88)" : "rgba(26, 23, 58, 0.72)",
                          backdropFilter: "blur(10px)",
                          WebkitBackdropFilter: "blur(10px)",
                          border: `1px solid ${isOpen ? "rgba(253, 230, 138, 0.52)" : "rgba(255, 255, 255, 0.18)"}`,
                          boxShadow: isOpen ? "0 12px 30px rgba(5, 4, 18, 0.48)" : "0 6px 18px rgba(5, 4, 18, 0.3)",
                          overflow: "hidden"
                        }}
                      >
                        <button
                          onClick={() => setExpandedPublicResult(isOpen ? null : r.id)}
                          aria-expanded={isOpen}
                          style={{
                            width: "100%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "14px",
                            padding: "14px 16px",
                            background: "transparent",
                            border: "none",
                            cursor: "pointer",
                            textAlign: "left",
                            color: "#f8fafc"
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: "14px", minWidth: 0, flex: 1 }}>
                            <div style={{
                              width: "46px",
                              height: "46px",
                              flexShrink: 0,
                              borderRadius: "12px",
                              backgroundColor: "rgba(13, 10, 32, 0.88)",
                              border: "1px solid rgba(253, 230, 138, 0.25)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontFamily: "'Quantico', sans-serif",
                              fontSize: "15px",
                              fontWeight: "700",
                              color: "#fef3c7",
                              letterSpacing: "0.4px"
                            }}>
                              {badgeText}
                            </div>

                            <div style={{ minWidth: 0, flex: 1 }}>
                              <div style={{
                                fontFamily: "'Plus Jakarta Sans', sans-serif",
                                fontSize: "16px",
                                fontWeight: "700",
                                color: "#ffffff",
                                lineHeight: "1.3",
                                wordBreak: "break-word"
                              }}>
                                {r.event}
                              </div>
                              <div style={{
                                fontFamily: "'Plus Jakarta Sans', sans-serif",
                                fontSize: "13px",
                                color: "rgba(226, 232, 240, 0.72)",
                                marginTop: "3px",
                                fontWeight: "500"
                              }}>
                                {r.category} • {r.isGroupEvent ? "Group" : "Individual"}
                              </div>
                            </div>
                          </div>

                          <svg
                            className="result-chevron"
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="rgba(254, 243, 199, 0.76)"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            style={{ flexShrink: 0, transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                          >
                            <polyline points="6 9 12 15 18 9" />
                          </svg>
                        </button>

                        {isOpen && (
                          <div style={{
                            padding: "14px 16px 18px 16px",
                            borderTop: "1px solid rgba(255, 255, 255, 0.1)",
                            backgroundColor: "rgba(11, 9, 28, 0.62)",
                            textAlign: "left"
                          }}>
                            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "12px" }}>
                              {r.resultNumber && (
                                <span style={{ background: "linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)", color: "#fff", padding: "3px 9px", borderRadius: "6px", fontSize: "11px", fontWeight: "700" }}>
                                  RESULT NO: {r.resultNumber}
                                </span>
                              )}
                              {r.eventType && (
                                <span style={{ backgroundColor: "rgba(99, 102, 241, 0.88)", color: "#fff", padding: "3px 9px", borderRadius: "6px", fontSize: "11px", fontWeight: "700" }}>
                                  {r.eventType}
                                </span>
                              )}
                              <span style={{ backgroundColor: r.isGroupEvent ? "rgba(168, 85, 247, 0.86)" : "rgba(20, 184, 166, 0.84)", color: "#fff", padding: "3px 9px", borderRadius: "6px", fontSize: "11px", fontWeight: "700" }}>
                                {r.isGroupEvent ? "Group Event" : "Individual"}
                              </span>
                            </div>

                            <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                              <div style={{
                                padding: "10px 12px",
                                borderRadius: "10px",
                                backgroundColor: "rgba(251, 191, 36, 0.13)",
                                borderLeft: "3px solid #fbbf24",
                                fontSize: "13.5px",
                                lineHeight: "1.55"
                              }}>
                                <div style={{ fontWeight: "700", fontSize: "12px", color: "#fde68a", marginBottom: "2px" }}>🥇 1st Place</div>
                                <div style={{ fontWeight: "600", color: "#f8fafc" }}>{r.first}</div>
                              </div>

                              {r.second && (
                                <div style={{
                                  padding: "10px 12px",
                                  borderRadius: "10px",
                                  backgroundColor: "rgba(244, 114, 182, 0.13)",
                                  borderLeft: "3px solid #f472b6",
                                  fontSize: "13.5px",
                                  lineHeight: "1.55"
                                }}>
                                  <div style={{ fontWeight: "700", fontSize: "12px", color: "#fbcfe8", marginBottom: "2px" }}>🥈 2nd Place</div>
                                  <div style={{ fontWeight: "600", color: "#f8fafc" }}>{r.second}</div>
                                </div>
                              )}

                              {r.third && (
                                <div style={{
                                  padding: "10px 12px",
                                  borderRadius: "10px",
                                  backgroundColor: "rgba(129, 140, 248, 0.15)",
                                  borderLeft: "3px solid #818cf8",
                                  fontSize: "13.5px",
                                  lineHeight: "1.55"
                                }}>
                                  <div style={{ fontWeight: "700", fontSize: "12px", color: "#c7d2fe", marginBottom: "2px" }}>🥉 3rd Place</div>
                                  <div style={{ fontWeight: "600", color: "#f8fafc" }}>{r.third}</div>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* INDIVIDUAL POINTS PAGE (INDIGO-ROSE BACKGROUND) */}
          {!showAdmin && activePage === "points" && (
            <div style={{
              maxWidth: "480px",
              margin: "14px auto 0 auto",
              padding: "26px 22px",
              borderRadius: "22px",
              background: "linear-gradient(155deg, rgba(255, 255, 255, 0.08) 0%, rgba(18, 16, 44, 0.72) 100%)",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              backdropFilter: "blur(12px)",
              WebkitBackdropFilter: "blur(12px)",
              boxShadow: "0 18px 42px rgba(5, 4, 18, 0.45)",
              color: "#f8fafc"
            }}>
              <h2 style={{
                textAlign: "center",
                fontFamily: "'Archivo', 'Plus Jakarta Sans', sans-serif",
                fontWeight: "800",
                letterSpacing: "0.4px",
                color: "#ffffff",
                marginTop: 0,
                marginBottom: "6px",
                fontSize: "24px"
              }}>
                Individual Points
              </h2>
              <p style={{
                textAlign: "center",
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                fontStyle: "italic",
                fontSize: "17px",
                color: "rgba(254, 243, 199, 0.85)",
                margin: "0 0 20px 0"
              }}>
                Search by Main or General Chest Number
              </p>

              <button
                onClick={() => setShowScanner(!showScanner)}
                style={{
                  ...btnStyle,
                  background: "linear-gradient(135deg, rgba(109, 40, 217, 0.88) 0%, rgba(76, 29, 149, 0.92) 100%)",
                  border: "1px solid rgba(216, 180, 254, 0.42)",
                  marginBottom: "12px"
                }}
              >
                {showScanner ? "Close Scanner ❌" : "Scan QR Code 📷"}
              </button>

              {showScanner && (
                <div style={{ marginBottom: "14px", borderRadius: "12px", overflow: "hidden", border: "2px solid rgba(192, 132, 252, 0.75)" }}>
                  <Scanner
                    onResult={(text) => { setChestNumber(text); setShowScanner(false); handlePointSearch(text); }}
                    onError={(error) => console.log(error?.message)}
                  />
                </div>
              )}

              <input
                type="text"
                className="twilight-input"
                placeholder="Enter Chest Number (Main or General)"
                value={chestNumber}
                onChange={(e) => setChestNumber(e.target.value)}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "13px 14px",
                  borderRadius: "12px",
                  border: "1px solid rgba(255, 255, 255, 0.22)",
                  backgroundColor: "rgba(12, 10, 32, 0.72)",
                  color: "#f8fafc",
                  fontSize: "15px",
                  outline: "none",
                  marginBottom: "12px"
                }}
              />

              <button
                onClick={() => handlePointSearch(chestNumber)}
                style={{
                  ...btnStyle,
                  background: "linear-gradient(135deg, #fde68a 0%, #f59e0b 55%, #d97706 100%)",
                  border: "1px solid rgba(254, 243, 199, 0.65)",
                  color: "#1f1103",
                  boxShadow: "0 6px 20px rgba(245, 158, 11, 0.36)",
                  marginBottom: "12px"
                }}
              >
                View Points
              </button>

              {displayPoint === "Not Found" && (
                <p style={{
                  color: "#fecaca",
                  textAlign: "center",
                  fontWeight: "700",
                  backgroundColor: "rgba(127, 29, 29, 0.45)",
                  border: "1px solid rgba(248, 113, 113, 0.45)",
                  padding: "11px",
                  borderRadius: "10px",
                  marginBottom: 0
                }}>
                  Chest number not found
                </p>
              )}

              {displayPoint !== null && displayPoint !== "Not Found" && (
                <div style={{
                  textAlign: "center",
                  backgroundColor: "rgba(255, 255, 255, 0.06)",
                  padding: "18px",
                  borderRadius: "16px",
                  marginTop: "14px",
                  border: "1px solid rgba(253, 230, 138, 0.32)"
                }}>
                  <p style={{ fontSize: "19px", margin: "4px 0", fontWeight: "800", color: "#ffffff" }}>{displayPoint.name}</p>
                  <p style={{ fontSize: "14px", margin: "4px 0", color: "rgba(226, 232, 240, 0.8)" }}>{displayPoint.team}</p>
                  <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "6px", marginTop: "8px" }}>
                    {displayPoint.category && (
                      <span style={{ fontSize: "11px", color: "#1f1103", backgroundColor: "#fde68a", padding: "3px 10px", borderRadius: "12px", fontWeight: "700" }}>
                        {displayPoint.category}
                      </span>
                    )}
                    {displayPoint.mainChest && (
                      <span style={{ fontSize: "11px", color: "#fff", backgroundColor: "rgba(99, 102, 241, 0.85)", padding: "3px 10px", borderRadius: "12px", fontWeight: "700" }}>
                        Chest: {displayPoint.mainChest}
                      </span>
                    )}
                    {displayPoint.generalChests && displayPoint.generalChests.length > 0 && (
                      <span style={{ fontSize: "11px", color: "#fff", backgroundColor: "rgba(168, 85, 247, 0.85)", padding: "3px 10px", borderRadius: "12px", fontWeight: "700" }}>
                        General: {displayPoint.generalChests.join(", ")}
                      </span>
                    )}
                  </div>

                  <div style={{
                    marginTop: "16px",
                    textAlign: "left",
                    backgroundColor: "rgba(11, 9, 28, 0.65)",
                    padding: "14px",
                    borderRadius: "12px",
                    border: "1px solid rgba(255, 255, 255, 0.12)"
                  }}>
                    <h4 style={{ margin: "0 0 8px 0", fontSize: "13px", letterSpacing: "0.8px", textTransform: "uppercase", color: "#fde68a" }}>Point Details</h4>
                    {displayPoint.details.map((item, idx) => (
                      <div key={idx} style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", padding: "7px 0", borderBottom: "1px solid rgba(255, 255, 255, 0.08)", gap: "8px", color: "#f1f5f9" }}>
                        <span>
                          {item.event} {item.grade && <b style={{ color: "#fbcfe8" }}>({item.grade})</b>}
                          {item.eventCat.toLowerCase() === "general" && <span style={{ fontSize: "11px", color: "#c4b5fd", fontWeight: "600" }}> • General{item.chestNumber ? ` #${item.chestNumber}` : ""}</span>}
                          {item.isGroup && <span style={{ fontSize: "11px", color: "#fde68a" }}> (Group)</span>}
                        </span>
                        <span style={{ fontWeight: "bold", color: item.isGroup ? "rgba(203, 213, 225, 0.7)" : "#6ee7b7", whiteSpace: "nowrap" }}>
                          {item.isGroup ? "Team Only" : `+${item.points}`}
                        </span>
                      </div>
                    ))}
                    <div style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      fontSize: "15.5px",
                      paddingTop: "12px",
                      marginTop: "6px",
                      borderTop: "2px solid rgba(253, 230, 138, 0.55)",
                      fontWeight: "800"
                    }}>
                      <span style={{ color: "#f8fafc" }}>Total Individual Points</span>
                      <span style={{ fontFamily: "'Archivo', sans-serif", fontSize: "20px", color: "#fde68a" }}>{displayPoint.points}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MASTER ADMIN PANEL & DATA ENTRY PANEL */}
          {showAdmin && (
            <div style={{ ...cardStyle, border: `2px solid ${isMaster ? theme.primary : theme.secondary}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", paddingBottom: "14px", borderBottom: `1px solid ${theme.cardBorder}`, flexWrap: "wrap", gap: "10px" }}>
                <h2 style={{ color: isMaster ? theme.primary : theme.secondary, margin: 0, fontSize: "18px" }}>
                  {isEntry && "📝 Result Entry Panel"}
                  {isMaster && adminTab === "leaderboard" && "📊 Leaderboard Control"}
                  {isMaster && adminTab === "results" && "📝 Add & Edit Results"}
                  {isMaster && adminTab === "registration" && "👥 Registration"}
                  {isMaster && adminTab === "print" && "🖨️ Print & Download"}
                </h2>
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                  {isMaster && (
                    <>
                      <button onClick={handleClearPointsOnly} style={{ backgroundColor: "#f59e0b", color: "white", border: "none", padding: "6px 9px", borderRadius: "8px", cursor: "pointer", fontSize: "11px", fontWeight: "bold" }}>Reset Pts</button>
                      <button onClick={handleResetDatabase} style={{ backgroundColor: "#ef4444", color: "white", border: "none", padding: "6px 9px", borderRadius: "8px", cursor: "pointer", fontSize: "11px", fontWeight: "bold" }}>Clear ALL</button>
                    </>
                  )}
                  <button onClick={closeAdminPanel} style={{ backgroundColor: "#64748b", color: "white", border: "none", padding: "6px 10px", borderRadius: "8px", cursor: "pointer", fontSize: "11px", fontWeight: "bold" }}>Close ❌</button>
                </div>
              </div>

              {/* MASTER ONLY — TAB 1: LEADERBOARD CONTROL + CUSTOM POINTS + CHAMPIONS */}
              {isMaster && adminTab === "leaderboard" && (
                <>
                  <div style={{ marginBottom: "20px", paddingBottom: "20px", borderBottom: `1px solid ${theme.cardBorder}` }}>
                    <h3 style={{ marginTop: 0, fontSize: "16px" }}>📊 Publish & Live Leaderboard</h3>
                    <div style={{ marginBottom: "12px", backgroundColor: theme.accentBg, padding: "14px", borderRadius: "12px", border: `1px solid ${theme.accentBorder}` }}>
                      <input type="text" placeholder="Title (eg: After 10 Results...)" value={adminTitleInput} onChange={(e) => setAdminTitleInput(e.target.value)} style={{ ...inputStyle, marginBottom: "10px" }} />
                      <button onClick={handlePublishLeaderboard} style={{ ...btnStyle, backgroundColor: "#10b981", marginBottom: "8px" }}>🚀 Publish Live Scores to Public</button>
                      <button onClick={async () => await setDoc(doc(db, "settings", "config"), { showLeaderboard: !isLeaderboardVisible }, { merge: true })} style={{ ...btnStyle, backgroundColor: isLeaderboardVisible ? "#f59e0b" : theme.secondary }}>
                        {isLeaderboardVisible ? "Hide Leaderboard 🙈" : "Show Leaderboard 👁️"}
                      </button>
                    </div>
                    <div style={{ backgroundColor: theme.inputBg, padding: "12px", borderRadius: "10px", border: `1px dashed ${theme.primary}` }}>
                      <p style={{ margin: "0 0 8px 0", fontWeight: "bold", color: theme.primary, fontSize: "13px" }}>Live Admin Scores (Hidden):</p>
                      {leaderboard.length === 0 ? <p style={{ fontSize: "12px", color: theme.subtext, margin: 0 }}>No points yet.</p> : leaderboard.map((team, index) => (
                        <div key={index} style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", padding: "6px 0", borderBottom: `1px solid ${theme.cardBorder}` }}>
                          <span>{index + 1}. {team.team}</span>
                          <span style={{ fontWeight: "bold", color: theme.primary }}>{team.score} Pts</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ marginBottom: "20px", paddingBottom: "20px", borderBottom: `1px solid ${theme.cardBorder}` }}>
                    <h3 style={{ marginTop: 0, fontSize: "16px" }}>🌟 Add Custom Team Points</h3>
                    <select value={customTeam} onChange={(e) => setCustomTeam(e.target.value)} style={{ ...inputStyle, marginBottom: "8px" }}>
                      <option value="">-- Select Team --</option>
                      {uniqueTeams.map((t, i) => <option key={i} value={t}>{t}</option>)}
                    </select>
                    <div style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
                      <input type="number" placeholder="Points" value={customPoints} onChange={(e) => setCustomPoints(e.target.value)} style={{ ...inputStyle, width: "45%" }} />
                      <input type="text" placeholder="Reason (Optional)" value={customReason} onChange={(e) => setCustomReason(e.target.value)} style={{ ...inputStyle, width: "55%" }} />
                    </div>
                    <button onClick={handleAddCustomPoints} style={{ ...btnStyle, backgroundColor: "#7c3aed" }}>Add Custom Points</button>
                  </div>

                  <div>
                    <h3 style={{ marginTop: 0, fontSize: "16px" }}>👑 Champions (Kala & Sarga Prathibha)</h3>

                    {unlinkedGeneralList.length > 0 && (
                      <div style={{ backgroundColor: isDarkMode ? "#451a03" : "#fffbeb", border: "1px solid #f59e0b", borderRadius: "10px", padding: "10px 12px", marginBottom: "12px", fontSize: "12px", color: isDarkMode ? "#fde68a" : "#92400e", lineHeight: "1.5" }}>
                        ⚠️ <b>{unlinkedGeneralList.length}</b> General ചെസ്റ്റ് നമ്പറുകൾ Main ചെസ്റ്റ് നമ്പറുമായി ലിങ്ക് ചെയ്തിട്ടില്ല. Registration ടാബിൽ പോയി ലിങ്ക് ചെയ്താൽ അവയുടെ പോയിന്റുകളും ഒന്നിച്ച് കൂട്ടാം.
                      </div>
                    )}

                    <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
                      <button onClick={() => { setChampionTab("kala"); setExpandedTopStudent(null); }} style={{ ...btnStyle, backgroundColor: championTab === "kala" ? theme.primary : "#64748b", padding: "10px", fontSize: "13px" }}>
                        🏆 കലാപ്രതിഭ
                      </button>
                      <button onClick={() => { setChampionTab("sarga"); setExpandedTopStudent(null); }} style={{ ...btnStyle, backgroundColor: championTab === "sarga" ? theme.secondary : "#64748b", padding: "10px", fontSize: "13px" }}>
                        ✍️ സർഗപ്രതിഭ
                      </button>
                    </div>
                    <p style={{ fontSize: "11px", color: theme.subtext, marginTop: 0, marginBottom: "10px", lineHeight: "1.5" }}>
                      {championTab === "kala"
                        ? "Stage + Off-Stage (Main + linked General വ്യക്തിഗത ഇനങ്ങൾ); ഏതെങ്കിലും ഒരു സ്റ്റേജ് ഇനത്തിൽ A അല്ലെങ്കിൽ A+ നിർബന്ധം. (ഗ്രൂപ്പ് ഇനങ്ങൾ ഒഴിവാക്കി)."
                        : "Off-Stage (Main + linked General വ്യക്തിഗത ഇനങ്ങൾ) മാത്രം. (ഗ്രൂപ്പ് ഇനങ്ങൾ ഒഴിവാക്കി)."}
                    </p>
                    <select value={topStudentsCat} onChange={(e) => { setTopStudentsCat(e.target.value); setExpandedTopStudent(null); }} style={{ ...inputStyle, marginBottom: "12px" }}>
                      <option value="All">All Categories (Overall)</option>
                      {CATEGORIES.filter(c => c !== "General").map(c => <option key={c} value={c}>{c}</option>)}
                    </select>

                    <div style={{ backgroundColor: theme.inputBg, padding: "14px", borderRadius: "10px", border: `1px solid ${theme.inputBorder}` }}>
                      {activeChampionList.length === 0 ? (
                        <p style={{ textAlign: "center", color: theme.subtext, margin: 0, fontSize: "13px" }}>അർഹരായ വിദ്യാർത്ഥികൾ ഇല്ല.</p>
                      ) : activeChampionList.map((student, index) => (
                        <div key={student.mainChest} style={{ borderBottom: index < activeChampionList.length - 1 ? `1px dashed ${theme.inputBorder}` : "none", marginBottom: "10px", paddingBottom: "10px" }}>
                          <div onClick={() => setExpandedTopStudent(expandedTopStudent === student.mainChest ? null : student.mainChest)} style={{ display: "flex", justifyContent: "space-between", cursor: "pointer", alignItems: "center", gap: "8px" }}>
                            <span style={{ fontWeight: index === 0 ? "800" : "600", fontSize: "14px" }}>
                              {index === 0 ? (championTab === "kala" ? "🥇 കലാപ്രതിഭ" : "🥇 സർഗപ്രതിഭ") : index === 1 ? "🥈 2nd" : "🥉 3rd"} - {student.name}
                              {student.isUnlinkedGeneral && <span style={{ marginLeft: "6px", fontSize: "10px", color: "#f59e0b", fontWeight: "700" }}>(Unlinked General)</span>}
                              <span style={{ fontSize: "11px", color: theme.subtext, display: "block", marginTop: "2px" }}>
                                Chest: {student.mainChest}
                                {!student.isUnlinkedGeneral && student.generalChests.length > 0 ? ` • General: ${student.generalChests.join(", ")}` : ""}
                                {" • "}{student.category} • {student.team}
                              </span>
                            </span>
                            <span style={{ fontWeight: "bold", color: "#fff", backgroundColor: index === 0 ? theme.primary : theme.secondary, padding: "4px 10px", borderRadius: "12px", fontSize: "13px", whiteSpace: "nowrap" }}>
                              {student.totalPoints} Pts {expandedTopStudent === student.mainChest ? "▼" : "▶"}
                            </span>
                          </div>
                          {expandedTopStudent === student.mainChest && (
                            <div style={{ marginTop: "10px", backgroundColor: theme.cardBg, padding: "10px", borderRadius: "8px", border: `1px solid ${theme.cardBorder}` }}>
                              {student.details.map((item, idx) => (
                                <div key={idx} style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", padding: "4px 0", borderBottom: `1px solid ${theme.cardBorder}`, gap: "8px" }}>
                                  <span>
                                    {item.event} ({item.eventType}{item.eventCat.toLowerCase() === "general" ? ` • General #${item.chestNumber}` : ""}) {item.grade && <b>[{item.grade}]</b>}
                                  </span>
                                  <span style={{ fontWeight: "bold", color: "#10b981", whiteSpace: "nowrap" }}>+{item.points}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* BOTH ENTRY & MASTER — ADD & EDIT RESULTS */}
              {(isEntry || (isMaster && adminTab === "results")) && (
                <>
                  <div style={{ marginBottom: "20px", paddingBottom: "20px", borderBottom: `1px solid ${theme.cardBorder}` }}>
                    <h3 style={{ marginTop: 0, fontSize: "16px" }}>📋 Published Results (Search / Edit)</h3>
                    <input type="text" placeholder="🔍 Search events or result no..." value={resultSearchTerm} onChange={(e) => setResultSearchTerm(e.target.value)} style={{ ...inputStyle, marginBottom: "10px" }} />
                    <div style={{ maxHeight: "220px", overflowY: "auto", backgroundColor: theme.inputBg, padding: "8px", borderRadius: "10px", border: `1px solid ${theme.inputBorder}` }}>
                      {filteredResults.length === 0 ? <p style={{ fontSize: "13px", color: theme.subtext, textAlign: "center" }}>No results found.</p> : filteredResults.map((r, i) => (
                        <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px", borderBottom: i < filteredResults.length - 1 ? `1px solid ${theme.cardBorder}` : "none" }}>
                          <div>
                            <span style={{ fontWeight: "bold", fontSize: "13px" }}>{r.event}</span>
                            <span style={{ fontSize: "11px", color: theme.subtext, marginLeft: "6px" }}>({r.category})</span>
                            {r.resultNumber && <span style={{ fontSize: "10px", color: theme.primary, display: "block" }}>Result No: {r.resultNumber} • {r.eventType || "Stage"}</span>}
                          </div>
                          <button onClick={() => handleEditClick(r)} style={{ backgroundColor: theme.secondary, color: "white", border: "none", padding: "6px 10px", borderRadius: "6px", cursor: "pointer", fontSize: "11px", fontWeight: "bold" }}>Edit ✏️</button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div id="add-result-form">
                    <h3 style={{ marginTop: 0, fontSize: "16px" }}>➕ Add / Edit Result & Points</h3>
                    {isEditing && (
                      <div style={{ backgroundColor: "#fef3c7", padding: "10px", borderRadius: "10px", marginBottom: "12px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "6px" }}>
                        <span style={{ color: "#92400e", fontSize: "12px", fontWeight: "bold" }}>✏️ Editing: {resEvent} ({resCat})</span>
                        <div style={{ display: "flex", gap: "6px" }}>
                          <button onClick={resetAddForm} style={{ backgroundColor: "#64748b", color: "#fff", border: "none", padding: "5px 10px", borderRadius: "6px", cursor: "pointer", fontSize: "11px" }}>Cancel</button>
                          <button onClick={handleDeleteResult} style={{ backgroundColor: "#ef4444", color: "#fff", border: "none", padding: "5px 10px", borderRadius: "6px", cursor: "pointer", fontSize: "11px" }}>🗑️ Delete</button>
                        </div>
                      </div>
                    )}

                    <select value={resCat} onChange={(e) => { setResCat(e.target.value); if (!isEditing) setResEvent(""); }} disabled={isEditing} style={{ ...inputStyle, marginBottom: "10px" }}>
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <input list="admin-event-list" type="text" placeholder="Search & Select Event" value={resEvent} onChange={(e) => setResEvent(e.target.value)} disabled={isEditing || !resCat} style={{ ...inputStyle, marginBottom: "10px" }} />

                    <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
                      <input type="number" placeholder="Result No (eg: 10)" value={resNumber} onChange={(e) => setResNumber(e.target.value)} style={{ ...inputStyle, width: "50%" }} />
                      <select value={eventType} onChange={(e) => setEventType(e.target.value)} style={{ ...inputStyle, width: "50%" }}>
                        <option value="Stage">🎤 Stage Event</option>
                        <option value="Off-Stage">✍️ Off-Stage Event</option>
                      </select>
                    </div>

                    <div style={{ backgroundColor: theme.goldBg, padding: "10px", borderRadius: "10px", marginBottom: "14px", border: `1px solid ${theme.primary}` }}>
                      <label style={{ fontWeight: "bold", color: theme.primary, display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", fontSize: "13px" }}>
                        <input type="checkbox" checked={isGroupEvent} onChange={(e) => setIsGroupEvent(e.target.checked)} style={{ transform: "scale(1.2)" }} />
                        This is a Group Event (Team score only)
                      </label>
                    </div>

                    {renderWinnerInputs(firstWinners, 1, "🥇 1st Place", "#ea580c", isDarkMode ? "#2a1610" : "#fff7ed")}
                    {renderWinnerInputs(secondWinners, 2, "🥈 2nd Place", "#1d4ed8", isDarkMode ? "#172554" : "#eff6ff")}
                    {renderWinnerInputs(thirdWinners, 3, "🥉 3rd Place", "#10b981", isDarkMode ? "#064e3b" : "#ecfdf5")}
                    {renderWinnerInputs(otherParticipants, 4, "🌟 Other Grade Points (Hidden)", "#64748b", theme.inputBg)}

                    <button
                      onClick={handleAddResult}
                      disabled={isSaving}
                      style={{
                        ...btnStyle,
                        backgroundColor: isSaving ? "#94a3b8" : (isEditing ? "#10b981" : theme.primary),
                        cursor: isSaving ? "not-allowed" : "pointer"
                      }}
                    >
                      {isSaving ? "Saving... ⏳" : (isEditing ? "Update Result & Points ✅" : "Save Result & All Points 💾")}
                    </button>
                  </div>
                </>
              )}

              {/* MASTER ONLY — TAB 3: REGISTRATION & GENERAL CHEST LINKING */}
              {isMaster && adminTab === "registration" && (
                <>
                  <div style={{ marginBottom: "22px", paddingBottom: "20px", borderBottom: `1px solid ${theme.cardBorder}` }}>
                    <h3 style={{ marginTop: 0, fontSize: "16px" }}>👤 Student Registration (Bulk)</h3>
                    <p style={{ fontSize: "12px", color: theme.subtext, margin: "0 0 6px 0", lineHeight: "1.5" }}>
                      <b>Main Categories:</b> ChestNo, Name, Category, Team<br />
                      <b>General (Optional 5th column to link):</b> ChestNo, Name, General, Team, MainChestNo
                    </p>
                    <textarea
                      rows="4"
                      placeholder={"101, Ali, Nova, Qasi Alba\n501, Ali, General, Qasi Alba, 101"}
                      value={bulkData}
                      onChange={(e) => setBulkData(e.target.value)}
                      style={{ ...inputStyle, marginBottom: "10px" }}
                    />
                    <button onClick={handleBulkRegister} style={{ ...btnStyle, backgroundColor: "#0d9488" }}>Save Students 💾</button>
                  </div>

                  {/* GENERAL <-> MAIN CHEST LINKING STATUS */}
                  <div style={{ marginBottom: "22px", paddingBottom: "20px", borderBottom: `1px solid ${theme.cardBorder}` }}>
                    <h3 style={{ marginTop: 0, fontSize: "16px" }}>🔗 General ↔ Main Chest Linking</h3>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "12px", fontSize: "11px", fontWeight: "700" }}>
                      <span style={{ backgroundColor: theme.accentBg, color: theme.secondary, border: `1px solid ${theme.accentBorder}`, padding: "4px 8px", borderRadius: "8px" }}>
                        Main: {mainRows.length}
                      </span>
                      <span style={{ backgroundColor: isDarkMode ? "#2e1065" : "#f3e8ff", color: isDarkMode ? "#d8b4fe" : "#7c3aed", padding: "4px 8px", borderRadius: "8px" }}>
                        General: {generalStatusList.length}
                      </span>
                      <span style={{ backgroundColor: isDarkMode ? "#064e3b" : "#ecfdf5", color: "#10b981", padding: "4px 8px", borderRadius: "8px" }}>
                        Linked: {generalStatusList.length - unlinkedGeneralList.length}
                      </span>
                      <span style={{ backgroundColor: unlinkedGeneralList.length > 0 ? (isDarkMode ? "#451a03" : "#fffbeb") : theme.inputBg, color: unlinkedGeneralList.length > 0 ? "#d97706" : theme.subtext, padding: "4px 8px", borderRadius: "8px" }}>
                        Unlinked: {unlinkedGeneralList.length}
                      </span>
                    </div>

                    {generalStatusList.length === 0 ? (
                      <p style={{ fontSize: "12px", color: theme.subtext, margin: 0 }}>General വിഭാഗത്തിൽ വിദ്യാർത്ഥികളെ ചേർത്തിട്ടില്ല.</p>
                    ) : unlinkedGeneralList.length === 0 ? (
                      <p style={{ fontSize: "12px", color: "#10b981", fontWeight: "bold", margin: 0 }}>✅ എല്ലാ General ചെസ്റ്റ് നമ്പറുകളും Main ചെസ്റ്റ് നമ്പറുമായി ലിങ്ക് ചെയ്തിട്ടുണ്ട്!</p>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                        <p style={{ fontSize: "11px", color: theme.subtext, margin: 0 }}>
                          താഴെയുള്ള General എൻട്രികൾ പേര്/ടീം വെച്ച് തനിയെ മാച്ച് ആയില്ല (അല്ലെങ്കിൽ ഒരേ പേരിൽ ഒന്നിലധികം പേരുണ്ട്). ശരിയായ Main ചെസ്റ്റ് നമ്പർ തിരഞ്ഞെടുത്ത് <b>Link</b> അമർത്തുക:
                        </p>
                        {unlinkedGeneralList.map((g) => {
                          const sortedMains = [...mainRows].sort((a, b) => {
                            const sameTeamA = normalizeKey(a.team) === normalizeKey(g.team) ? 0 : 1;
                            const sameTeamB = normalizeKey(b.team) === normalizeKey(g.team) ? 0 : 1;
                            if (sameTeamA !== sameTeamB) return sameTeamA - sameTeamB;
                            return a.chestNumber.localeCompare(b.chestNumber, undefined, { numeric: true });
                          });
                          return (
                            <div key={g.id} style={{ backgroundColor: theme.inputBg, padding: "10px", borderRadius: "10px", border: `1px solid ${g.status === "ambiguous" ? "#f59e0b" : theme.inputBorder}` }}>
                              <div style={{ fontSize: "12px", fontWeight: "bold", marginBottom: "6px" }}>
                                #{g.chestNumber} - {g.name} ({g.team})
                                {g.status === "ambiguous" && <span style={{ color: "#f59e0b", marginLeft: "6px" }}>• Same Name Found</span>}
                              </div>
                              <div style={{ display: "flex", gap: "6px" }}>
                                <select
                                  value={linkDrafts[g.id] || ""}
                                  onChange={(e) => setLinkDrafts(prev => ({ ...prev, [g.id]: e.target.value }))}
                                  style={{ ...inputStyle, padding: "8px", fontSize: "12px", width: "74%" }}
                                >
                                  <option value="">-- Select Main Chest --</option>
                                  {sortedMains.map(m => (
                                    <option key={m.chestNumber} value={m.chestNumber}>
                                      #{m.chestNumber} - {m.name} ({m.category}, {m.team})
                                    </option>
                                  ))}
                                </select>
                                <button
                                  onClick={() => {
                                    if (!linkDrafts[g.id]) return alert("Select a Main Chest Number first!");
                                    handleLinkGeneralStudent(g.id, linkDrafts[g.id]);
                                  }}
                                  style={{ width: "26%", backgroundColor: theme.primary, color: "#fff", border: "none", borderRadius: "8px", fontSize: "12px", fontWeight: "bold", cursor: "pointer" }}
                                >
                                  Link
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {manualLinkedList.length > 0 && (
                      <details style={{ marginTop: "12px" }}>
                        <summary style={{ fontSize: "12px", color: theme.subtext, cursor: "pointer", fontWeight: "600" }}>
                          Manually Linked Records ({manualLinkedList.length})
                        </summary>
                        <div style={{ marginTop: "8px", display: "flex", flexDirection: "column", gap: "6px" }}>
                          {manualLinkedList.map((g) => (
                            <div key={g.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "12px", backgroundColor: theme.inputBg, padding: "8px", borderRadius: "8px", border: `1px solid ${theme.cardBorder}`, gap: "6px" }}>
                              <span>#{g.chestNumber} ({g.name}) → <b>#{g.linkedTo.mainChest}</b> ({g.linkedTo.category})</span>
                              <button onClick={() => handleLinkGeneralStudent(g.id, "")} style={{ backgroundColor: "#64748b", color: "#fff", border: "none", borderRadius: "6px", padding: "4px 8px", fontSize: "10px", cursor: "pointer", fontWeight: "bold" }}>
                                Unlink
                              </button>
                            </div>
                          ))}
                        </div>
                      </details>
                    )}
                  </div>

                  <div>
                    <h3 style={{ marginTop: 0, fontSize: "16px" }}>🎯 Event Registration (Bulk)</h3>
                    <div style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
                      <select value={bulkEventCat} onChange={(e) => setBulkEventCat(e.target.value)} style={{ ...inputStyle, width: "55%" }}>
                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <button onClick={handleClearEvents} style={{ backgroundColor: "#f59e0b", color: "#fff", border: "none", borderRadius: "10px", cursor: "pointer", fontSize: "12px", fontWeight: "bold", width: "45%" }}>Clear Events 🧹</button>
                    </div>
                    <textarea rows="4" placeholder="Events: Qiraat, Speech, Essay..." value={bulkEventsData} onChange={(e) => setBulkEventsData(e.target.value)} style={{ ...inputStyle, marginBottom: "10px" }} />
                    <button onClick={handleBulkAddEvents} style={{ ...btnStyle, backgroundColor: theme.secondary }}>Save Events 💾</button>
                  </div>
                </>
              )}

              {/* MASTER ONLY — TAB 4: PRINT & DOWNLOAD */}
              {isMaster && adminTab === "print" && (
                <div>
                  <h3 style={{ marginTop: 0, fontSize: "16px" }}>🖨️ Print Category Results</h3>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <select value={printCategory} onChange={(e) => setPrintCategory(e.target.value)} style={{ ...inputStyle, width: "68%" }}>
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <button onClick={() => window.print()} style={{ ...btnStyle, backgroundColor: theme.secondary, width: "32%", padding: "10px" }}>Print 🖨️</button>
                  </div>
                  <div id="print-section" style={{ backgroundColor: theme.inputBg, padding: "16px", borderRadius: "10px", border: `1px solid ${theme.inputBorder}`, marginTop: "14px" }}>
                    <h2 style={{ textAlign: "center", textDecoration: "underline", marginTop: 0, fontSize: "18px" }}>Gulzar Results • {printCategory}</h2>
                    {printResultsList.length === 0 ? <p style={{ textAlign: "center", color: theme.subtext, fontSize: "13px" }}>No results found.</p> : printResultsList.map((r, i) => (
                      <div key={i} style={{ marginBottom: "12px", paddingBottom: "10px", borderBottom: "1px dashed #94a3b8" }}>
                        <h4 style={{ margin: "0 0 6px 0" }}>{i + 1}. {r.event} {r.resultNumber ? `(No: ${r.resultNumber})` : ""} {r.eventType ? `[${r.eventType}]` : ""}</h4>
                        <p style={{ margin: "3px 0", fontSize: "13px" }}><b>🥇 1st:</b> {r.rawWinners ? formatPrintWinner(r.rawWinners.first) : r.first || "-"}</p>
                        {(r.rawWinners?.second?.some(w => String(w.chest ?? "").trim() !== "") || (!r.rawWinners && r.second)) && (
                          <p style={{ margin: "3px 0", fontSize: "13px" }}><b>🥈 2nd:</b> {r.rawWinners ? formatPrintWinner(r.rawWinners.second) : r.second}</p>
                        )}
                        {(r.rawWinners?.third?.some(w => String(w.chest ?? "").trim() !== "") || (!r.rawWinners && r.third)) && (
                          <p style={{ margin: "3px 0", fontSize: "13px" }}><b>🥉 3rd:</b> {r.rawWinners ? formatPrintWinner(r.rawWinners.third) : r.third}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* MASTER ADMIN ONLY — BOTTOM REGISTRATION & EVENT OVERVIEW */}
              {isMaster && (
                <div style={{
                  marginTop: "24px",
                  paddingTop: "18px",
                  borderTop: `2px dashed ${theme.cardBorder}`
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", gap: "8px" }}>
                    <h4 style={{ margin: 0, fontSize: "14px", color: theme.text, letterSpacing: "0.2px" }}>
                      📊 Registration Overview
                    </h4>
                    <button
                      onClick={fetchData}
                      style={{
                        backgroundColor: theme.inputBg,
                        color: theme.secondary,
                        border: `1px solid ${theme.inputBorder}`,
                        borderRadius: "8px",
                        padding: "4px 10px",
                        fontSize: "11px",
                        fontWeight: "700",
                        cursor: "pointer"
                      }}
                    >
                      🔄 Refresh
                    </button>
                  </div>

                  {/* 4 Key Count Cards */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "10px", marginBottom: "12px" }}>
                    <div style={{ backgroundColor: theme.inputBg, border: `1px solid ${theme.inputBorder}`, borderRadius: "12px", padding: "12px 10px", textAlign: "center" }}>
                      <div style={{ fontFamily: "'Quantico', sans-serif", fontSize: "24px", fontWeight: "700", color: theme.primary, lineHeight: 1.1 }}>
                        {mainRows.length}
                      </div>
                      <div style={{ fontSize: "11px", fontWeight: "700", color: theme.text, marginTop: "4px" }}>
                        Students (Main)
                      </div>
                      <div style={{ fontSize: "10px", color: theme.subtext, marginTop: "2px" }}>
                        Unique: {unifiedList.length}
                      </div>
                    </div>

                    <div style={{ backgroundColor: theme.inputBg, border: `1px solid ${theme.inputBorder}`, borderRadius: "12px", padding: "12px 10px", textAlign: "center" }}>
                      <div style={{ fontFamily: "'Quantico', sans-serif", fontSize: "24px", fontWeight: "700", color: "#7c3aed", lineHeight: 1.1 }}>
                        {generalStatusList.length}
                      </div>
                      <div style={{ fontSize: "11px", fontWeight: "700", color: theme.text, marginTop: "4px" }}>
                        General Chests
                      </div>
                      <div style={{ fontSize: "10px", color: unlinkedGeneralList.length > 0 ? "#d97706" : "#10b981", marginTop: "2px", fontWeight: "600" }}>
                        {adminStats.linkedGeneralCount} linked{unlinkedGeneralList.length > 0 ? ` • ${unlinkedGeneralList.length} unlinked` : ""}
                      </div>
                    </div>

                    <div style={{ backgroundColor: theme.inputBg, border: `1px solid ${theme.inputBorder}`, borderRadius: "12px", padding: "12px 10px", textAlign: "center" }}>
                      <div style={{ fontFamily: "'Quantico', sans-serif", fontSize: "24px", fontWeight: "700", color: theme.secondary, lineHeight: 1.1 }}>
                        {adminStats.totalEvents}
                      </div>
                      <div style={{ fontSize: "11px", fontWeight: "700", color: theme.text, marginTop: "4px" }}>
                        Registered Events
                      </div>
                      <div style={{ fontSize: "10px", color: theme.subtext, marginTop: "2px" }}>
                        Total Chests: {adminStats.uniqueChestEntries}
                      </div>
                    </div>

                    <div style={{ backgroundColor: theme.inputBg, border: `1px solid ${theme.inputBorder}`, borderRadius: "12px", padding: "12px 10px", textAlign: "center" }}>
                      <div style={{ fontFamily: "'Quantico', sans-serif", fontSize: "24px", fontWeight: "700", color: "#10b981", lineHeight: 1.1 }}>
                        {allResults.length}
                      </div>
                      <div style={{ fontSize: "11px", fontWeight: "700", color: theme.text, marginTop: "4px" }}>
                        Published Results
                      </div>
                      <div style={{ fontSize: "10px", color: theme.subtext, marginTop: "2px" }}>
                        {adminStats.totalEvents > 0
                          ? `${Math.max(0, adminStats.totalEvents - allResults.length)} pending`
                          : "Results saved"}
                      </div>
                    </div>
                  </div>

                  {/* Category-wise Breakdown Pills */}
                  <div style={{ backgroundColor: theme.inputBg, border: `1px solid ${theme.cardBorder}`, borderRadius: "12px", padding: "12px", fontSize: "11px", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div>
                      <div style={{ fontWeight: "700", color: theme.subtext, marginBottom: "5px" }}>
                        Students by Category
                      </div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                        {CATEGORIES.map((cat) => (
                          <span
                            key={`sc-${cat}`}
                            style={{
                              backgroundColor: theme.cardBg,
                              border: `1px solid ${theme.cardBorder}`,
                              borderRadius: "8px",
                              padding: "3px 8px",
                              fontWeight: "600",
                              color: theme.text
                            }}
                          >
                            {cat}: <b style={{ color: theme.primary }}>{adminStats.studentsByCat[cat] || 0}</b>
                          </span>
                        ))}
                        {adminStats.otherCategoryStudents > 0 && (
                          <span style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.cardBorder}`, borderRadius: "8px", padding: "3px 8px", fontWeight: "600", color: theme.text }}>
                            Other: <b style={{ color: "#f59e0b" }}>{adminStats.otherCategoryStudents}</b>
                          </span>
                        )}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontWeight: "700", color: theme.subtext, marginBottom: "5px" }}>
                        Events by Category
                      </div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                        {CATEGORIES.map((cat) => (
                          <span
                            key={`ec-${cat}`}
                            style={{
                              backgroundColor: theme.cardBg,
                              border: `1px solid ${theme.cardBorder}`,
                              borderRadius: "8px",
                              padding: "3px 8px",
                              fontWeight: "600",
                              color: theme.text
                            }}
                          >
                            {cat}: <b style={{ color: theme.secondary }}>{adminStats.eventsByCat[cat] || 0}</b>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontWeight: "700", color: theme.subtext, marginBottom: "5px" }}>
                        Students by Team (Main)
                      </div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                        {Object.entries(adminStats.studentsByTeam).map(([teamName, count]) => (
                          <span
                            key={`st-${teamName}`}
                            style={{
                              backgroundColor: theme.cardBg,
                              border: `1px solid ${theme.cardBorder}`,
                              borderRadius: "8px",
                              padding: "3px 8px",
                              fontWeight: "600",
                              color: theme.text
                            }}
                          >
                            {teamName}: <b style={{ color: "#0d9488" }}>{count}</b>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {adminStats.duplicateDbRows > 0 && (
                    <p style={{ margin: "8px 0 0 0", fontSize: "11px", color: "#d97706", fontWeight: "600", textAlign: "center" }}>
                      ⚠️ Database-ൽ {adminStats.duplicateDbRows} duplicate chest record(s) ഉണ്ട് — മുകളിൽ unique എണ്ണമാണ് കാണിക്കുന്നത്.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* VERY BOTTOM ADMIN / DATA ENTRY ACCESS FOOTER */}
      <div onClick={handleAdminLogin} style={{
        textAlign: "center",
        padding: "18px 16px 26px 16px",
        color: isHomeView || isTwilightPublicPage ? "rgba(255,255,255,0.55)" : theme.subtext,
        backgroundColor: isHomeView ? "#060a14" : isPointsPage ? "#191336" : isTwilightPublicPage ? "#09081c" : "transparent",
        borderTop: isHomeView || isTwilightPublicPage ? "1px solid rgba(255,255,255,0.08)" : "none",
        fontSize: "12px",
        cursor: "pointer",
        userSelect: "none"
      }}>
        © 2027 Gulzar Committee • ICS Academy 🔒
      </div>
    </div>
  );
}