import { getAppointments, cancelAppointment } from "../../services/firebase/appointmentDb";
import { getAlertByTarget, deleteTargetAlert } from "../../services/firebase/alertDB";
import { createContext, useEffect, useState, useContext } from "react";
import { useOutletContext, useNavigate } from "react-router-dom";
import { AppointmentCard } from "../../components/PublicAppointment";
import { AlertModal } from "../../components/AlertModal";
import { Alert, Container, Row, Col, Card, Button } from "react-bootstrap";
import { FullPageRing } from "../../components/FullPageLoadingIcon";
import { FaPaw } from "react-icons/fa";
import { getAnimal } from "../../services/firebase/animalDb";
import { getShelter } from "../../services/firebase/shelterDb";
import { AppContext } from "../../App";

export const PublicHomePageContext = createContext();

function PublicHomePage() {
    const [alert, setAlert] = useState("");
    const [loading, setLoading] = useState(true);
    const [reload, setReload] = useState(0);
    const [appointments, setAppointments] = useState([]);
    const [hasAppt, setHasAppt] = useState(null);
    const {user} = useOutletContext();
    const {path, setPath} = useContext(AppContext);
    const navigate = useNavigate();
    const [showAlert, setShowAlert] = useState(false);
    const [alertTitle, setAlertTitle] = useState("");
    const [alertMessage, setAlertMessage] = useState("");
    const [alertConfirm, setAlertConfirm] = useState(false);
    const [alertOnConfirm, setAlertOnConfirm] = useState(null);
    const [alertOnClose, setAlertOnClose] = useState(null);

    const onConfirmFunctions = {
      "cancelAppointment": async () => {
        setLoading(true);
        await cancelAppointment(alertOnConfirm.appt);
        setShowAlert(false);
        setAlert({variant: "info", content: "Appointment cancelled"});
        setReload(reload + 1);
        setLoading(false);
      }
    }

    useEffect(() => {
        async function fetchData() {
          if (user) {
            setLoading(true);
            // Fetch alerts first
            const alerts = await getAlertByTarget(user.uid);
            if (alerts) {
              setAlert({variant: alerts.variant, content: alerts.content});
              await deleteTargetAlert(user.uid);
            }
            // Then fetch appointments
            const appts = await getAppointments(user.uid);
            
            // Enrich appointments with animal and shelter names
            const enrichedAppts = await Promise.all(
              appts.map(async (appt) => {
                const animal = await getAnimal(appt.animalId);
                const shelter = await getShelter(appt.shelterId);
                return {
                  ...appt,
                  animalName: animal?.name || "Unknown Animal",
                  shelterName: shelter?.name || "Unknown Shelter",
                  animalImgUrl: animal?.imgUrl || null,
                  shelter: shelter // Pass the full shelter object
                };
              })
            );

            setAppointments(enrichedAppts);
            setHasAppt(enrichedAppts.length > 0);
            setLoading(false);
          } else {
            setLoading(false);
          }
        }
        fetchData();
    }, [user, reload]);

    return (
      <PublicHomePageContext.Provider value={{appointments, setShowAlert, setAlertTitle, setAlertMessage, setAlertConfirm, setAlertOnConfirm, setAlertOnClose, user}}>
        {loading && <FullPageRing />}
        <AlertModal show={showAlert} onHide={() => setShowAlert(false)} title={alertTitle} message={alertMessage} confirm={alertConfirm} onConfirm={onConfirmFunctions[alertOnConfirm?.function]} onClose={alertOnClose} />
        
        <Container className="py-4">
          <Row className="mb-4">
            <Col>
              <h1>Welcome Back!</h1>
              <p className="text-muted">Ready to find your new best friend? Let's get started.</p>
            </Col>
          </Row>

          {alert && 
            <Alert variant={alert.variant} onClose={() => setAlert("")} dismissible>
              {alert.content}
            </Alert>
          }

          <Row>
            {/* Main CTA */}
            <Col md={12} className="mb-4">
              <Card className="p-4 shadow-sm border-0 bg-light">
                <Card.Body>
                  <Card.Title as="h2" className="mb-3">Explore and Connect</Card.Title>
                  <Card.Text className="mb-4">
                    Discover local shelters, view available pets, and book an appointment to meet them. Your perfect companion is waiting for you.
                  </Card.Text>
                  <Button 
                    variant="primary" 
                    size="lg" 
                    onClick={() => {
                      setPath("/public/shelters");
                      navigate("/public/shelters");
                    }}
                  >
                    <FaPaw className="me-2"/>
                    Browse Shelters
                  </Button>
                </Card.Body>
              </Card>
            </Col>

            {/* Appointments Section */}
            <Col md={12}>
              <Card className="shadow-sm border-0 bg-light">
                <Card.Body>
                  <h4 className="mb-0">Your Upcoming Appointments</h4>
                  {hasAppt ? (
                    appointments.map(appt => <AppointmentCard key={appt.apptId} appointment={appt} />)
                  ) : (
                    <div className="text-center text-muted py-5">
                      <p>You have no appointments scheduled.</p>
                      <Button variant="outline-secondary" size="sm" onClick={() => navigate('/public/shelters')}>
                        Book a Visit
                      </Button>
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </PublicHomePageContext.Provider>
    );
}

export default PublicHomePage;