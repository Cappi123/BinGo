import { createClient, SupabaseClient } from "@supabase/supabase-js";

// -----------------------------------------------------------------------------
// CONFIG / CONSTANTS
// -----------------------------------------------------------------------------

type CategoryName = "recycling" | "minigame" | "event" | "points" | "free";

const CATEGORY_QUOTAS: Record<CategoryName, number> = {
  recycling: 12,
  minigame: 4,
  event: 3,
  points: 5,
  free: 1,
};

// "Subcategories" allowed per category. Matches bingo_squares.subcategory (varchar).
const CATEGORY_SUBCATS: Record<CategoryName, string[]> = {
  recycling: ["plastic", "paper", "metal", "glass", "lamps", "e-waste", "any"],
  minigame: ["completion"],
  event: ["attendance"],
  points: ["gained"],
  free: [],
};

const TARGET_RANGES: Record<
  CategoryName,
  Record<string, { min: number; max: number }>
> = {
  recycling: {
    plastic: { min: 5, max: 20 },
    paper: { min: 5, max: 25 },
    metal: { min: 3, max: 15 },
    glass: { min: 2, max: 10 },
    lamps: { min: 2, max: 5 },
    "e-waste": { min: 1, max: 3 },
    any: { min: 5, max: 20 },
  },
  minigame: {
    completion: { min: 1, max: 3 },
  },
  event: {
    attendance: { min: 1, max: 2 },
  },
  points: {
    gained: { min: 50, max: 300 },
  },
  free: {},
};

// -----------------------------------------------------------------------------
// TYPES
// -----------------------------------------------------------------------------

export interface SquareSpec {
  row: number;
  column: number;
  category: string | null; // 'free' will map to null category
  subcategory: string | null;
  target: number | null;
  description: string;
  is_free_space: boolean;
  is_active: boolean;
}

