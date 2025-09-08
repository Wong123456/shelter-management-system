import React, { useEffect, useState } from "react";
import { getAppointmentsByShelter } from "../../services/firebase/appointmentDb";
import { getAnimal } from "../../services/firebase/animalDb";
import { useOutletContext } from "react-router-dom";
import { Container } from "react-bootstrap";
import { OwnerAppointment } from "../../components/OwnerAppointment";
import { FullPageRing } from "../../components/FullPageLoadingIcon";

export function WAppointmentsPage() {
  const { shelter } = useOutletContext();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selAppt, setSelAppt] = useState(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    async function fetchAppointments() {
      if (!shelter) return;
      setLoading(true);
      const appts = await getAppointmentsByShelter(shelter.id);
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
  }, [shelter, reload]);

  return (
    <Container style={{width: '70vw'}}>
      {loading && <FullPageRing />}
      <OwnerAppointment appointments={appointments} loading={loading} setLoading={setLoading} selAppt={selAppt} setSelAppt={setSelAppt} ownedShelter={shelter} reload={reload} setReload={setReload}/>
    </Container>
  );
}
