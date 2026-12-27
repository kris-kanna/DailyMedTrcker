"use client";

import { FormEvent, useEffect, useState } from "react";
import { supabase, supabaseConfigured } from "@/lib/supabase";

type Member = { id: string; name: string; relationship: string };
type Medication = {
  id: string; member_id: string; name: string; strength: string;
  instructions: string; schedule_label: string; quantity_remaining: number | null;
};

export default function Home() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [members, setMembers] = useState<Member[]>([]);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [selectedMember, setSelectedMember] = useState("");
  const [memberName, setMemberName] = useState("");
  const [relationship, setRelationship] = useState("Family member");
  const [medName, setMedName] = useState("");
  const [strength, setStrength] = useState("");
  const [instructions, setInstructions] = useState("");
  const [schedule, setSchedule] = useState("As prescribed");
  const [quantity, setQuantity] = useState("");

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) void loadData();
  }, [session]);

  async function loadData() {
    if (!supabase) return;
    const { data: memberRows, error: memberError } = await supabase
      .from("family_members").select("id,name,relationship").order("name");
    if (memberError) { setMessage(memberError.message); return; }
    const nextMembers = (memberRows || []) as Member[];
    setMembers(nextMembers);
    if (!selectedMember && nextMembers.length) setSelectedMember(nextMembers[0].id);
    const { data: medRows, error: medError } = await supabase
      .from("medications").select("id,member_id,name,strength,instructions,schedule_label,quantity_remaining")
      .order("name");
    if (medError) { setMessage(medError.message); return; }
    setMedications((medRows || []) as Medication[]);
  }

  async function signIn(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setMessage("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setMessage(error.message);
  }

  async function signOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
    setMembers([]); setMedications([]); setSelectedMember("");
  }

  async function addMember(e: FormEvent) {
    e.preventDefault();
    if (!supabase || !memberName.trim()) return;
    const { error } = await supabase.from("family_members").insert({
      name: memberName.trim(), relationship
    });
    if (error) { setMessage(error.message); return; }
    setMemberName(""); setMessage("Family member added."); await loadData();
  }

  async function addMedication(e: FormEvent) {
    e.preventDefault();
    if (!supabase || !selectedMember || !medName.trim()) return;
    const parsedQuantity = quantity.trim() === "" ? null : Number(quantity);
    if (parsedQuantity !== null && (!Number.isInteger(parsedQuantity) || parsedQuantity < 0)) {
      setMessage("Quantity must be a whole number of zero or more."); return;
    }
    const { error } = await supabase.from("medications").insert({
      member_id: selectedMember,
      name: medName.trim(),
      strength: strength.trim(),
      instructions: instructions.trim(),
      schedule_label: schedule,
      quantity_remaining: parsedQuantity
    });
    if (error) { setMessage(error.message); return; }
    setMedName(""); setStrength(""); setInstructions(""); setQuantity("");
    setMessage("Medication saved."); await loadData();
  }

  if (!supabaseConfigured) return (
    <main className="container stack">
      <header className="panel" style={{background:"#115e59",color:"white"}}>
        <h1 style={{fontSize:32,fontWeight:800}}>Family MedTrack</h1>
        <p>Private family medication management</p>
      </header>
      <section className="panel stack">
        <h2 style={{fontSize:22,fontWeight:700}}>Connect your secure database</h2>
        <p>Add your Supabase project URL and anon key to a local <code>.env.local</code> file. See the README for setup instructions.</p>
        <p className="muted">No family or medication data is being collected by this starter until you connect and configure Supabase.</p>
      </section>
    </main>
  );

  if (loading) return <main className="container">Loading…</main>;

  if (!session) return (
    <main className="container stack" style={{maxWidth:480,paddingTop:70}}>
      <header className="panel" style={{background:"#115e59",color:"white"}}>
        <h1 style={{fontSize:30,fontWeight:800}}>Family MedTrack</h1>
        <p>Administrator sign-in</p>
      </header>
      <form className="panel stack" onSubmit={signIn}>
        <h2 style={{fontSize:21,fontWeight:700}}>Sign in</h2>
        <label className="stack">Administrator email
          <input className="field" type="email" required value={email} onChange={e=>setEmail(e.target.value)} autoComplete="username" />
        </label>
        <label className="stack">Password
          <input className="field" type="password" required value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" />
        </label>
        <button className="primary">Sign in</button>
        <p className="muted">Accounts are created by the administrator in the Supabase dashboard. Public sign-up is intentionally not enabled.</p>
        {message && <p role="alert">{message}</p>}
      </form>
    </main>
  );

  const visibleMeds = medications.filter(m => m.member_id === selectedMember);

  return (
    <main>
      <header style={{background:"#115e59",color:"white",padding:"24px"}}>
        <div className="row" style={{maxWidth:1100,margin:"auto"}}>
          <div><h1 style={{fontSize:30,fontWeight:800}}>Family MedTrack</h1><p style={{color:"#ccfbf1"}}>Family medication management</p></div>
          <button className="secondary" onClick={signOut}>Sign out</button>
        </div>
      </header>
      <div className="container stack">
        <div className="grid">
          <section className="panel"><p className="muted">Family members</p><strong style={{fontSize:30}}>{members.length}</strong></section>
          <section className="panel"><p className="muted">Medication records</p><strong style={{fontSize:30}}>{medications.length}</strong></section>
          <section className="panel"><p className="muted">Administrator</p><strong style={{fontSize:16}}>{session.user.email}</strong></section>
        </div>

        {message && <p role="status" className="panel">{message}</p>}

        <section className="panel stack">
          <div className="row"><h2 style={{fontSize:21,fontWeight:700}}>Family members</h2><span className="tag">Administrator view</span></div>
          <div className="row">
            {members.map(m=><button key={m.id} className={selectedMember===m.id?"primary":"secondary"} onClick={()=>setSelectedMember(m.id)}>{m.name}</button>)}
          </div>
          <hr />
          <form onSubmit={addMember} className="grid">
            <input className="field" placeholder="Family member name" value={memberName} onChange={e=>setMemberName(e.target.value)} required />
            <select className="field" value={relationship} onChange={e=>setRelationship(e.target.value)}>
              <option>Family member</option><option>Spouse</option><option>Child</option><option>Parent</option><option>Care recipient</option><option>Other</option>
            </select>
            <button className="primary">Add family member</button>
          </form>
        </section>

        <section className="panel stack">
          <h2 style={{fontSize:21,fontWeight:700}}>Medications</h2>
          {!selectedMember ? <p className="muted">Add a family member to begin.</p> :
            visibleMeds.length===0 ? <p className="muted">No medications recorded for this family member yet.</p> :
            visibleMeds.map(m=><div key={m.id} className="row" style={{border:"1px solid #e2e8f0",borderRadius:10,padding:14}}>
              <div><strong>{m.name}</strong><p className="muted">{m.strength || "Strength not entered"} · {m.schedule_label}</p><p className="muted">{m.instructions}</p></div>
              <span className="tag">{m.quantity_remaining === null ? "Quantity not tracked" : `${m.quantity_remaining} remaining`}</span>
            </div>)
          }
        </section>

        <section className="panel stack">
          <h2 style={{fontSize:21,fontWeight:700}}>Add medication</h2>
          <form onSubmit={addMedication} className="grid">
            <input className="field" placeholder="Medication name" value={medName} onChange={e=>setMedName(e.target.value)} required />
            <input className="field" placeholder="Strength (e.g. 10 mg)" value={strength} onChange={e=>setStrength(e.target.value)} />
            <input className="field" placeholder="Instructions (as prescribed)" value={instructions} onChange={e=>setInstructions(e.target.value)} />
            <select className="field" value={schedule} onChange={e=>setSchedule(e.target.value)}>
              <option>As prescribed</option><option>Morning</option><option>Afternoon</option><option>Evening</option><option>Bedtime</option><option>Other</option>
            </select>
            <input className="field" type="number" min="0" step="1" placeholder="Quantity remaining (optional)" value={quantity} onChange={e=>setQuantity(e.target.value)} />
            <button className="primary" disabled={!selectedMember}>Save medication</button>
          </form>
          <p className="muted">This starter stores medication details only. It does not yet schedule reminders or record doses taken.</p>
        </section>
        <p className="muted" style={{textAlign:"center",paddingBottom:20}}>Family MedTrack · Keep medication instructions aligned with the prescribing clinician and pharmacy.</p>
      </div>
    </main>
  );
}
