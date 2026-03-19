export default function LocationRequest(){
  const ask = () => navigator.geolocation.getCurrentPosition(
    () => window.location.assign("/map"),
    () => alert("Location denied. You can still view bins, but distance is disabled.")
  );
  return (
    <div className="mx-auto max-w-screen-sm px-6 pt-8">
      <h1 className="text-xl font-semibold">Enable location</h1>
      <p className="mt-2 text-sm text-zinc-600">We use your location to show nearby bins.</p>
      <button onClick={ask} className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-white">Allow location</button>
      <button onClick={()=>window.location.assign("/map")}
              className="ml-2 rounded-lg border px-4 py-2">Skip</button>
    </div>
  );
}
