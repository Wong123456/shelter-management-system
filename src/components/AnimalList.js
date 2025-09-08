import { Card, Button, Container, Form, Row, Col, Image, Modal, Dropdown, CloseButton, Alert} from "react-bootstrap";
import { useState, useEffect, useContext } from "react";
import { registerAnimal, getAllAnimals, updateAnimal, deleteAnimal } from "../services/firebase/animalDb";
import { useNavigate } from "react-router-dom";
import { IoIosArrowBack } from "react-icons/io";
import { Ring, Tailspin } from "ldrs/react";
import "ldrs/react/Ring.css";
import { AnimalRecordsContext } from "../contexts/AnimalRecordsContext";

export function AnimalForm({ worker = false }) {
  const navigate = useNavigate();
  const {
    registering, setRegistering,
    editing, setEditing,
    editingAnimal, setEditingAnimal,
    ownedShelter, setLoading
  } = useContext(AnimalRecordsContext);
  const basePath = worker ? '/worker/animal-records' : '/owner/animal-records';
  const [form, setForm] = useState({
    docId: editing ? editingAnimal.docId : '',
    shelterId: ownedShelter.id,
    name: editing ? editingAnimal.name : '',
    gender: editing ? editingAnimal.gender : '',
    age: editing ? editingAnimal.age : '',
    breed: editing ? editingAnimal.breed : '',
    adoptionStatus: editing ? editingAnimal.adoptionStatus : '',
    vaccination: editing ? editingAnimal.vaccination : '',
    registeredDate: editing ? editingAnimal.registeredDate : '',
    notes: editing ? editingAnimal.notes : '',
    imgUrl: editing ? editingAnimal.imgUrl : '',
    imgFile: null,
    previewUrl: editing ? editingAnimal.imgUrl : '',
  });

  useEffect(() => {
    console.log("form");
    console.log(form);
  }, [form]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  function handleFileChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    setForm(prev => ({ ...prev, imgFile: file }));
    const reader = new FileReader();
    reader.onload = (ev) => {
      setForm(prev => ({ ...prev, previewUrl: ev.target.result }));
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      // Create animal object with empty imgUrl initially
      const animal = {
        docId: form.docId,
        shelterId: form.shelterId,
        name: form.name,
        gender: form.gender,
        age: form.age,
        breed: form.breed,
        adoptionStatus: form.adoptionStatus,
        vaccination: form.vaccination,
        registeredDate: form.registeredDate,
        notes: form.notes,
        imgUrl: editing ? editingAnimal.imgUrl : '' // Preserve existing image for editing
      };
      
      if (registering) {
      // Register animal with image upload
        await registerAnimal(animal, form.imgFile, '');
        alert('Animal registered successfully!');
      } else if (editing) {
        await updateAnimal(animal, form.imgFile, editingAnimal.imgUrl);
        alert('Animal updated successfully!');
      }
    } catch (error) {
      console.error(error);
      if (error.message === "User not authenticated") {
        alert('Authentication error. Please refresh the page and try again.');
      } else {
        alert(editing ? 'Failed to update animal. Please try again.' : 'Failed to register animal. Please try again.');
      }
      return; // Don't navigate if there's an error
    }
    if (registering) {
      setRegistering(false);
    } else if (editing) {
      setEditing(false);
      setEditingAnimal(null);
    }
    setLoading(false);
    navigate(basePath);
  }

  return (
    <Container className="mt-5" style={{ maxWidth: 600 }}>
      <div className="d-flex">
        <IoIosArrowBack style={{fontSize: '2rem', cursor: 'pointer'}} onClick={() => setRegistering(false)}/>
        <h2 className="mb-4 ms-2">Animal Registration Form</h2>
      </div>
      <Form>
        <Form.Group className="mb-3">
          <Form.Label>Name</Form.Label>
          <Form.Control type="text" name="name" value={form.name} onChange={handleChange} required />
        </Form.Group>
        <Row>
          <Col>
            <Form.Group className="mb-3">
              <Form.Label>Gender</Form.Label>
              <Form.Select name="gender" value={form.gender} onChange={handleChange} required>
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </Form.Select>
            </Form.Group>
          </Col>
          <Col>
            <Form.Group className="mb-3">
              <Form.Label>Age</Form.Label>
              <Form.Control type="text" name="age" value={form.age} onChange={handleChange} required />
            </Form.Group>
          </Col>
        </Row>
        <Form.Group className="mb-3">
          <Form.Label>Breed</Form.Label>
          <Form.Control type="text" name="breed" value={form.breed} onChange={handleChange} required />
        </Form.Group>
        <Row>
          <Col>
            <Form.Group className="mb-3">
              <Form.Label>Adoption Status</Form.Label>
              <Form.Select name="adoptionStatus" value={form.adoptionStatus} onChange={handleChange} required>
                <option value="">Select Status</option>
                <option value="Available">Available</option>
                <option value="Adopted">Adopted</option>
                <option value="Pending">Pending</option>
              </Form.Select>
            </Form.Group>
          </Col>
          <Col>
            <Form.Group className="mb-3">
              <Form.Label>Vaccination</Form.Label>
              <Form.Select name="vaccination" value={form.vaccination} onChange={handleChange} required>
                <option value="">Select</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </Form.Select>
            </Form.Group>
          </Col>
        </Row>
        <Form.Group className="mb-3">
          <Form.Label>Registered Date</Form.Label>
          <Form.Control type="date" name="registeredDate" value={form.registeredDate} onChange={handleChange} required />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Notes</Form.Label>
          <Form.Control as="textarea" rows={3} name="notes" value={form.notes} onChange={handleChange} />
        </Form.Group>
        <Form.Group className="mb-4">
          <Form.Label>Image</Form.Label>
          <Form.Control type="file" accept="image/*" onChange={handleFileChange} />
          {form.previewUrl && (
            <div className="mt-3 text-center">
              <Image src={form.previewUrl} alt="Preview" fluid style={{ maxHeight: 200, objectFit: 'contain' }} />
            </div>
          )}
        </Form.Group>
        <Form.Group>
          {registering && (
          <div className="d-flex justify-content-end gap-2 mb-4">
            <Button variant="secondary" type="button" onClick={() => setRegistering(false)}>Cancel</Button>
            <Button variant="primary" type="submit" onClick={handleSubmit}>Register</Button>
          </div>
          )}
          {editing && (
            <div className="d-flex justify-content-end gap-2 mb-4">
              <Button variant="secondary" type="button" onClick={() => setEditing(false)}>Cancel</Button>
              <Button variant="primary" type="submit" onClick={handleSubmit}>Save</Button>
            </div>
          )}
        </Form.Group>
      </Form> 

    </Container>
  );
}

