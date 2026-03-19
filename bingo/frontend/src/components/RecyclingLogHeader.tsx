import React from "react"
import { LoadingSpinner } from "./LoadingSpinner";

type RecyclingLogHeaderProps = {
  setPickerOpen: (open: boolean) => void;
  handleCheckLocation: () => void;
  isVerifyingLocation: boolean;
  chosen: { name: string } | null;
}

export default function RecyclingLogHeader({ setPickerOpen, handleCheckLocation, isVerifyingLocation, chosen }: RecyclingLogHeaderProps): React.ReactElement {
  return (
    <div className="text-slate-600 dark:text-white w-full">
      <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
        Recycling Log
      </h1>
      <div className="flex items-center justify-between w-full max-w-md">
        <div className="mt-2 text-sm w-48">
          <p>Selected bin:</p>
          <button
            className="text-left flex items-center py-1"
            onClick={() => setPickerOpen(true)}
          >
            <span className="font-semibold">{chosen ? chosen.name : ""}</span>

            <div className="ml-1 px-2 py-1 hover:text-emerald-700">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="w-4 h-4 text-emerald-600"
              >
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.25a.75.75 0 01-1.06 0L5.21 8.27a.75.75 0 01.02-1.06z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
          </button>
        </div>
        <div className="flex flex-col">
          <button
            onClick={handleCheckLocation}
            className="rounded-lg bg-emerald-600 relative flex items-center flex-col justify-center text-white px-4 py-2.5 font-semibold hover:bg-emerald-700 disabled:opacity-60"
            disabled={isVerifyingLocation}
          >
            {isVerifyingLocation ? (
              <>
                <LoadingSpinner />
                Verifying location...
              </>
            ) : (
              "Log Activity"
            )}
          </button>
        </div>

      </div>
    </div>
  )
}
