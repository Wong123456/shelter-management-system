import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { NavBar } from "../../components/Navbar";
import { useEffect, useState, useMemo, useCallback } from "react";
import { Shelter } from "../../services/firebase/shelterDb";
import { RegisterShelterAlert } from "../../components/RegisterShelterAlert";
import { useAuth } from "../../App";
import { FullPageRing } from "../../components/FullPageLoadingIcon";

export function OwnerLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const toReload = location.state?.reload || false;
  const { user } = useAuth();

  const [ownedShelter, setOwnedShelter] = useState(undefined); // undefined: loading, null: no shelter, object: has shelter
  const [registering, setRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [reload, setReload] = useState(0);

  const retrieveOwnedShelter = useCallback(async () => {
    if (!user) {
      setOwnedShelter(undefined);
      return;
    }
    setLoading(true);
    try {
      const shelter = await Shelter.getOwnerShelter(user.uid);
      setOwnedShelter(shelter ?? null);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Handle reload trigger from navigation state
  useEffect(() => {
    if (toReload) {
      setReload(r => r + 1);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [toReload, navigate, location.pathname]);

  // Fetch shelter when user or reload changes
  useEffect(() => {
    if (user) {
      retrieveOwnedShelter();
    } else {
      setOwnedShelter(undefined);
    }
  }, [user, reload, retrieveOwnedShelter]);

  // Memoize context to avoid unnecessary rerenders
  const ownerContext = {
      user,
      ownedShelter,
      setOwnedShelter,
      retrieveOwnedShelter,
      setRegistering,
      reload,
      setReload,
    };

  return (
    <div>
      <NavBar userRole="owner" ownedShelter={ownedShelter} />
      {/* {loading && <FullPageRing />} */}
      {!loading && (
        <>
          {ownedShelter === null && !registering && (
            <RegisterShelterAlert setRegistering={setRegistering} />
          )}
          <Outlet context={ownerContext} />
        </>
      )}
    </div>
  );
}