interface BingoCardRow {
  id: string;
  title: string;
  grid_size: number;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

// -----------------------------------------------------------------------------
// UTILS
// -----------------------------------------------------------------------------

function randIntInclusive(min: number, max: number): number {
  const lo = Math.ceil(min);
  const hi = Math.floor(max);
  return lo + Math.floor(Math.random() * (hi - lo + 1));
}

function chooseRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffleInPlace<T>(arr: T[]): void {
  for (let i = arr.length - 1; i >= 1; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

// -----------------------------------------------------------------------------
// STRATEGY + TEMPLATE METHOD
// -----------------------------------------------------------------------------

// Strategy interface: any task generator for a square.
interface SquareStrategy {
  buildSquare(row: number, column: number): SquareSpec;
}

// Template Method: shared algorithm to build a square row with common fields.
// Subclasses only provide category-specific details.
abstract class BaseSquareStrategy implements SquareStrategy {
  abstract categoryName: CategoryName;

  buildSquare(row: number, column: number): SquareSpec {
    const { subcategory, target, description } = this.generateCategoryDetails();

    return {
      row,
      column,
      category: this.categoryName, // stored as varchar on bingo_squares.category
      subcategory,
      target,
      description,
      is_free_space: false,
      is_active: true,
    };
  }

  // Hook: each concrete strategy defines how to pick subcategory/target/text.
  protected abstract generateCategoryDetails(): {
    subcategory: string;
    target: number;
    description: string;
  };
}

// Concrete strategies:

class RecyclingSquareStrategy extends BaseSquareStrategy {
  categoryName: CategoryName = "recycling";

  protected generateCategoryDetails() {
    const sub = chooseRandom(CATEGORY_SUBCATS.recycling);
    const range = TARGET_RANGES.recycling[sub];
    const tgt = randIntInclusive(range.min, range.max);

    return {
      subcategory: sub,
      target: tgt,
      description: `Recycle ${tgt} item(s) of type ${sub}`,
    };
  }
}

class MinigameSquareStrategy extends BaseSquareStrategy {
  categoryName: CategoryName = "minigame";

  protected generateCategoryDetails() {
    const sub = "completion";
    const range = TARGET_RANGES.minigame[sub];
    const tgt = randIntInclusive(range.min, range.max);

    return {
      subcategory: sub,
      target: tgt,
      description: `Complete the minigame ${tgt} time(s)`,
    };
  }
}

class EventSquareStrategy extends BaseSquareStrategy {
  categoryName: CategoryName = "event";

  protected generateCategoryDetails() {
    const sub = "attendance";
    const range = TARGET_RANGES.event[sub];
    const tgt = randIntInclusive(range.min, range.max);

    return {
      subcategory: sub,
      target: tgt,
      description: `Attend ${tgt} club event(s)`,
    };
  }
}

class PointsSquareStrategy extends BaseSquareStrategy {
  categoryName: CategoryName = "points";

  protected generateCategoryDetails() {
    const sub = "gained";
    const range = TARGET_RANGES.points[sub];
    const tgt = randIntInclusive(range.min, range.max);

    return {
      subcategory: sub,
      target: tgt,
      description: `Earn ${tgt} points`,
    };
  }
}

// Strategy registry allows us to pick generator by category name.
const STRATEGY_REGISTRY: Record<CategoryName, () => SquareStrategy> = {
  recycling: () => new RecyclingSquareStrategy(),
  minigame: () => new MinigameSquareStrategy(),
  event: () => new EventSquareStrategy(),
  points: () => new PointsSquareStrategy(),
  free: () => { throw new Error("Free space does not use a strategy"); },
};

// -----------------------------------------------------------------------------
// FACTORY METHOD
// -----------------------------------------------------------------------------

class BingoCardFactory {
  // Create the logical layout of categories across the board.
  // This decides which cell is recycling/minigame/etc. and which is free space.
  static createCardLayout(gridSize: number): Array<{
    row: number;
    column: number;
    category: CategoryName | "free";
  }> {
    // We'll treat center as "free".
    const center = {
      row: Math.floor(gridSize / 2),
      column: Math.floor(gridSize / 2),
    };

    // Build coordinate list for all cells except center.
    const coords: Array<{ row: number; column: number }> = [];
    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        if (r === center.row && c === center.column) continue;
        coords.push({ row: r, column: c });
      }
    }
    shuffleInPlace(coords);

    // Expand categories according to quotas.
    const categoryPool: CategoryName[] = [];
    (Object.keys(CATEGORY_QUOTAS) as CategoryName[]).forEach((cat) => {
      for (let i = 0; i < CATEGORY_QUOTAS[cat]; i++) {
        categoryPool.push(cat);
      }
    });

    // Sanity: we expect categoryPool.length == coords.length (which is gridSize^2 - 1).
    // If not, fix it by padding or truncating.
    const requiredSlots = coords.length;
    while (categoryPool.length < requiredSlots) {
      categoryPool.push("recycling"); // default filler
    }
    while (categoryPool.length > requiredSlots) {
      categoryPool.pop();
    }

    shuffleInPlace(categoryPool);

    // Pair coords with chosen categories.
    const assignments = coords.map((pos, i) => ({
      row: pos.row,
      column: pos.column,
      category: categoryPool[i],
    }));

    // Add the free center tile.
    assignments.push({
      row: center.row,
      column: center.column,
      category: "free",
    });

    return assignments;
  }

  // Turn the logical layout into full SquareSpec objects using strategies.
  static buildSquaresFromLayout(
    layout: Array<{ row: number; column: number; category: CategoryName | "free" }>
  ): SquareSpec[] {
    return layout.map((slot) => {
      if (slot.category === "free") {
        return {
          row: slot.row,
          column: slot.column,
          category: null,
          subcategory: null,
          target: null,
          description: "FREE SPACE",
          is_free_space: true,
          is_active: true,
        };
      }

      // Use Strategy to generate square details for this category.
      const stratFactory = STRATEGY_REGISTRY[slot.category];
      const strat = stratFactory();
      return strat.buildSquare(slot.row, slot.column);
    });
  }
}

// -----------------------------------------------------------------------------
// FACADE / REPOSITORY
// -----------------------------------------------------------------------------

class BingoRepo {
  constructor(private sb: SupabaseClient) {}

