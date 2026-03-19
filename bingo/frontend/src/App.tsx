import "leaflet/dist/leaflet.css";
import { Navigate, createBrowserRouter, RouterProvider } from "react-router-dom";
import { useAuth } from "./lib/AuthContext";

// Layouts
import PublicLayout from "./pages/PublicLayout";
import PrivateLayout from "./pages/PrivateLayout";

// Public Pages
import PublicHome from "./pages/PublicHome";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import PublicMap from "./pages/PublicMap";
import LocationRequest from "./pages/LocationRequest";

// Private Pages
import RecyclingLog from "./pages/RecyclingLog";
import RecyclingLogForm from "./pages/RecyclingLogForm";
import Leaderboard from "./pages/Leaderboard";
import Events from "./pages/Events";
import EventDetails from "./pages/EventDetails";
import BinGo from "./pages/BinGo";
import Minigame from "./pages/Minigame";
import Challenges from "./pages/Challenges";
import QuizPage from "./pages/QuizPage";

// Loaders & Query
import { recyclingLogLoader, leaderboardLoader, bingoLoader } from "./lib/loaders";
import { queryClient } from "./lib/QueryProvider";

/**
 * Protects private routes under /me/*
 * Redirects unauthenticated users to /login
 */
function ProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) return <p>Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;

  return <PrivateLayout />;
}

// ==============================================
// MAIN ROUTER CONFIGURATION
// ==============================================
const routes = createBrowserRouter([
  // Public routes
  {
    path: "/",
    element: <PublicLayout />,
    children: [
      { index: true, element: <PublicHome /> },
      { path: "login", element: <Login /> },
      { path: "signup", element: <Signup /> },
      { path: "location", element: <LocationRequest /> },
      { path: "public-map", element: <PublicMap /> },
    ],
  },

  // Private routes (require login)
  {
    path: "/me",
    element: <ProtectedRoute />,
    children: [
      { index: true, element: <Challenges /> },
      { path: "private-map", element: <PublicMap /> },
      {
        path: "recycling-log",
        element: <RecyclingLog />,
        loader: recyclingLogLoader,
      },
      { path: "recycling-log/new", element: <RecyclingLogForm /> },
      {
        path: "leaderboard",
        element: <Leaderboard />,
        loader: leaderboardLoader(queryClient),
      },
      { path: "events", element: <Events /> },
      { path: "events/:eventId", element: <EventDetails /> },

      { 
        path: "bingo", 
        element: <BinGo />,
        loader: bingoLoader(queryClient),
      },
      { path: "minigame", element: <Minigame /> },
      { path: "challenges", element: <Challenges /> },

      // ✅ Standalone quiz page (not nested under Minigame)
      { path: "minigame/quiz/:id", element: <QuizPage /> },
    ],
  },

  // Fallback route
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);

// ==============================================
// APP ROOT
// ==============================================
export default function App() {
  return <RouterProvider router={routes} />;
}
