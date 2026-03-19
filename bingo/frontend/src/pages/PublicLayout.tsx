import { Outlet } from "react-router-dom";
import PublicNavBar from "../components/PublicNavBar";

export default function PublicLayout() {

  return (
    <div>
      <PublicNavBar />
      <div className="pt-16"><Outlet /></div>
    </div>
  );
}
