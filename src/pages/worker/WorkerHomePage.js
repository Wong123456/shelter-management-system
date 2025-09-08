import LogoutButton from "../../components/LogoutButton";
import { useOutletContext, useNavigate } from "react-router-dom";
import { getAllAnimals } from "../../services/firebase/animalDb";
import { getAppointmentsByShelter } from "../../services/firebase/appointmentDb";
import { getFoodStockByShelterId } from "../../services/firebase/foodStockDB";
import { useState, useEffect, useContext } from "react";
import { Alert, Container, Row, Col, Card, Spinner } from "react-bootstrap";
import { AppContext } from "../../App";

function WorkerHomePage() {
  const { path, setPath } = useContext(AppContext);
  const { user, shelter } = useOutletContext();
  const navigate = useNavigate();
  const [aniNotFed, setAniNotFed] = useState(0);
  const [stats, setStats] = useState({
    animals: 0,
    appointments: 0,
    foodStock: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (shelter) {
      const fetchDashboardData = async () => {
        setLoading(true);
        try {
          const [animals, appointments, foodStock] = await Promise.all([
            getAllAnimals(shelter.id),
            getAppointmentsByShelter(shelter.id),
            getFoodStockByShelterId(shelter.id)
          ]);
          setAniNotFed(animals.filter((animal) => animal.lastFed?.toDateString() !== new Date().toDateString() && animal.adoptionStatus!=="Adopted").length);
          const upcomingAppointments = appointments.filter(
            (appt) => new Date(appt.date) >= new Date()
          );
          setStats({
            animals: animals.length,
            appointments: upcomingAppointments.length,
            foodStock: foodStock || 0,
          });
        } catch (error) {
          console.error("Error fetching dashboard data:", error);
        }
        setLoading(false);
      };
      fetchDashboardData();
    }
  }, [shelter]);

  function StatCard({ icon, title, value, path, unit, className }) {
    function handleClick() {
      if (path) {
        setPath(path);
        navigate(path);
      }
    }
    return (
      <Card className={`text-center h-100 ${className}`} onClick={handleClick} style={{ cursor: path ? 'pointer' : 'default' }}>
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
      {aniNotFed > 0 && <Alert variant="danger">There are {aniNotFed} animals that have not been fed today.</Alert>}
      <h1 className="mb-5">Welcome to Worker Home Page</h1>
      <Row xs={1} md={2} xl={3} className="g-4 mb-4">
        <Col>
          <StatCard
            icon={<span role="img" aria-label="paw" style={{fontSize: 40}}>&#128062;</span>}
            title="Total Animals"
            value={stats.animals}
            path="/worker/animal-records"
          />
        </Col>
        <Col>
          <StatCard
            icon={<span role="img" aria-label="calendar" style={{fontSize: 40}}>&#128197;</span>}
            title="Upcoming Appointments"
            value={stats.appointments}
            path="/worker/appointments"
          />
        </Col>
        <Col>
          <StatCard
            icon={<span role="img" aria-label="box" style={{fontSize: 40}}>&#128230;</span>}
            title="Food Stock"
            value={stats.foodStock}
            unit="kg"
            path="/worker/food-stock"
          />
        </Col>
      </Row>
    </Container>
  );
}

export default WorkerHomePage;