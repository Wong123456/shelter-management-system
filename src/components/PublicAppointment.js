import { Accordion, Button, Badge, Container, Card, Row, Col, Image } from "react-bootstrap";
import { useContext } from "react";
import { PublicHomePageContext } from "../pages/public/PublicHomePage";
import { FaCalendarAlt, FaClock, FaHome, FaMapMarkedAlt, FaTimesCircle } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../App";

export function AppointmentCard({ appointment }) {
    const { setShowAlert, setAlertTitle, setAlertMessage, setAlertConfirm, setAlertOnConfirm } = useContext(PublicHomePageContext);
    const { setPath } = useContext(AppContext);
    const navigate = useNavigate();

    const statusVariant = {
        pending: 'warning',
        accepted: 'success',
        cancelled: 'danger',
        completed: 'info',
    };

    function handleCancel() {
        setShowAlert(true);
        setAlertTitle("Cancel Appointment");
        setAlertMessage(`Are you sure you want to cancel your appointment for ${appointment.animalName} at ${appointment.shelterName} on ${appointment.date}?`);
        setAlertConfirm(true);
        setAlertOnConfirm({function: "cancelAppointment", appt: appointment});
    }

    function handleViewOnMap() {
        navigate("/public/shelters", { state: appointment.shelter });
        setPath("/public/shelters");
    }

    return (
        <Card className="mt-2 shadow-sm border-0">
            <Row className="g-0">
                <Col md={2} className="d-flex align-items-center justify-content-center p-2">
                    <Image 
                        src={appointment.animalImgUrl || 'https://placehold.co/150x150'} 
                        rounded 
                        style={{ width: '150px', height: '110px', objectFit: 'cover' }} 
                    />
                </Col>
                <Col md={9}>
                    <Card.Body>
                        <div className="d-flex justify-content-between align-items-start">
                            <div>
                                <h5 className="mb-1">{appointment.animalName}</h5>
                                <p className="text-muted mb-2">
                                    <FaHome className="me-2" />{appointment.shelterName}
                                </p>
                            </div>
                            <Badge bg={statusVariant[appointment.status.toLowerCase()] || 'secondary'} className="text-capitalize">
                                {appointment.status}
                            </Badge>
                        </div>

                        <div className="d-flex justify-content-between align-items-center mt-3">
                            <div className="d-flex gap-4">
                                <span className="text-muted">
                                    <FaCalendarAlt className="me-2" />{appointment.date}
                                </span>
                                <span className="text-muted">
                                    <FaClock className="me-2" />{appointment.time}
                                </span>
                            </div>
                            <div className="d-flex gap-2">
                                <Button variant="outline-secondary" size="sm" onClick={handleViewOnMap}>
                                    <FaMapMarkedAlt className="me-2" /> View on Map
                                </Button>
                                {appointment.status.toLowerCase() !== 'cancelled' && appointment.status.toLowerCase() !== 'completed' && (
                                    <Button variant="outline-danger" size="sm" onClick={handleCancel}>
                                       <FaTimesCircle className="me-2"/> Cancel
                                    </Button>
                                )}
                            </div>
                        </div>
                    </Card.Body>
                </Col>
            </Row>
        </Card>
    );
}

// Keeping the old accordion for now, in case it's used elsewhere.
// We will replace its usage in PublicHomePage.
// export function AppointmentAccordion() {
//   const {appointments} = useContext(PublicHomePageContext);

//   if (appointments.length > 0) {
//     return (
//       <Container style={{width: '70vw'}}>
//         <Accordion className="shadow-lg">
//           {appointments.map((appointment) => (
//             <AppointmentAccordionItem key={appointment.apptId} appointment={appointment} />
//           ))}
//         </Accordion>
//       </Container>
//     )
//   }
// }