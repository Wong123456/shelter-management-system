import React, { useEffect, useState } from "react";
import { getAppointmentsByShelter } from "../../services/firebase/appointmentDb";
import { getAnimal } from "../../services/firebase/animalDb";
import { useOutletContext } from "react-router-dom";
import { Container, Table, Spinner, Alert } from "react-bootstrap";
import { OwnerAppointment } from "../../components/OwnerAppointment";
import { FullPageRing } from "../../components/FullPageLoadingIcon";

export function AppointmentsPage() {
  const { ownedShelter } = useOutletContext();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selAppt, setSelAppt] = useState(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    async function fetchAppointments() {
      if (!ownedShelter) return;
      setLoading(true);
      const appts = await getAppointmentsByShelter(ownedShelter.id);
      // Fetch animal names for each appointment
      const apptsWithAnimal = await Promise.all(
        appts.map(async (appt) => {
          let animalName = "";
          try {
            const animal = await getAnimal(appt.animalId);
            animalName = animal?.name || "Unknown";
          } catch {
            animalName = "Unknown";
          }
          return { ...appt, animalName };
        })
      );
      setAppointments(apptsWithAnimal);
      setLoading(false);
    }
    fetchAppointments();
  }, [ownedShelter, reload]);

  if (!ownedShelter) {
    return (
      <Container className="py-4">
        <Alert variant="warning">Please register a shelter to view appointments.</Alert>
      </Container>
    );
  }

  return (
    <Container style={{width: '70vw'}}>
      {loading && <FullPageRing />}
      <OwnerAppointment appointments={appointments} loading={loading} setLoading={setLoading} selAppt={selAppt} setSelAppt={setSelAppt} ownedShelter={ownedShelter} reload={reload} setReload={setReload}/>
    </Container>
  );
}
