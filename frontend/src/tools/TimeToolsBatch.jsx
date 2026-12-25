import { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Flag, Bell, Copy, Check } from 'lucide-react';

const WORLD_ZONES = [
  { label: 'India (IST)', tz: 'Asia/Kolkata' },
  { label: 'UTC (Universal)', tz: 'UTC' },
  { label: 'New York (EST/EDT)', tz: 'America/New_York' },
  { label: 'Los Angeles (PST/PDT)', tz: 'America/Los_Angeles' },
  { label: 'London (GMT/BST)', tz: 'Europe/London' },
  { label: 'Dubai (GST)', tz: 'Asia/Dubai' },
  { label: 'Singapore (SGT)', tz: 'Asia/Singapore' },
  { label: 'Tokyo (JST)', tz: 'Asia/Tokyo' },
];

export default function TimeToolsBatch({ toolId }) {
  const [now, setNow] = useState(new Date());
  const [copied, setCopied] = useState('');

  // 1. Time Zone Converter states
  const [baseDateTime, setBaseDateTime] = useState('2026-12-25T10:00');
  const [targetTz, setTargetTz] = useState('America/New_York');

  // 2. Date Difference & Business Days states
  const [startDate, setStartDate] = useState('2026-01-01');
  const [endDate, setEndDate] = useState('2026-12-31');

  // 3. Countdown / Stopwatch / Alarm states
  const [timerTab, setTimerTab] = useState('countdown'); // 'countdown' | 'stopwatch' | 'alarm'
  const [cdMins, setCdMins] = useState(5);
  const [cdSecsLeft, setCdSecsLeft] = useState(300);
  const [cdRunning, setCdRunning] = useState(false);

  const [swMs, setSwMs] = useState(0);
  const [swRunning, setSwRunning] = useState(false);
  const [laps, setLaps] = useState([]);

  const [alarmTime, setAlarmTime] = useState('07:00');
  const [alarmActive, setAlarmActive] = useState(false);
  const [alarmTriggered, setAlarmTriggered] = useState(false);

  // 4. Calendar & Leap Year states
  const [calYear, setCalYear] = useState(new Date().getFullYear());
  const [calMonth, setCalMonth] = useState(new Date().getMonth());

  // 5. Week Number & Age in Days states
  const [inspectDate, setInspectDate] = useState(new Date().toISOString().split('T')[0]);
  const [birthDate, setBirthDate] = useState('2000-01-01');

  // 6. Unix Timestamp & Date Format states
  const [epochInput, setEpochInput] = useState(String(Math.floor(Date.now() / 1000)));
  const [formatDateStr, setFormatDateStr] = useState(new Date().toISOString().slice(0, 16));

  // 7. Meeting Time Planner states
  const [istHour, setIstHour] = useState(19); // 7 PM IST default

  // Audio beep helper (Web Audio API — zero external audio file needed)
  const playBeep = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.45);
    } catch {}
  };

  useEffect(() => {
    const id = setInterval(() => {
      const d = new Date();
      setNow(d);

      if (alarmActive) {
        const hhmm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
        if (hhmm === alarmTime && d.getSeconds() === 0) {
          setAlarmTriggered(true);
          playBeep();
        }
      }
    }, 1000);
    return () => clearInterval(id);
  }, [alarmActive, alarmTime]);

  useEffect(() => {
    if (!cdRunning) return;
    const id = setInterval(() => {
      setCdSecsLeft((prev) => {
        if (prev <= 1) {
          setCdRunning(false);
          playBeep();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [cdRunning]);

  useEffect(() => {
    if (!swRunning) return;
    const id = setInterval(() => setSwMs((p) => p + 50), 50);
    return () => clearInterval(id);
  }, [swRunning]);

  const copyVal = (val) => {
    navigator.clipboard.writeText(val);
    setCopied(val);
    setTimeout(() => setCopied(''), 1500);
  };

  // =========================================================================
  // 1. WORLD CLOCK / TIME ZONE CONVERTER
  // =========================================================================
  if (toolId.includes('world-clock')) {
    const parsedBase = new Date(baseDateTime);
    const convertedStr = !isNaN(parsedBase.getTime())
      ? parsedBase.toLocaleString('en-US', {
          timeZone: targetTz,
          weekday: 'short',
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      : 'Invalid date';

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {WORLD_ZONES.map((z) => (
            <div key={z.tz} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
              <div className="text-xs font-semibold text-slate-500 truncate">{z.label}</div>
              <div className="text-lg font-mono font-bold text-slate-900 mt-1">
                {now.toLocaleTimeString('en-US', { timeZone: z.tz, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </div>
              <div className="text-[11px] text-slate-400">
                {now.toLocaleDateString('en-US', { timeZone: z.tz, weekday: 'short', month: 'short', day: 'numeric' })}
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl space-y-3">
          <span className="block text-xs font-bold uppercase text-indigo-800">Local Time → Target Time Zone Converter</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl">
            <input
              type="datetime-local"
              value={baseDateTime}
              onChange={(e) => setBaseDateTime(e.target.value)}
              className="p-2.5 border border-slate-300 rounded-lg text-sm bg-white"
            />
            <select
              value={targetTz}
              onChange={(e) => setTargetTz(e.target.value)}
              className="p-2.5 border border-slate-300 rounded-lg text-sm bg-white"
            >
              {WORLD_ZONES.map((z) => (
                <option key={z.tz} value={z.tz}>{z.label}</option>
              ))}
            </select>
          </div>
          <div className="text-sm font-bold text-indigo-950">
            Converted Time: <span className="font-mono text-indigo-700">{convertedStr}</span>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. DATE DIFFERENCE / BUSINESS DAYS / WORKING DAYS CALCULATOR
  // =========================================================================
  if (toolId.includes('date-difference')) {
    let d1 = new Date(startDate);
    let d2 = new Date(endDate);
    if (d1 > d2) [d1, d2] = [d2, d1];

    const totalDays = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
    let workingDays = 0;
    let weekendDays = 0;
    const cursor = new Date(d1);
    while (cursor <= d2) {
      const day = cursor.getDay();
      if (day === 0 || day === 6) weekendDays++;
      else workingDays++;
      cursor.setDate(cursor.getDate() + 1);
    }

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Start Date</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">End Date</label>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 bg-slate-900 text-white rounded-xl">
            <div className="text-xs text-slate-400">Total Calendar Days</div>
            <div className="text-2xl font-bold text-emerald-400 mt-1">{totalDays.toLocaleString()} days</div>
            <div className="text-xs text-slate-400 mt-0.5">~{(totalDays / 7).toFixed(1)} weeks</div>
          </div>
          <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl">
            <div className="text-xs font-semibold text-indigo-700">Working / Business Days</div>
            <div className="text-2xl font-bold text-indigo-950 mt-1">{workingDays.toLocaleString()} days</div>
            <div className="text-xs text-indigo-600 mt-0.5">Monday – Friday (inclusive)</div>
          </div>
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
            <div className="text-xs font-semibold text-slate-500">Weekend Days</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{weekendDays.toLocaleString()} days</div>
            <div className="text-xs text-slate-500 mt-0.5">Saturdays & Sundays</div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. COUNTDOWN TIMER / STOPWATCH / ALARM CLOCK
  // =========================================================================
  if (toolId.includes('countdown-timer')) {
    const cdM = String(Math.floor(cdSecsLeft / 60)).padStart(2, '0');
    const cdS = String(cdSecsLeft % 60).padStart(2, '0');

    const formatSw = (ms) => {
      const mins = String(Math.floor(ms / 60000)).padStart(2, '0');
      const secs = String(Math.floor((ms % 60000) / 1000)).padStart(2, '0');
      const centi = String(Math.floor((ms % 1000) / 10)).padStart(2, '0');
      return `${mins}:${secs}.${centi}`;
    };

    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          {[
            { id: 'countdown', label: 'Countdown Timer' },
            { id: 'stopwatch', label: 'Stopwatch + Laps' },
            { id: 'alarm', label: 'Alarm Clock' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTimerTab(t.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg ${timerTab === t.id ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {timerTab === 'countdown' && (
          <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl max-w-sm text-center space-y-4">
            <div className="flex justify-center items-center gap-2 text-xs">
              <span>Minutes:</span>
              <input
                type="number"
                min="1"
                max="180"
                value={cdMins}
                onChange={(e) => {
                  const m = Number(e.target.value) || 1;
                  setCdMins(m);
                  setCdRunning(false);
                  setCdSecsLeft(m * 60);
                }}
                className="w-20 p-1.5 border rounded-lg text-center font-bold bg-white"
              />
            </div>

            <div className="text-5xl font-mono font-bold text-indigo-600">{cdM}:{cdS}</div>

            <div className="flex justify-center gap-2">
              <button onClick={() => setCdRunning(true)} className="inline-flex items-center gap-1 px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-lg">
                <Play className="w-3.5 h-3.5" /> Start
              </button>
              <button onClick={() => setCdRunning(false)} className="inline-flex items-center gap-1 px-4 py-2 bg-amber-500 text-white text-xs font-semibold rounded-lg">
                <Pause className="w-3.5 h-3.5" /> Pause
              </button>
              <button onClick={() => { setCdRunning(false); setCdSecsLeft(cdMins * 60); }} className="inline-flex items-center gap-1 px-4 py-2 bg-slate-800 text-white text-xs font-semibold rounded-lg">
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
          </div>
        )}

        {timerTab === 'stopwatch' && (
          <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl max-w-sm text-center space-y-4">
            <div className="text-4xl font-mono font-bold text-slate-900">{formatSw(swMs)}</div>
            <div className="flex justify-center gap-2">
              <button onClick={() => setSwRunning(true)} className="px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-lg">Start</button>
              <button onClick={() => setSwRunning(false)} className="px-4 py-2 bg-amber-500 text-white text-xs font-semibold rounded-lg">Stop</button>
              <button onClick={() => setLaps((p) => [formatSw(swMs), ...p])} className="inline-flex items-center gap-1 px-3 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
                <Flag className="w-3.5 h-3.5" /> Lap
              </button>
              <button onClick={() => { setSwRunning(false); setSwMs(0); setLaps([]); }} className="px-3 py-2 bg-slate-800 text-white text-xs font-semibold rounded-lg">Reset</button>
            </div>

            {laps.length > 0 && (
              <div className="max-h-32 overflow-y-auto text-xs font-mono bg-white border rounded-lg p-2 space-y-1">
                {laps.map((l, i) => (
                  <div key={i} className="flex justify-between px-2">
                    <span className="text-slate-400">Lap {laps.length - i}</span>
                    <span className="font-bold">{l}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {timerTab === 'alarm' && (
          <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl max-w-sm space-y-4">
            <div className="text-xs text-slate-500">Current Time: <strong className="font-mono text-slate-900">{now.toLocaleTimeString()}</strong></div>
            <input type="time" value={alarmTime} onChange={(e) => setAlarmTime(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-lg font-mono bg-white" />
            <button
              onClick={() => {
                setAlarmActive((a) => !a);
                setAlarmTriggered(false);
              }}
              className={`w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold rounded-lg ${
                alarmActive ? 'bg-rose-600 text-white' : 'bg-indigo-600 text-white'
              }`}
            >
              <Bell className="w-4 h-4" />
              {alarmActive ? `Alarm Armed for ${alarmTime} (Click to Cancel)` : `Set Alarm for ${alarmTime}`}
            </button>
            {alarmTriggered && (
              <div className="p-3 bg-amber-100 border border-amber-300 text-amber-900 rounded-lg text-xs font-bold text-center">
                ⏰ ALARM RINGING! ({alarmTime})
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 4. CALENDAR GENERATOR / LEAP YEAR CHECKER
  // =========================================================================
  if (toolId.includes('calendar')) {
    const y = Number(calYear) || 2026;
    const m = Number(calMonth);
    const isLeap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    const firstDay = new Date(y, m, 1).getDay();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    const cells = [
      ...Array(firstDay).fill(null),
      ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <select value={calMonth} onChange={(e) => setCalMonth(e.target.value)} className="p-2.5 border border-slate-300 rounded-lg text-sm">
            {monthNames.map((name, idx) => (
              <option key={name} value={idx}>{name}</option>
            ))}
          </select>
          <input type="number" value={calYear} onChange={(e) => setCalYear(e.target.value)} className="w-28 p-2.5 border border-slate-300 rounded-lg text-sm" />
          <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${isLeap ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'}`}>
            {y}: {isLeap ? 'Leap Year (366 days)' : 'Common Year (365 days)'}
          </span>
        </div>

        <div className="max-w-md border border-slate-200 rounded-xl overflow-hidden bg-white">
          <div className="grid grid-cols-7 bg-indigo-600 text-white text-center text-xs font-bold py-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d}>{d}</div>)}
          </div>
          <div className="grid grid-cols-7 text-center text-xs divide-x divide-y divide-slate-100">
            {cells.map((dayNum, idx) => (
              <div key={idx} className={`py-2.5 ${dayNum ? 'font-semibold text-slate-800' : 'bg-slate-50'}`}>
                {dayNum || ''}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 5. WEEK NUMBER / AGE IN DAYS CALCULATOR
  // =========================================================================
  if (toolId.includes('week-number')) {
    const target = new Date(inspectDate);
    const startOfYear = new Date(target.getFullYear(), 0, 1);
    const dayOfYear = Math.floor((target - startOfYear) / (1000 * 60 * 60 * 24)) + 1;
    const weekNum = Math.ceil((dayOfYear + startOfYear.getDay()) / 7);

    const birth = new Date(birthDate);
    const ageDays = Math.max(0, Math.floor((now - birth) / (1000 * 60 * 60 * 24)));

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
          <span className="block text-xs font-bold uppercase text-slate-600">Week Number & Day of Year</span>
          <input type="date" value={inspectDate} onChange={(e) => setInspectDate(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white" />
          <div className="p-3 bg-slate-900 text-emerald-300 rounded-xl text-sm space-y-1">
            <div>Week Number: <strong>Week {weekNum}</strong></div>
            <div>Day of Year: <strong>Day {dayOfYear}</strong></div>
          </div>
        </div>

        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
          <span className="block text-xs font-bold uppercase text-slate-600">Age in Days, Hours & Minutes</span>
          <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white" />
          <div className="p-3 bg-indigo-950 text-sky-300 rounded-xl text-sm space-y-1">
            <div>Total Days: <strong>{ageDays.toLocaleString()} days</strong></div>
            <div>Total Hours: <strong>{(ageDays * 24).toLocaleString()} hours</strong></div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 6. UNIX TIMESTAMP / DATE FORMAT CONVERTER
  // =========================================================================
  if (toolId.includes('unix-timestamp')) {
    const num = Number(epochInput);
    const ms = epochInput.trim().length >= 13 ? num : num * 1000;
    const fromEpoch = new Date(ms);
    const formattedObj = new Date(formatDateStr);

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
            <span className="block text-xs font-bold uppercase text-slate-600">Unix Epoch → Formatted Dates</span>
            <input type="number" value={epochInput} onChange={(e) => setEpochInput(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm font-mono bg-white" />
            {!isNaN(fromEpoch.getTime()) && (
              <div className="p-3 bg-slate-900 text-emerald-300 rounded-xl text-xs font-mono space-y-1">
                <div>ISO 8601: {fromEpoch.toISOString()}</div>
                <div>UTC: {fromEpoch.toUTCString()}</div>
                <div>Indian (DD/MM/YYYY): {fromEpoch.toLocaleDateString('en-IN')}</div>
              </div>
            )}
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
            <span className="block text-xs font-bold uppercase text-slate-600">Date Picker → All Formats</span>
            <input type="datetime-local" value={formatDateStr} onChange={(e) => setFormatDateStr(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white" />
            {!isNaN(formattedObj.getTime()) && (
              <div className="p-3 bg-slate-900 text-sky-300 rounded-xl text-xs font-mono space-y-1">
                <div>Unix Seconds: {Math.floor(formattedObj.getTime() / 1000)}</div>
                <div>US Format: {formattedObj.toLocaleDateString('en-US')}</div>
                <div>Full String: {formattedObj.toDateString()}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 7. GLOBAL MEETING TIME PLANNER
  // =========================================================================
  const plannerZones = [
    { city: 'India (IST)', offset: 5.5 },
    { city: 'London (GMT)', offset: 0 },
    { city: 'Dubai (GST)', offset: 4 },
    { city: 'Singapore (SGT)', offset: 8 },
    { city: 'New York (EST)', offset: -5 },
    { city: 'San Francisco (PST)', offset: -8 },
  ];

  const formatHourLabel = (utcHourFloat) => {
    const wrapped = ((utcHourFloat % 24) + 24) % 24;
    const h = Math.floor(wrapped);
    const m = Math.round((wrapped - h) * 60);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
  };

  const utcBase = Number(istHour) - 5.5;

  return (
    <div className="space-y-4">
      <div className="max-w-md space-y-1">
        <label className="block text-xs font-semibold text-slate-600">
          Select India (IST) Meeting Hour: <strong>{formatHourLabel(Number(istHour))} IST</strong>
        </label>
        <input
          type="range"
          min="0"
          max="23"
          value={istHour}
          onChange={(e) => setIstHour(e.target.value)}
          className="w-full"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {plannerZones.map((pz) => {
          const localFloat = ((utcBase + pz.offset) % 24 + 24) % 24;
          const isWorkHours = localFloat >= 9 && localFloat <= 18;
          return (
            <div
              key={pz.city}
              className={`p-4 rounded-xl border ${
                isWorkHours ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-700">{pz.city}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isWorkHours ? 'bg-emerald-200 text-emerald-900' : 'bg-slate-200 text-slate-600'}`}>
                  {isWorkHours ? 'Work Hours' : 'Off Hours'}
                </span>
              </div>
              <div className="text-xl font-mono font-bold text-slate-900 mt-1.5">
                {formatHourLabel(localFloat)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
