export default function LocReqPrompt() {
  return (
    <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-900">
      <p className="text-sm font-medium">Enable location</p>
      <p className="text-xs">We use your location to find nearby bins.</p>
      <button
        onClick={() => navigator.geolocation.getCurrentPosition(()=>{}, ()=>{})}
        className="mt-2 rounded-lg bg-amber-600 px-3 py-1.5 text-white"
      >
        Allow location
      </button>
    </div>
  );
}
