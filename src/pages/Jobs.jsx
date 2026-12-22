import { useState } from 'react';
import api, { useFetch, errorText } from '../api';
import { useStore } from '../context';
import { Form, State } from '../components/ui';

const jobFields = [['title', 'Job title'], ['company', 'Company'], ['location', 'Location'], ['salary', 'Salary', 'text', true], ['description', 'Description', 'textarea']];

function Applications({ employer }) {
  const apps = useFetch('/applications');
  const update = async (id, status) => {
    try { await api.put(`/applications/${id}`, { status }); apps.reload(); } catch (e) { alert(errorText(e)); }
  };
  return <><h2>{employer ? 'Applicants' : 'My applications'}</h2><State {...apps}>{list => list.map(a => <div key={a._id} className="card mb-2">
    <h3>{a.job?.title} ({a.status})</h3>
    {employer && <><p>{a.seeker?.name}, {a.seeker?.email}</p><p>{a.coverLetter}</p>
      {/^https?:\/\//i.test(a.resume) && <a className="underline" href={a.resume} target="_blank" rel="noreferrer">Open résumé</a>}
      <select aria-label="Status" className="input" value={a.status} onChange={e => update(a._id, e.target.value)}>
        {['Submitted', 'Shortlisted', 'Rejected', 'Hired'].map(s => <option key={s}>{s}</option>)}
      </select></>}
  </div>)}</State></>;
}
export default function Jobs() {
  const { user } = useStore();
  const employer = user?.role === 'employer';
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);
  const jobs = useFetch(employer ? '/my-jobs' : `/jobs?q=${encodeURIComponent(q)}`);
  const remove = async id => {
    if (!confirm('Delete this job and its applications?')) return;
    try { await api.delete(`/jobs/${id}`); jobs.reload(); } catch (e) { alert(errorText(e)); }
  };
  const save = async v => {
    await (open ? api.put(`/jobs/${open}`, v) : api.post('/jobs', v));
    setOpen(null); jobs.reload();
  };
  return <>
    <h1>{employer ? 'Your job listings' : 'Work with us and our partners'}</h1>
    {employer ? <Form key={open || 'new'} fields={jobFields} initial={jobs.data?.find(j => j._id === open)} label={open ? 'Save job' : 'Post job'} onSubmit={save} />
      : <input className="input mb-4" aria-label="Search jobs" placeholder="Search title, company or location" onChange={e => setQ(e.target.value)} />}
    <State {...jobs}>{list => list.map(j => <div key={j._id} className="card mb-2">
      <h3>{j.title}, {j.company}</h3><p>{j.location} {j.salary}</p><p className="mb-2">{j.description}</p>
      {employer ? <div className="flex gap-2"><button className="btn" onClick={() => setOpen(j._id)}>Edit</button><button className="btn" onClick={() => remove(j._id)}>Delete</button></div>
        : user?.role === 'jobseeker' ? open === j._id
          ? <Form label="Send application" fields={[['resume', 'Résumé link', 'url'], ['coverLetter', 'Cover letter', 'textarea', true]]} onSubmit={v => api.post(`/jobs/${j._id}/apply`, v)} />
          : <button className="btn" onClick={() => setOpen(j._id)}>Apply</button>
        : !user && <p>Sign in as a job seeker to apply.</p>}
    </div>)}</State>
    {(employer || user?.role === 'jobseeker') && <Applications employer={employer} />}
  </>;
}
