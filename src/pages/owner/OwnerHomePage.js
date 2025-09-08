import { useEffect, useState, useContext } from "react";
import { useOutletContext, useNavigate } from "react-router-dom";
import { Container, Row, Col, Card, Spinner } from "react-bootstrap";
import { FaPaw, FaCalendarCheck, FaBoxOpen, FaDonate } from "react-icons/fa";
import { getAllAnimals } from "../../services/firebase/animalDb";
import { getAppointmentsByShelter } from "../../services/firebase/appointmentDb";
import { getFoodStockByShelterId } from "../../services/firebase/foodStockDB";
import { AppContext } from "../../App";

function OwnerHomePage() {
  const { path, setPath } = useContext(AppContext);
  const { ownedShelter } = useOutletContext();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    animals: 0,
    appointments: 0,
    foodStock: 0,
    funds: ownedShelter?.fundsBalance || 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (ownedShelter) {
      const fetchDashboardData = async () => {
        setLoading(true);
        try {
          // Fetch all data in parallel
          const [animals, appointments, foodStock] = await Promise.all([
            getAllAnimals(ownedShelter.id),
            getAppointmentsByShelter(ownedShelter.id),
            getFoodStockByShelterId(ownedShelter.id)
          ]);

          // Process appointments to count only upcoming ones
          const upcomingAppointments = appointments.filter(
            (appt) => new Date(appt.date) >= new Date()
          );

          setStats({
            animals: animals.length,
            appointments: upcomingAppointments.length,
            foodStock: foodStock || 0,
            funds: ownedShelter.fundsBalance || 0,
          });
        } catch (error) {
          console.error("Error fetching dashboard data:", error);
          // Optionally, set an error state here to show in the UI
        }
        setLoading(false);
      };

      fetchDashboardData();
    }
  }, [ownedShelter]);
  
  function StatCard({ icon, title, value, path, unit, className }) {
    function handleClick() {
      setPath(path);
      navigate(path);
    }
    return (
    <Card className={`text-center h-100 ${className}`} onClick={handleClick} style={{ cursor: 'pointer' }}>
      <Card.Body>
        <div className="d-flex align-items-center justify-content-center mb-3">
          {icon}
          <Card.Title className="ms-3 mb-0 h4">{title}</Card.Title>
        </div>
        {loading ? (
          <Spinner animation="border" />
        ) : (
          <h2 className="fw-bold">{value} {unit}</h2>
        )}
      </Card.Body>
    </Card>
  );
  }

  return (
    <Container className="py-5">
      <h1 className="mb-2">Welcome back to {ownedShelter?.name || "your shelter"}</h1>
      <p className="text-muted mb-4">
        Here is a quick overview of your shelter's activities and status.
      </p>
      <Row xs={1} md={2} xl={4} className="g-4">
        <Col>
          <StatCard
            icon={<FaPaw size={40} className="text-primary" />}
            title="Total Animals"
            value={stats.animals}
            path="/owner/animal-records"
          />
        </Col>
        <Col>
          <StatCard
            icon={<FaCalendarCheck size={40} className="text-success" />}
            title="Upcoming Appointments"
            value={stats.appointments}
            path="/owner/appointments"
          />
        </Col>
        <Col>
          <StatCard
            icon={<FaBoxOpen size={40} className="text-warning" />}
            title="Food Stock"
            value={stats.foodStock}
            unit="kg"
            path="/owner/food-stock"
          />
        </Col>
        <Col>
          <StatCard
            icon={<FaDonate size={40} className="text-info" />}
            title="Current Funds"
            value={`RM ${stats.funds.toLocaleString()}`}
            path="/owner/donations"
          />
        </Col>
      </Row>
    </Container>
  );
}

export default OwnerHomePage;