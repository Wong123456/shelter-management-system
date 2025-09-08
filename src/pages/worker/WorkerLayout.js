import { Outlet } from "react-router-dom";
import { NavBar } from "../../components/Navbar";
import { useAuth } from "../../App";
import { getWorkerShelter } from "../../services/firebase/firebaseAuth";
import { useState, useEffect } from "react";
import { FullPageRing } from "../../components/FullPageLoadingIcon";

export function WorkerLayout() {
  const { user } = useAuth();
  const [shelter, setShelter] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchShelter() {
      if (user) {
        setLoading(true);
        const workerShelter = await getWorkerShelter(user.uid);
        setShelter(workerShelter);
        setLoading(false);
      }
    }
    fetchShelter();
  }, [user]);

  // if (loading) {
  //   return <FullPageRing />;
  // }

  return (
    <>
      <NavBar userRole={"worker"} />
      <Outlet context={{shelter, user}}/>
    </>
  );
}