import LoginPage from './pages/LoginPage';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import OwnerHomePage from './pages/owner/OwnerHomePage';
import WorkerHomePage from './pages/worker/WorkerHomePage';
import PublicHomePage from './pages/public/PublicHomePage';
import { OwnerLayout } from './pages/owner/OwnerLayout';
import { PublicLayout } from './pages/public/PublicLayout';
import { WorkerLayout } from './pages/worker/WorkerLayout';
import { ViewShelterPage } from './pages/public/VIewShelterPage';
import { ShelterRegistration, ShelterProfile } from './pages/owner/ShelterProfile';
import { OwnerProfilePg, PublicProfilePg, WorkerProfilePg } from './pages/ProfilePage';
import { AnimalRecordsPage } from './pages/owner/AnimalRecordsPage';
import { createContext, useEffect, useState, useContext } from 'react';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { getUserType } from './services/firebase/firebaseAuth';
import BookAppointmentPage from './pages/public/BookAppointmentPage';
import 'react-calendar/dist/Calendar.css';
import { AppointmentsPage } from './pages/owner/AppointmentsPage';
import { ViewDonationPage } from './pages/owner/ViewDonationPage';
import { ViewFoodStockPage } from './pages/owner/ViewFoodStockPage';
import { ManageWorkerPage } from './pages/owner/ManageWorkerPage';
import { WViewFoodStockPage } from './pages/worker/WViewFoodStockPage';
import { WAppointmentsPage } from './pages/worker/WAppointmentsPage';
import { WAnimalRecordsPage } from './pages/worker/WAnimalRecordsPage';
import { FeedingStatusPage } from './pages/worker/FeedingStatusPage';

// Create authentication context
export const AppContext = createContext({
  user: null,
  loading: true
});

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  // Initialize path from the browser's current URL, defaulting to null if it's the root
  const [path, setPath] = useState(() => {
    const currentPath = window.location.pathname;
    return currentPath === '/' ? null : currentPath;
  });

  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // User is signed in
        try {
          const userType = await getUserType(firebaseUser.uid);
          const userObj = {
            uid: firebaseUser.uid,
            userType: userType,
            email: firebaseUser.email
          };
          setUser(userObj);
          
          // Only set the path to home if it's not already set (i.e., on initial login)
          if (!path) {
            setPath("/" + userObj.userType + "/home");
          }
        } catch (error) {
          console.error('Error fetching user type:', error);
          setUser(null);
        }
      } else {
        // User is signed out
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [path]); // Add path to dependency array

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{height: '100vh'}}>
        <div>Loading...</div>
      </div>
    );
  }

  return (
    <AppContext.Provider value={{ user, loading, path, setPath }}>
      <Router>
        <Routes>
            <Route path="/owner" element={<OwnerLayout />}>
              <Route index path="/owner/home" element={<OwnerHomePage />} />
              <Route path="/owner/register-shelter" element={<ShelterRegistration />}/>
              <Route path="/owner/profile" element={<OwnerProfilePg />} />
              <Route path="/owner/shelter-profile" element={<ShelterProfile />} />
              <Route path="/owner/animal-records" element={<AnimalRecordsPage />} />
              <Route path="/owner/appointments" element={<AppointmentsPage />} />
              <Route path="/owner/donations" element={<ViewDonationPage />} />
              <Route path="/owner/food-stock" element={<ViewFoodStockPage />} />
              <Route path="/owner/manage-workers" element={<ManageWorkerPage />} />
            </Route>
            <Route path="/worker" element={<WorkerLayout />}>
              <Route index path="/worker/home" element={<WorkerHomePage />} />
              <Route path="/worker/profile" element={<WorkerProfilePg />} />
              <Route path="/worker/food-stock" element={<WViewFoodStockPage />} />
              <Route path="/worker/appointments" element={<WAppointmentsPage />} />
              <Route path="/worker/animal-records" element={<WAnimalRecordsPage />} />
              <Route path="/worker/feeding-status" element={<FeedingStatusPage />} /> 
            </Route>
            <Route path="/public" element={<PublicLayout />}>
              <Route index path="/public/home" element={<PublicHomePage />} />
              <Route index path="/public/shelters" element={<ViewShelterPage />} />
              <Route path="/public/book-appointment" element={<BookAppointmentPage />} />
              <Route path="/public/profile" element={<PublicProfilePg />} />
            </Route>
            <Route path="/" element={<LoginPage />} />
        </Routes>
      </Router>
    </AppContext.Provider>
  );
}

export default App;
