import { Outlet } from "react-router-dom";
import { NavBar } from "../../components/Navbar";
import { useAuth } from "../../App";

export function PublicLayout() {
  const { user } = useAuth();

  return (
      <div>
          <NavBar userRole={"public"} />
          <Outlet context={{user}}/>
      </div>
  );
}