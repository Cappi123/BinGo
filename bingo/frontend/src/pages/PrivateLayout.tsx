import { Outlet } from "react-router-dom";
import PrivateNavBar from "../components/PrivateNavBar";

export default function PrivateLayout() {
  return (
    <div>
      <PrivateNavBar />
      <div className="pt-16">
        <Outlet />
      </div>
    </div>
  );
}
