import {Calendar} from 'react-calendar';
import { useLocation, useNavigate, useOutletContext } from 'react-router-dom';
import { Card, Container, Form, Button, Row, Col, Alert } from 'react-bootstrap';
import React, { useState, useEffect } from 'react';
import { bookAppointment, hasAppointment } from "../../services/firebase/appointmentDb";
import { IoIosArrowBack } from "react-icons/io";

export default function BookAppointmentPage() {
    const navigate = useNavigate();
    const {user} = useOutletContext();
    const {animal, shelter} = useLocation().state;
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [date, setDate] = useState(new Date());
    const [time, setTime] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [timeSlots, setTimeSlots] = useState([
      '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
      '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM',
  ]);

    useEffect(() => {
      // Helper to convert "hh:mm AM/PM" to minutes since midnight
      function timeStringToMinutes(str) {
        const [time, modifier] = str.split(' ');
        let [hours, minutes] = time.split(':').map(Number);
        if (modifier === 'PM' && hours !== 12) hours += 12;
        if (modifier === 'AM' && hours === 12) hours = 0;
        return hours * 60 + minutes;
      }

      // Only filter if selected date is today
      const today = new Date();
      const isToday =
        date.getDate() === today.getDate() &&
        date.getMonth() === today.getMonth() &&
        date.getFullYear() === today.getFullYear();

      if (isToday) {
        const nowMinutes = today.getHours() * 60 + today.getMinutes();
        setTimeSlots(
          timeSlots.filter(slot => timeStringToMinutes(slot) > nowMinutes)
        );
      } else {
        setTimeSlots([
          '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
          '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM',
        ]);
      }
    }, [date]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (await hasAppointment(user.uid, shelter.id, animal.docId)) {
          alert("You already have an appointment for this animal.");
          return;
        }
        bookAppointment(user.uid, shelter.id, animal.docId, date, time, name, phone);
        setSubmitted(true);
    };

    return (
        <Container className="my-auto py-4" style={{maxWidth: '60vw'}}>
          <Card className="my-auto mb-4 p-4" style={{borderRadius: '20px'}}>
            <Card.Body>
              <Card.Title className="d-flex justify-content-start mb-3 align-items-center">
                <IoIosArrowBack style={{fontSize: '3rem', cursor: 'pointer'}} onClick={() => navigate(-1)}/>
                <h1 className="ms-3">Book Appointment</h1>
              </Card.Title>
              <h5 className="mt-5">Shelter: {shelter.name}</h5>
              <h5 className="mb-2">Animal Interested in: {animal.name}</h5>
              <div className="d-flex justify-content-center mb-3">
                <Card.Img src={animal.imgUrl} style={{height: '14rem', width: '20rem', objectFit: 'cover', objectPosition: 'center'}}/>
              </div>
              {submitted ? (
                <Alert variant="success" className="mt-4">Your appointment has been booked! We will contact you soon.</Alert>
              ) : (
                <Form onSubmit={handleSubmit} className="mt-4">
                  <Row>
                    <Col md={6} xs={12}>
                      <Form.Group className="mb-3" controlId="formName">
                        <Form.Label>Name</Form.Label>
                        <Form.Control type="text" value={name} onChange={e => setName(e.target.value)} required placeholder="Enter your name" />
                      </Form.Group>
                      <Form.Group className="mb-3" controlId="formPhone">
                        <Form.Label>Phone</Form.Label>
                        <Form.Control type="tel" value={phone} onChange={e => setPhone(e.target.value)} required placeholder="Enter your phone number" />
                      </Form.Group>
                      <Form.Group className="mb-3" controlId="formTime">
                        <Form.Label>Time</Form.Label>
                        <Form.Select value={time} onChange={e => setTime(e.target.value)} required>
                          <option value="" disabled>Select a time</option>
                          {timeSlots.map(slot => (
                            <option key={slot} value={slot}>{slot}</option>
                          ))}
                        </Form.Select>
                      </Form.Group>
                    </Col>
                    <Col md={6} xs={12} className="d-flex align-items-center justify-content-center">
                      <div className="w-100">
                        <Form.Label>Date</Form.Label>
                        <Calendar onChange={setDate} value={date} minDate={new Date()} className="w-100" />
                      </div>
                    </Col>
                  </Row>
                  <div className="d-grid mt-5">
                    <Button variant="primary" type="submit">Book Appointment</Button>
                  </div>
                </Form>
              )}
            </Card.Body>
          </Card>
        </Container>
    )
}