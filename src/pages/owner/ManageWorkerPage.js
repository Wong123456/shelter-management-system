import React, { useState, useEffect } from "react";
import { Container, Table, Button, Modal, Form, Alert } from "react-bootstrap";
import { useOutletContext } from "react-router-dom";
import { registerWorker, getShelterWorkers, deleteWorker } from "../../services/firebase/firebaseAuth";

// UI-only modal for registering a new worker (no backend yet)
function RegisterWorkerModal({ show, onHide, ownedShelter, reload, setReload }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const uid = await registerWorker(email, password, name, ownedShelter.id);
    } catch (error) {
      console.error("Error registering worker:", error);
    }
    setName("");
    setEmail("");
    setPassword("");
    onHide();
    setReload(reload + 1);
  }

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>Register New Worker</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          <Form.Group className="mb-3" controlId="workerName">
            <Form.Label>Name</Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter worker name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </Form.Group>
          <Form.Group className="mb-3" controlId="workerEmail">
            <Form.Label>Email</Form.Label>
            <Form.Control
              type="email"
              placeholder="Enter worker email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Form.Group>
          <Form.Group className="mb-3" controlId="workerPassword">
            <Form.Label>Temporary Password</Form.Label>
            <Form.Control
              type="password"
              placeholder="Set temporary password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Form.Text className="text-muted">The worker can change this later.</Form.Text>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>
            Cancel
          </Button>
          <Button variant="primary" type="submit">
            Register Worker
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export function ManageWorkerPage() {
  const { ownedShelter } = useOutletContext();
  const [workers, setWorkers] = useState([]); // local list for UI only
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (ownedShelter) {
      const fetchWorkers = async () => {
        const workers = await getShelterWorkers(ownedShelter.id);
        setWorkers(workers);
      }
      fetchWorkers();
    }
  }, [ownedShelter, reload]);

  async function handleDeleteWorker() {
    await deleteWorker(selectedWorker.uid, ownedShelter.id);
    setSelectedWorker(null);
    setReload(reload + 1);
  }

  useEffect(() => {console.log(selectedWorker)}, [selectedWorker])

  if (!ownedShelter) {
    return (
      <Container className="py-4">
        <Alert variant="warning">
          Please register a shelter to manage workers.
        </Alert>
      </Container>
    );
  }

  return (
    <Container style={{ width: "70vw" }} className="py-4">
      <RegisterWorkerModal
        show={showRegisterModal}
        onHide={() => setShowRegisterModal(false)}
        ownedShelter={ownedShelter} reload={reload} setReload={setReload}
      />
      <h2 className="mb-4">Manage Workers for {ownedShelter.name}</h2>
      
      {/* Action buttons */}
      <div className="d-flex justify-content-end gap-3 mb-3">
        <Button variant="primary" onClick={() => setShowRegisterModal(true)}>
          + Register Worker
        </Button>
        <Button
          variant="danger"
          disabled={!selectedWorker}
          onClick={handleDeleteWorker}
        >
          Delete Selected
        </Button>
      </div>

      {workers.length === 0 ? (
        <Alert variant="info">No workers registered yet.</Alert>
      ) : (
        <Table striped bordered hover responsive className="shadow-sm">
          <thead className="table-dark">
            <tr>
              <th>Name</th>
              <th>Email</th>
            </tr>
          </thead>
          <tbody>
            {workers.map((worker) => (
              <tr
                key={worker.uid}
                onClick={() => setSelectedWorker(worker)}
                className={
                  selectedWorker && selectedWorker.uid === worker.uid
                    ? "table-primary"
                    : ""
                }
                style={{ cursor: "pointer" }}
              >
                <td>{worker.name}</td>
                <td>{worker.email}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

    </Container>
  );
}