  // "Idempotent" creator/fetcher for bingo_cards.
  // We'll try to reuse an active card with same (title,start_date,end_date).
  async getOrCreateCard(input: {
    title: string;
    grid_size: number;
    start_date: string; // ISO timestamps
    end_date: string;
  }): Promise<BingoCardRow> {
    const { title, grid_size, start_date, end_date } = input;

    // Try to find an existing active card for that exact window/title.
    const { data: existing, error: selErr } = await this.sb
      .from("bingo_cards")
      .select("*")
      .eq("title", title)
      .eq("start_date", start_date)
      .eq("end_date", end_date)
      .eq("grid_size", grid_size)
      .eq("is_active", true)
      .maybeSingle();

    if (existing && !selErr) {
      return existing as BingoCardRow;
    }

    // No existing -> insert new bingo_cards row.
    const { data: inserted, error: insErr } = await this.sb
      .from("bingo_cards")
      .insert([
        {
          title,
          grid_size,
          start_date,
          end_date,
          is_active: true,
        },
      ])
      .select("*")
      .single();

    if (insErr || !inserted) {
      throw new Error(
        `Failed to insert bingo_cards row: ${insErr?.message ?? "unknown"}`
      );
    }

    return inserted as BingoCardRow;
  }

  async insertSquares(card_id: string, squares: SquareSpec[]) {
    const payload = squares.map((sq) => ({
      card_id,
      row: sq.row,
      column: sq.column,
      category: sq.category, // varchar or null
      subcategory: sq.subcategory,
      target: sq.target,
      description: sq.description,
      is_free_space: sq.is_free_space,
      is_active: sq.is_active,
    }));

    const { error } = await this.sb.from("bingo_squares").insert(payload);

    if (error) {
      throw new Error(`Failed to insert bingo_squares rows: ${error.message}`);
    }
  }
}

// -----------------------------------------------------------------------------
// COMMAND
// -----------------------------------------------------------------------------

class GenerateMonthlyBingoBoardCommand {
  constructor(
    private repo: BingoRepo,
    private params: {
      title: string;
      grid_size: number;
      start_date: string;
      end_date: string;
    }
  ) {}

  async execute() {
    // Step 1. Create or reuse the bingo_cards row.
    const card = await this.repo.getOrCreateCard({
      title: this.params.title,
      grid_size: this.params.grid_size,
      start_date: this.params.start_date,
      end_date: this.params.end_date,
    });

    // Step 2. Generate the grid layout (Factory Method).
    const layout = BingoCardFactory.createCardLayout(card.grid_size);

    // Step 3. For each cell, generate a SquareSpec via Strategy + Template Method.
    const squares = BingoCardFactory.buildSquaresFromLayout(layout);

    // Step 4. Persist squares for this card.
    await this.repo.insertSquares(card.id, squares);

    // Step 5. Return summary.
    return {
      card_id: card.id,
      title: card.title,
      grid_size: card.grid_size,
      start_date: card.start_date,
      end_date: card.end_date,
      total_squares: squares.length,
    };
  }
}

// -----------------------------------------------------------------------------
// EDGE FUNCTION ENTRYPOINT
// -----------------------------------------------------------------------------

Deno.serve(async (req: Request) => {
  const cronKey = req.headers.get("x-cron-key");
  if (cronKey !== Deno.env.get("CRON_SECRET")) {
    return new Response("Forbidden", { status: 403 });
  }

  let body: {
    title?: string;
    grid_size?: number;
    start_date?: string;
    end_date?: string;
  };

  try {
    body = await req.json();
  } catch {
    return new Response(
      JSON.stringify({ error: "invalid_json_body" }),
      { status: 400 }
    );
  }

  const title = body.title;
  const grid_size = body.grid_size ?? 5;
  const start_date = body.start_date;
  const end_date = body.end_date;

  if (!title || !start_date || !end_date) {
    return new Response(
      JSON.stringify({
        error: "missing_parameters",
        detail:
          "Expected { title, start_date, end_date, grid_size? }. grid_size defaults to 5.",
      }),
      { status: 400 }
    );
  }

  // Build Supabase client using service role so we can insert.
  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const sb = createClient(supabaseUrl, serviceKey);

  const repo = new BingoRepo(sb);
  const cmd = new GenerateMonthlyBingoBoardCommand(repo, {
    title,
    grid_size,
    start_date,
    end_date,
  });

  try {
    const result = await cmd.execute();
    return new Response(JSON.stringify({ status: "ok", ...result }), {
      status: 200,
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: "bingo_generation_failed",
        detail: err instanceof Error ? err.message : String(err),
      }),
      { status: 500 }
    );
  }
});
