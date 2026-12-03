import CityPicker from './CityPicker'

export default function BirthFields({ form, patch }) {
  return (
    <>
      <div className="fields">
        <label>
          Birth date
          <input
            type="date"
            required
            min="1900-01-01"
            max="2100-12-31"
            value={form.date}
            onChange={(e) => patch({ date: e.target.value })}
          />
        </label>
        <label>
          Birth time
          <input
            type="time"
            disabled={form.unknown}
            required={!form.unknown}
            value={form.time}
            onChange={(e) => patch({ time: e.target.value })}
          />
        </label>
        <label>
          Luck direction input
          <select
            value={form.gender}
            onChange={(e) => patch({ gender: e.target.value })}
          >
            <option value="">Skip luck timeline</option>
            <option value="female">Female</option>
            <option value="male">Male</option>
          </select>
        </label>
        <label>
          Day boundary
          <select
            value={form.dayBoundary}
            onChange={(e) => patch({ dayBoundary: e.target.value })}
          >
            <option value="00:00">00:00 · Midnight day change</option>
            <option value="23:00">23:00 · Early/Late Zi</option>
          </select>
        </label>
      </div>
      <div className="options">
        <label>
          <input
            type="checkbox"
            checked={form.unknown}
            onChange={(e) => patch({ unknown: e.target.checked })}
          />
          Unknown birth time
        </label>
        <label>
          <input
            type="checkbox"
            checked={form.solar}
            onChange={(e) => patch({ solar: e.target.checked })}
          />
          Use True Solar Time
        </label>
      </div>
      <CityPicker form={form} patch={patch} />
    </>
  )
}
