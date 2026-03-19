import type { Database, Tables, TablesInsert } from "./database.types";

// bins
export type Bins = Tables<"bins_bin">;
export type NearbyBins = Database["public"]["Functions"]["nearby_bins_paged"]["Returns"];
export type BinsBboxArgs = Database["public"]["Functions"]["bins_in_bbox"]["Args"];
export type NearbyBin = NearbyBins[number];
export type WasteType = Tables<"bins_wastetype">;

// recycling logs
export type RecyclingLogCardsResponse = {
  has_more: boolean;
  items: RecyclingLogCardContent[];
};
export type RecyclingLogCardContent = {
  log_id: number;
  day_local: string;
  bin_name: string;
  total_points: number;
  entries: RecyclingLogEntry[];
};
export type RecyclingLogEntry = {
  waste_type_id: number;
  waste_type_name: string;
  quantity: number;
};
export type MonthlyRecyclingCount = Database["public"]["Functions"]["monthly_recycle_day_counts"]["Returns"][number];

export type RecyclingLogInsert = TablesInsert<"recycling_logs">;
export type RecyclingEntriesInsert = TablesInsert<"recycling_entries">;
export type RecyclingLogEntryFE = { // for frontend form use
  waste_type_id: Tables<"recycling_entries">["waste_type_id"];
  quantity: Tables<"recycling_entries">["quantity"];
}

// events
export type EventEntry = Tables<"events_event"> & {
  current_participants?: number;
};export type EventRegistration = Tables<"events_eventregistration">;

// leaderboard
export type LeaderboardEntry = Database["public"]["Views"]["leaderboard_all_time"]["Row"];
export type Timeframe = 'monthly' | 'yearly' | 'alltime';

// bingo
interface BingoSquare {
  row: number;                // 1..5
  column: number;             // 1..5

  category: string;           // "recycling" | "minigame" | "event" | "points" | "free"
  subcategory: string | null; // "plastic" | "paper" | ... | null

  description: string;        // "Recycle 5 plastic items"
  isFreeSpace: boolean;       // true for center, else false

  target: number;             // required count/points/etc for this square
  progress: number;           // user's current progress
  isCompleted: boolean;       // true if they've satisfied the square
  completedAt: string | null; // timestamp (ISO) or null

  squareActive: boolean;      // ubs.is_active
}

export interface BingoCardPayload {
  userCardId: string;     // user_bingo_cards.id
  user_id: string;        // user_bingo_cards.user_id
  isWinner: boolean;      // user_bingo_cards.is_winner
  totalProgress: number;  // user_bingo_cards.total_progress
  isActive: boolean;      // user_bingo_cards.is_active

  bingoCard: {
    cardId: string;       // bingo_cards.id
    title: string;        // bingo_cards.title
    gridSize: number;     // bingo_cards.grid_size
    startDate: string;    // bingo_cards.start_date (ISO timestamptz)
    endDate: string;      // bingo_cards.end_date   (ISO timestamptz)
    isActive: boolean;    // bingo_cards.is_active

    squares: BingoSquare[]; // always length 25 if card is valid
  };
}

// minigames
export type Minigame = Tables<"minigames">;
export type MinigameSession = Tables<"minigame_sessions">;
export type MinigameSessionInsert = TablesInsert<"minigame_sessions">;
