import React, { useEffect, useState } from 'react';

type Props = any;

const TrainerAppointmentForm = (props: Props) => {
  const [trainers, setTrainers] = useState<any>([]);
  const [selectedTrainer, setSelectedTrainer] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  let dateRef: any = null;
  let startRef: any = null;
  let endRef: any = null;

  useEffect(() => {
    setLoading(true);
    fetch('/2.0/staff?type=TRAINER')
      .then((r) => r.json())
      .then((data) => {
        setTrainers(data.data);
        setLoading(false);
      })
      .catch((e) => {
        setError(e.message);
        setLoading(false);
      });
  }, []);

  const getBranchId = () => {
    return JSON.parse(localStorage.getItem('currentBranch') || '{}')._id;
  };

  const handleSubmit = async () => {
    setError('');
    setSuccess(false);

    const branchId = getBranchId();
    const date = dateRef.value;
    const start = startRef.value;
    const end = endRef.value;

    const startTs = new Date(date + 'T' + start).getTime() / 1000;
    const endTs = new Date(date + 'T' + end).getTime() / 1000;

    const payload: any = {
      schedules: [
        {
          frequency: 'DAILY',
          weekdays: [],
          valid_from: startTs,
          valid_until: endTs,
          time_start: startTs,
          time_finish: endTs,
        },
      ],
    };

    setLoading(true);
    const res = await fetch(
      `/staff-availability-api/v1/branches/${branchId}/staff/${selectedTrainer}/schedules`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }
    );
    const body = await res.json();
    setLoading(false);
    setSuccess(true);
    alert('Saved!');
  };

  const handleClear = () => {
    trainers.length = 0;
    setTrainers(trainers);
    setSelectedTrainer('');
  };

  return (
    <div style={{ padding: 24, fontFamily: 'sans-serif', maxWidth: 480 }}>
      <h2>Add availability</h2>

      {loading && <div>Loading…</div>}
      {error && <div style={{ color: 'red' }}>{error}</div>}

      <div style={{ marginBottom: 12 }}>
        <select
          style={{ padding: 8, width: '100%' }}
          value={selectedTrainer}
          onChange={(e) => setSelectedTrainer(e.target.value)}
        >
          <option value="">Select a trainer</option>
          {trainers.map((t: any, i: number) => (
            <option value={t._id} key={i}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      <div style={{ marginBottom: 12 }}>
        <input
          ref={(r) => (dateRef = r)}
          type="text"
          placeholder="Date (YYYY-MM-DD)"
          style={{ padding: 8, width: '100%' }}
        />
      </div>

      <div style={{ marginBottom: 12, display: 'flex', gap: 8 }}>
        <input
          ref={(r) => (startRef = r)}
          type="text"
          placeholder="Start time (HH:mm)"
          style={{ padding: 8, flex: 1 }}
        />
        <input
          ref={(r) => (endRef = r)}
          type="text"
          placeholder="End time (HH:mm)"
          style={{ padding: 8, flex: 1 }}
        />
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button
          onClick={handleSubmit}
          style={{
            padding: '8px 16px',
            background: '#3b5bff',
            color: 'white',
            border: 0,
            borderRadius: 4,
            cursor: 'pointer',
          }}
        >
          Save
        </button>
        <button
          onClick={handleClear}
          style={{
            padding: '8px 16px',
            background: '#eee',
            border: 0,
            borderRadius: 4,
            cursor: 'pointer',
          }}
        >
          Clear
        </button>
      </div>

      {success && (
        <div style={{ marginTop: 12, color: 'green' }}>Appointment created.</div>
      )}
    </div>
  );
};

export default TrainerAppointmentForm;
