import React from "react";
import AppShell from "../components/AppShell";
import Challenges from "./Challenges";

export default function PrivateHome(): React.ReactElement {
  return (
    <AppShell>
      <div className="min-h-screen w-full px-6 py-10 bg-background">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Header Section */}
          <div className="text-center space-y-2">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">
              Welcome Back 👋
            </h1>
            <p className="text-muted-foreground text-sm md:text-base">
              Continue your recycling journey and earn BinGo points!
            </p>
          </div>

          {/* Statistics or Quick Info (optional) */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-card border border-border rounded-2xl p-5 text-center shadow-sm">
              <p className="text-2xl font-bold text-primary">125</p>
              <p className="text-sm text-muted-foreground">Total Points</p>
            </div>
            <div className="bg-card border border-border rounded-2xl p-5 text-center shadow-sm">
              <p className="text-2xl font-bold text-emerald-600">5</p>
              <p className="text-sm text-muted-foreground">Challenges Completed</p>
            </div>
            <div className="bg-card border border-border rounded-2xl p-5 text-center shadow-sm">
              <p className="text-2xl font-bold text-blue-500">3</p>
              <p className="text-sm text-muted-foreground">Events Joined</p>
            </div>
            <div className="bg-card border border-border rounded-2xl p-5 text-center shadow-sm">
              <p className="text-2xl font-bold text-orange-500">12</p>
              <p className="text-sm text-muted-foreground">Days Active</p>
            </div>
          </div>

          {/* Challenges Section */}
          <div className="mt-10">
            <h2 className="text-2xl font-semibold mb-3 text-foreground">
              Your Challenges
            </h2>
            <p className="text-sm text-muted-foreground mb-4">
              Pick an activity below to learn and earn rewards.
            </p>
            <Challenges />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