export function DeleteAnimalConfirmation({ worker = false }) {
    const { deleting, setDeleting } = useContext(AnimalRecordsContext);
    const { deletingAnimal } = useContext(AnimalRecordsContext);
    const { setLoading } = useContext(AnimalRecordsContext);
    const navigate = useNavigate();
    const basePath = worker ? '/worker/animal-records' : '/owner/animal-records';

    async function handleDelete() {
        setLoading(true);
        try {
            await deleteAnimal(deletingAnimal);
            setDeleting(false);
            setLoading(false);
            navigate(basePath);
        } catch (error) {
            console.error("Error deleting animal: ", error);
            setLoading(false);
        }
    }
  if (deletingAnimal && deleting) {
    console.log("deleting", deletingAnimal);
    return (
      <Modal show={deleting} onHide={() => setDeleting(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Delete Animal</Modal.Title>
        </Modal.Header>
      <Modal.Body>
        <p>Are you sure you want to delete {deletingAnimal.name}'s record?</p>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={() => setDeleting(false)}>Cancel</Button>
        <Button variant="danger" onClick={handleDelete}>Delete</Button>
      </Modal.Footer>
    </Modal>
    );
  }
  return null;
}

export function AnimalCard({animal, setEditing, setEditingAnimal, handleDelete, publicView, setShowAnimalCard, shelter, worker}) {
  const [imgLoading, setImgLoading] = useState(true);
  const navigate = useNavigate();
  function toBookAppointmentPage() {
    console.log(shelter);
    navigate("/public/book-appointment", {state: {animal: animal, shelter: shelter}});
  }
  return (
    <Card className="shadow d-flex flex-column justify-content-between bg-light mb-4" style={{width: '20rem', minWidth: '20rem', height: '30rem', position: 'relative', borderRadius: '20px'}}>
      <div style={{ position: 'relative', height: '20rem', overflow: 'hidden', borderRadius: '20px'}}>
        {publicView && (
          <>
            <CloseButton className="position-absolute top-0 end-0 m-4 bg-light" onClick={() => {setShowAnimalCard(false)}}/>
            {animal?.adoptionStatus === "Available" && (
              <Button className="btn-secondary position-absolute bottom-0 end-0 me-4 mb-3" onClick={toBookAppointmentPage}>Adopt</Button>
            )}
          </>
        )}
        <Card.Img 
          variant="top" 
          src={animal.imgUrl || "https://placehold.co/600x400"} 
          onLoad={() => setImgLoading(false)}
          style={{ height: '100%', width: '100%', objectFit: 'cover' }}
        />
        {imgLoading && <div className="position-absolute top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"><Tailspin/></div>}
        <Card.Title 
          style={{ 
            position: 'absolute', 
            left: 0, 
            bottom: 0, 
            width: '100%', 
            background: 'rgba(0, 0, 0, 0.15)', 
            padding: '0.5rem 1rem',
            margin: 0,
            fontSize: '1.5rem',
            fontWeight: 600,
            zIndex: 2
          }}
        >
        </Card.Title>
      </div>
      <Card.Body className="d-flex flex-column justify-content-end flex-grow-1">
        <div className="d-flex flex-column">
          <div><strong>Name:</strong> {animal?.name || 'No name yet'}</div>
          <div><strong>Gender:</strong> {animal?.gender || '-'}</div>
          <div><strong>Age:</strong> {animal?.age || '-'}</div>
          <div><strong>Breed:</strong> {animal?.breed || '-'}</div>
          <div><strong>Adoption Status:</strong> {animal?.adoptionStatus || '-'}</div>
          <div><strong>Vaccination:</strong> {animal?.vaccination || '-'}</div>
          <div><strong>Registered Date:</strong> {animal?.registeredDate || '-'}</div>
        </div>
      </Card.Body>
      <Card.Footer className="d-flex flex-column">
        <div className="mt-2" style={{ height: '4.2em', overflow: 'auto', whiteSpace: 'pre-line' }}>
          <strong>Notes:</strong> <span style={{ display: 'inline-block', verticalAlign: 'top', width: '90%' }}>{animal?.notes || '-'}</span>
        </div>
        <div className="d-flex justify-content-end mt-2">
          {!publicView && <Button onClick={() => {setEditing(true); setEditingAnimal(animal)}}>Edit</Button>}
          {!publicView && !worker &&<Button className="ms-2" variant="danger" onClick={() => {handleDelete(animal)}}>Delete</Button>}
        </div>
      </Card.Footer>
    </Card>
  );
}

export function AnimalList({ worker = false }) {
  const navigate = useNavigate();
  const {
    setRegistering,
    ownedShelter,
    setEditing,
    setEditingAnimal,
    handleDelete,
    editing,
    deleting,
    loading,
    setLoading,
    registering // Add these states from context
  } = useContext(AnimalRecordsContext);
  const drpDwnZInd = 1000;
  const [animals, setAnimals] = useState([]);
  const [filteredAnimals, setFilteredAnimals] = useState([]);
  const [searchParam, setSearchParam] = useState('name');
  const [search, setSearch] = useState('');
  const searchParamMap = {
    name: 'Name',
    gender: 'Gender',
    age: 'Age',
    breed: 'Breed',
    adoptionStatus: 'Adoption Status',
    vaccination: 'Vaccination',
    registeredDate: 'Registered Date',
  }

  function goToFeedingStatusPage() {
    navigate("/worker/feeding-status");
  }

  useEffect(() => {
    if (search !== '') {
    console.log(search);
    const filteredAnimals = animals.filter((animal) => {
      return animal[searchParam].toLowerCase().includes(search.toLowerCase());
    });
    setFilteredAnimals(filteredAnimals);
    }
    else {
      setFilteredAnimals(animals);
    }
  }, [search]);

  useEffect(() => {
    async function retrieveAnimals() {
      const animals = await getAllAnimals(ownedShelter.id);
      setAnimals([...animals]);
      setFilteredAnimals([...animals]);
    }
    if (ownedShelter) {
      setLoading(true);
      retrieveAnimals();
      setLoading(false);
    }
  }, [ownedShelter, registering, editing, deleting]); // Add dependencies to trigger re-fetch

  return (
    <Container 
      className="mt-4 pt-4"
      >
      <div className="d-flex justify-content-between mb-3">
        <div className="d-flex flex-row align-items-start gap-2">
          <Form>
            <Form.Group>
              <Form.Control type="text" placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
            </Form.Group>
          </Form>
          <Dropdown style={{zIndex: drpDwnZInd}}>
            <Dropdown.Toggle variant="primary">by: {searchParamMap[searchParam]}</Dropdown.Toggle>
            <Dropdown.Menu>
              <Dropdown.Item onClick={() => setSearchParam('name')}>Name</Dropdown.Item>
              <Dropdown.Item onClick={() => setSearchParam('gender')}>Gender</Dropdown.Item>
              <Dropdown.Item onClick={() => setSearchParam('age')}>Age</Dropdown.Item>
              <Dropdown.Item onClick={() => setSearchParam('breed')}>Breed</Dropdown.Item>
              <Dropdown.Item onClick={() => setSearchParam('adoptionStatus')}>Adoption Status</Dropdown.Item>
              <Dropdown.Item onClick={() => setSearchParam('vaccination')}>Vaccination</Dropdown.Item>
              <Dropdown.Item onClick={() => setSearchParam('registeredDate')}>Registered Date</Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </div>
        <div className="d-flex flex-row align-items-start gap-2">
          {worker && <Button variant="info" onClick={goToFeedingStatusPage}>Feeding Status</Button>}
          <Button variant="secondary" onClick={() => setRegistering(true)}>Register Animal</Button>
        </div>
      </div>
      {!animals.length && <Alert variant="info">No animals found.</Alert>}
      <Container
        className="d-flex flex-row align-items-center gap-4 overflow-auto mx-auto"
        style={{ 
          minHeight: '30rem', 
          maxWidth: '90vw', 
          whiteSpace: 'nowrap',
          scrollbarWidth: 'none', /* Firefox */
          msOverflowStyle: 'none', /* Internet Explorer 10+ */
        }}
      >
        <style>
          {`
            .d-flex.flex-row.align-items-center.gap-4.overflow-auto.mx-auto::-webkit-scrollbar {
              display: none; /* Chrome, Safari, Opera */
            }
          `}
        </style>
        {filteredAnimals.map((animal, idx) => (
          <AnimalCard key={idx} animal={animal} setEditing={setEditing} setEditingAnimal={setEditingAnimal} handleDelete={handleDelete} worker={worker}/>
        ))}
      </Container>
    </Container>
  );
}