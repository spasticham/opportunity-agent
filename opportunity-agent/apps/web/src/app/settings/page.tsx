'use client';

import Nav from '../../components/Nav';
import { useState } from 'react';

const CATEGORIES = ['software', 'product', 'analyst', 'venture_capital', 'private_equity', 'search_fund', 'consulting'];

export default function SettingsPage() {
  const [fullName, setFullName] = useState('');
  const [school, setSchool] = useState('');
  const [major, setMajor] = useState('');
  const [gradYear, setGradYear] = useState('2027');
  const [workAuth, setWorkAuth] = useState('US citizen');
  const [categories, setCategories] = useState<string[]>(['software']);
  const [locations, setLocations] = useState('New York, Remote');
  const [rolesWanted, setRolesWanted] = useState('intern, internship, analyst');
  const [rolesExcluded, setRolesExcluded] = useState('senior, manager, director');
  const [searchStyle, setSearchStyle] = useState('selective');
  const [resumeText, setResumeText] = useState('');
  const [sampleEmail, setSampleEmail] = useState('');
  const [tone, setTone] = useState('concise, professional, curious');
  const [bannedPhrases, setBannedPhrases] = useState('I am passionate about, dream company');
  const [saved, setSaved] = useState(false);

  function toggleCat(cat: string) {
    setCategories((prev) => prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]);
  }

  async function handleSave() {
    const config = {
      broadCategories: categories,
      keywords: ['intern', 'internship', ...rolesWanted.split(',').map((s) => s.trim()).filter(Boolean)],
      locations: locations.split(',').map((s) => s.trim()).filter(Boolean),
      organizationTypes: ['startup'],
      includeOutreachOnly: true,
      graduationYear: Number(gradYear) || undefined,
      workAuthorization: workAuth || undefined,
      sources: [],
      userProfile: {
        fullName: fullName || undefined,
        graduationYear: Number(gradYear) || undefined,
        major: major || undefined,
        school: school || undefined,
        workAuthorization: workAuth || undefined,
        targetCategories: categories,
        preferredLocations: locations.split(',').map((s) => s.trim()).filter(Boolean),
        rolesWanted: rolesWanted.split(',').map((s) => s.trim()).filter(Boolean),
        rolesExcluded: rolesExcluded.split(',').map((s) => s.trim()).filter(Boolean),
        searchStyle
      },
      outreachStyleProfile: {
        sampleEmailText: sampleEmail,
        toneDescriptors: tone.split(',').map((s) => s.trim()).filter(Boolean),
        doNotUsePhrases: bannedPhrases.split(',').map((s) => s.trim()).filter(Boolean)
      }
    };

    const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    await fetch(`${API}/api/config/upload`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config)
    });

    if (resumeText.trim()) {
      await fetch(`${API}/api/resume/upload`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: resumeText, filename: 'resume.txt' })
      });
    }

    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <>
      <Nav />
      <div className="container">
        <h1>Settings</h1>
        <p className="subtitle">Configure your profile, search preferences, and outreach style.</p>
        {saved && <div className="toast">✓ Saved successfully</div>}

        <div className="card">
          <h2>Your Profile</h2>
          <label>Full Name</label>
          <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Jane Doe" />
          <label>School</label>
          <input type="text" value={school} onChange={(e) => setSchool(e.target.value)} placeholder="Example University" />
          <label>Major</label>
          <input type="text" value={major} onChange={(e) => setMajor(e.target.value)} placeholder="Economics and Computer Science" />
          <label>Graduation Year</label>
          <input type="text" value={gradYear} onChange={(e) => setGradYear(e.target.value)} />
          <label>Work Authorization</label>
          <input type="text" value={workAuth} onChange={(e) => setWorkAuth(e.target.value)} />
        </div>

        <div className="card">
          <h2>Search Preferences</h2>
          <label>Categories</label>
          <div className="flex flex-wrap" style={{ marginBottom: 8 }}>
            {CATEGORIES.map((cat) => (
              <button key={cat} className={categories.includes(cat) ? 'btn btn-primary' : 'btn btn-outline'} onClick={() => toggleCat(cat)} style={{ marginBottom: 4, padding: '6px 14px', fontSize: '0.8rem' }}>{cat.replace('_', ' ')}</button>
            ))}
          </div>
          <label>Locations (comma-separated)</label>
          <input type="text" value={locations} onChange={(e) => setLocations(e.target.value)} />
          <label>Roles Wanted (comma-separated)</label>
          <input type="text" value={rolesWanted} onChange={(e) => setRolesWanted(e.target.value)} />
          <label>Roles Excluded (comma-separated)</label>
          <input type="text" value={rolesExcluded} onChange={(e) => setRolesExcluded(e.target.value)} />
          <label>Search Style</label>
          <select value={searchStyle} onChange={(e) => setSearchStyle(e.target.value)}>
            <option value="broad">Broad — more results, wider net</option>
            <option value="selective">Selective — higher quality, tighter filter</option>
          </select>
        </div>

        <div className="card">
          <h2>Resume</h2>
          <label>Paste your resume text</label>
          <textarea value={resumeText} onChange={(e) => setResumeText(e.target.value)} placeholder="Paste your resume here..." style={{ minHeight: 200 }} />
        </div>

        <div className="card">
          <h2>Email Style</h2>
          <label>Sample email you would send</label>
          <textarea value={sampleEmail} onChange={(e) => setSampleEmail(e.target.value)} placeholder="Hi [Name], I'm reaching out because..." />
          <label>Tone descriptors (comma-separated)</label>
          <input type="text" value={tone} onChange={(e) => setTone(e.target.value)} />
          <label>Phrases to avoid (comma-separated)</label>
          <input type="text" value={bannedPhrases} onChange={(e) => setBannedPhrases(e.target.value)} />
        </div>

        <div className="mt-4" style={{ marginBottom: 48 }}>
          <button className="btn btn-success" onClick={handleSave} style={{ padding: '12px 32px', fontSize: '0.95rem' }}>Save Config & Resume</button>
        </div>
      </div>
    </>
  );
}
