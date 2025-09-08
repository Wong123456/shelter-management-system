import { Container, Table, Spinner, Alert, Button, Modal, Form, Badge } from "react-bootstrap";
import { cancelAppointment, acceptAppointment, completeAppointment } from "../services/firebase/appointmentDb";
import { useState, useMemo } from "react";

function CancelAppointmentModal({show, onHide, appt, reload, setReload}) {
  const [loading, setLoading] = useState(false);
  const [reason, setReason] = useState("");

  async function handleCancel() {
    setLoading(true);
    await cancelAppointment(appt, true, reason);
    onHide(true);
    setLoading(false);
    setReload(reload + 1);
  }
  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>Cancel Appointment</Modal.Title>
      </Modal.Header>
      <div style={{ position: 'relative' }}>
        {/* Spinner overlay when loading */}
        {loading && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(255,255,255,0.3)'
          }}>
            <Spinner animation="border" variant="primary" style={{ width: 60, height: 60 }} />
          </div>
        )}
        <Modal.Body style={{ opacity: loading ? 0.5 : 1, pointerEvents: loading ? 'none' : 'auto' }}>
          <Form.Group controlId="reason">
            <Form.Label>Reason</Form.Label>
            <Form.Control type="text" placeholder="Enter reason" value={reason} onChange={(e) => setReason(e.target.value)} />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer style={{ opacity: loading ? 0.5 : 1, pointerEvents: loading ? 'none' : 'auto' }}>
          <Button variant="secondary" onClick={onHide}>Close</Button>
          <Button variant="danger" onClick={handleCancel} disabled={loading}>Confirm</Button>  
        </Modal.Footer>
      </div>
    </Modal>
  )
}

export function OwnerAppointment({appointments, loading, setLoading, selAppt, setSelAppt, ownedShelter, reload, setReload}) {
  const [showCancelAppointmentModal, setShowCancelAppointmentModal] = useState(false);
  const [sortOrder, setSortOrder] = useState('asc'); // 'asc' or 'desc'

  // Sort appointments by date and time
  const sortedAppointments = useMemo(() => {
    return [...appointments].sort((a, b) => {
      // Parse dates for comparison
      const dateA = new Date(a.date + ' ' + a.time);
      const dateB = new Date(b.date + ' ' + b.time);
      
      if (sortOrder === 'asc') {
        return dateA - dateB; // Closest appointments first
      } else {
        return dateB - dateA; // Furthest appointments first
      }
    });
  }, [appointments, sortOrder]);

  // Function to get status badge variant
  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return <Badge bg="warning" text="dark" style={{ fontSize: '0.9rem' }}>⏳ Pending</Badge>;
      case 'accepted':
        return <Badge bg="success" style={{ fontSize: '0.9rem' }}>✅ Accepted</Badge>;
      case 'cancelled':
        return <Badge bg="danger" style={{ fontSize: '0.9rem' }}>❌ Cancelled</Badge>;
      case 'completed':
        return <Badge bg="info" style={{ fontSize: '0.9rem' }}>✅ Completed</Badge>;
      default:
        return <Badge bg="secondary" style={{ fontSize: '0.9rem' }}>{status}</Badge>;
    }
  };

  // Function to get row styling based on status
  const getRowStyle = (appointment) => {
    const baseStyle = { cursor: 'pointer' };
    
    if (selAppt && selAppt.apptId === appointment.apptId) {
      return { ...baseStyle, backgroundColor: '#e3f2fd' }; // Light blue for selected
    }
    
    switch (appointment.status?.toLowerCase()) {
      case 'cancelled':
        return { ...baseStyle, backgroundColor: '#ffebee' }; // Light red for cancelled
      case 'completed':
        return { ...baseStyle, backgroundColor: '#e8f5e8' }; // Light green for completed
      case 'accepted':
        return { ...baseStyle, backgroundColor: '#f0f8f0' }; // Very light green for accepted
      case 'pending':
        return { ...baseStyle, backgroundColor: '#fff8e1' }; // Light yellow for pending
      default:
        return baseStyle;
    }
  };

  function handleCancelAppointment() {
    setShowCancelAppointmentModal(true);
  }

  async function handleAcceptAppointment() {
    setLoading(true);
    await acceptAppointment(selAppt);
    setReload(reload + 1);
    setLoading(false);
  }

  async function handleCompleteAppointment() {
    setLoading(true);
    await completeAppointment(selAppt);
    setReload(reload + 1);
    setLoading(false);
  }

  function toggleSortOrder() {
    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
  }

  return (
    <Container className="py-4">
      <CancelAppointmentModal show={showCancelAppointmentModal} onHide={() => setShowCancelAppointmentModal(false)} appt={selAppt} reload={reload} setReload={setReload}/>
    <h2 className="mb-4">All Appointments for {ownedShelter?.name}</h2>
    {appointments.length === 0 ? (
      <Alert variant="info">No appointments found.</Alert>
    ) : (
      <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex align-items-center gap-2">
          <h6 className="my-auto">Sort by Date & Time:</h6>
          <Button 
            variant="outline-primary" 
            size="md" 
            onClick={toggleSortOrder}
          >
            {sortOrder === 'asc' ? '↑ Closest First' : '↓ Furthest First'}
          </Button>
        </div>
        <div className="d-flex align-items-center gap-3">
          <Button variant="success" disabled={selAppt === null || selAppt?.status === "accepted"} onClick={handleAcceptAppointment}>Accept</Button>
          <Button variant="danger" disabled={selAppt === null} onClick={handleCancelAppointment}>Cancel</Button>
          <Button variant="info" disabled={selAppt === null || selAppt?.status !== "accepted"} onClick={handleCompleteAppointment}>Complete</Button>
        </div>
      </div>
      <Table className="overflow-auto shadow-sm" striped bordered hover responsive>
        <thead className="table-dark">
          <tr>
            <th>Animal Name</th>
            <th>Date</th>
            <th>Time</th>
            <th>Customer Name</th>
            <th>Phone</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {sortedAppointments.map((appt) => (
            <tr
              key={appt.apptId}
              onClick={() => setSelAppt(appt)}
              style={getRowStyle(appt)}
              className={selAppt && selAppt.apptId === appt.apptId ? 'table-primary' : ''}
            >
              <td className="fw-bold">{appt.animalName}</td>
              <td>{appt.date}</td>
              <td>{appt.time}</td>
              <td>{appt.name}</td>
              <td>{appt.phone}</td>
              <td className="text-center">{getStatusBadge(appt.status)}</td>
            </tr>
          ))}
        </tbody>
      </Table>
      </>
    )}
    </Container>
  )
}