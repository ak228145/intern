import React, { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
export default function App() {
  const [sessions, setSessions] = useState([]);
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  async function load() {
    setLoading(true); setError("");
    try {
      const r = await fetch(`${API}/sessions${topic ? `?topic=${encodeURIComponent(topic)}` : ""}`);
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Could not load sessions");
      setSessions(data);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, [topic]);

  async function book(e) {
    e.preventDefault(); if (!selected) return;
    setBusy(true); setNotice(""); setError("");
    try {
      const r = await fetch(`${API}/bookings`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId: selected._id, attendeeName: name, attendeeEmail: email }) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Booking failed");
      setNotice(`You're booked! Booking reference: ${data.booking._id}`);
      setSelected(null); setName(""); setEmail(""); await load();
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  return <main className="shell">
    <header><div className="brand">Study<span>Swap</span></div><span className="tag">LEARN TOGETHER</span></header>
    <section className="hero"><p className="eyebrow">YOUR CAMPUS, YOUR COMMUNITY</p><h1>Make learning<br/><em>a shared experience.</em></h1><p>Discover small peer-led sessions, share what you know, and learn something new.</p></section>
    <section className="toolbar"><div><h2>Upcoming sessions</h2><p>Find your next study partner.</p></div><label className="search">⌕ <input aria-label="Filter by topic" value={topic} onChange={e=>setTopic(e.target.value)} placeholder="Search a topic..." /></label></section>
    {notice && <div className="notice" role="status">{notice}</div>}
    {error && <div className="error" role="alert">{error} <button onClick={load}>Retry</button></div>}
    {loading ? <p className="state">Loading sessions…</p> : sessions.length === 0 ? <p className="state">No sessions found. Try another topic.</p> :
      <section className="cards">{sessions.map(s=><article className="card" key={s._id}>
        <div className="card-top"><span className="topic">{s.topic}</span><span className={s.availablePlaces ? "available" : "full"}>{s.availablePlaces ? `${s.availablePlaces} places left` : "Full"}</span></div>
        <h3>{s.title}</h3><p>{s.description}</p>
        <div className="meta"><span>◷ {new Date(s.startsAt).toLocaleString()}</span><span>◉ {s.durationMinutes} min</span><span>⌖ {s.location}</span></div>
        <div className="card-bottom"><span>Hosted by <b>{s.hostName}</b></span><button disabled={!s.availablePlaces} onClick={()=>setSelected(s)}>Book a place <span>↗</span></button></div>
      </article>)}</section>}
    <footer>StudySwap · A peer-learning project</footer>
    {selected && <div className="overlay" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setSelected(null);}}><form className="modal" onSubmit={book}>
      <button type="button" className="close" aria-label="Close booking form" onClick={()=>setSelected(null)}>×</button><p className="eyebrow">RESERVE YOUR PLACE</p><h2>{selected.title}</h2><p>Enter your details to confirm a place.</p>
      <label>Your name<input required minLength="2" maxLength="80" value={name} onChange={e=>setName(e.target.value)} /></label>
      <label>Email address<input required type="email" maxLength="254" value={email} onChange={e=>setEmail(e.target.value)} /></label>
      <button className="submit" disabled={busy}>{busy ? "Booking…" : "Confirm booking"}</button>
    </form></div>}
  </main>;
}
