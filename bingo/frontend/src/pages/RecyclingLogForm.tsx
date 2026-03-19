import React, { useState } from "react";
import AppShell from "../components/AppShell";
import { LS_KEYS, readLS } from "../lib/geo";
import type { NearbyBin, RecyclingLogEntryFE, WasteType, RecyclingLogInsert, RecyclingEntriesInsert } from "../lib/types";
import { useNavigate } from "react-router-dom";
import RecyclingEntryForm from "../components/RecyclingEntryForm"
import supabase from "../supabaseClient";

export default function RecyclingLogForm(): React.ReactElement {
  const nav = useNavigate();

  const bin: NearbyBin | null = readLS<NearbyBin | null>(LS_KEYS.lastValidatedBin, null);
  const wasteTypes: WasteType[] = bin?.waste_type_ids.map((id, i) => ({
    id,
    name: bin.waste_types[i],
  })) || [];
  const [success, setSuccess] = useState(false);

  async function handleSubmit(entries: RecyclingLogEntryFE[]) {
    if (!bin) {
      alert("Location validation missing. Please start from the Recycling Log page.");
      nav("/me/recycling-log");
      return;
    }
    const totalPoints = entries.reduce((sum, entry) => sum + (entry.quantity), 0);

    const createLogData: RecyclingLogInsert = {
      bin_id: bin.id,
      total_points: totalPoints,
    };

    const { data, error: logError } = await supabase
      .from("recycling_logs")
      .insert(createLogData)
      .select("id")
      .single();

    if (logError || !data) {
      console.error("Error creating recycling log:", logError);
      alert("There was an error submitting your recycling log. Please try again.");
      return;
    }

    const logId = data.id;

    const recyclingLogEntries: RecyclingEntriesInsert[] = entries.map(entry => ({
      waste_type_id: entry.waste_type_id,
      quantity: entry.quantity,
      points: entry.quantity, // 1 point per item recycled
      recycling_log_id: logId,
    }));

    const { error: entriesError } = await supabase
      .from("recycling_entries")
      .insert(recyclingLogEntries);

    if (entriesError) {
      console.error("Error creating recycling log entries:", entriesError.message);
      alert("There was an error submitting your recycling log entries. Please try again.");
      return;
    }

    setSuccess(true);
  }

  function handleCloseSuccess() {
    setSuccess(false);
    nav("/me/recycling-log");
  }

  return (
    <AppShell>
      <div className="px-4 lg:px-8 py-6">
        <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
          Log Activity
        </h1>

        <div className="mt-4 text-slate-300">
          <span className="text-slate-400">You are recycling at</span>{" "}
          <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-100">
            <span role="img" aria-label="pin">📍</span>
            {bin?.name ?? "—"}
          </span>
        </div>

        <div className="mt-4">
          <RecyclingEntryForm
            types={wasteTypes}
            onSubmit={handleSubmit}
            busy={false}
          />
        </div>
      </div>

      {success && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white p-6 rounded-xl shadow-lg text-center">
            <h2 className="text-lg font-semibold text-emerald-600">Success!</h2>
            <p className="dark:text-slate-800">Your recycling log was submitted.</p>
            <button
              onClick={() => handleCloseSuccess()}
              className="mt-4 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </AppShell>
  );
}
