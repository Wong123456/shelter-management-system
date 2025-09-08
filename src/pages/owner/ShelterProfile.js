import { useContext, useEffect, useState, useRef, useMemo } from "react";
import { OwnerGoogleMap } from "../../components/GoogleMap";
import { Form, Button, Container, Modal, Card, Image, Row, Col, Spinner } from "react-bootstrap";
import { useNavigate, useOutlet, useOutletContext } from "react-router-dom";
import { Shelter, updateShelterDetails, uploadShelterImage } from "../../services/firebase/shelterDb";
import imgPlaceholder from "../../assets/profileImgPlaceholder.png";
import { ImgCropper } from "../../components/ImgCropper";
import { useAuth } from "../../App";

function InvalidLocationAlert({modal, hideModal}) {
  return (
    <Modal show={modal} onHide={hideModal} backdrop="static">
      <Modal.Header closeButton>
        <Modal.Title>Invalid Location</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p>Please select your shelter location on the map</p>
      </Modal.Body>
    </Modal>
  );
}

export function ShelterProfile() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    shelterId: '',
    name: '',
    description: '',
    address: '',
    lat: '',
    lng: '',
    imgUrl: ''
  });
  const [placeHolder, setPlaceHolder] = useState({});
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);
  const [cropping, setCropping] = useState(false);

  // Memoize the object URL for the selected file
  const selectedFileUrl = useMemo(() => {
    if (!selectedFile) return null;
    const url = URL.createObjectURL(selectedFile);
    return url;
  }, [selectedFile]);

  useEffect(() => {
    async function fetchShelter() {
      setLoading(true);
      // Assume owner UID is stored in localStorage user
      if (!user) return;
      const shelter = await Shelter.getOwnerShelter(user.uid);
      console.log(shelter);
      if (shelter) {
        setForm({
          shelterId: shelter.id,
          name: shelter.name || '',
          description: shelter.description || '',
          address: shelter.address || '',
          lat: shelter.position.lat || '',
          lng: shelter.position.lng || '',
          imgUrl: shelter.imgUrl || '' // No image support yet
        });
        setPlaceHolder({
          shelterId: shelter.id,
          name: shelter.name || '',
          description: shelter.description || '',
          address: shelter.address || '',
          lat: shelter.position.lat || '',
          lng: shelter.position.lng || '',
          imgUrl: shelter.imgUrl || ''
        });
      }
      setLoading(false);
    }
    fetchShelter();
  }, [user]);

  useEffect(() => {
    return () => {
      if (selectedFileUrl) URL.revokeObjectURL(selectedFileUrl);
    };
  }, [selectedFileUrl]);

  function startEdit() {
    setEditing(true);
  }

  function endEdit() {
    setEditing(false);
    setSelectedFile(null);
    setForm(placeHolder);
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  function handleFileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }
    setSelectedFile(file);
    setCropping(true);
    // Show preview will be handled after cropping
  }

  function handleEditClick() {
    if (editing) {
      fileInputRef.current.click();
    }
  }

  async function handleSave() {
    setLoading(true);
    let imgUrl = form.imgUrl;
    try {
      // If a new image file is selected and cropped, upload it
      if (selectedFile && imgUrl) {
        // Use shelter id if available, otherwise fallback to owner uid
        const shelterId = placeHolder.shelterId;
        imgUrl = await uploadShelterImage(selectedFile, shelterId, placeHolder.imgUrl);
      }
      // Prepare updated shelter object
      const updatedShelter = {
        owner: user.uid,
        name: form.name,
        description: form.description,
        address: form.address,
        position: { lat: Number(form.lat), lng: Number(form.lng) },
        imgUrl: imgUrl || '',
      };
      await updateShelterDetails(updatedShelter);
      setPlaceHolder({ ...form, imgUrl });
      setEditing(false);
      setSelectedFile(null);
    } catch (error) {
      console.error('Error saving shelter profile:', error);
      if (error.message === "User not authenticated") {
        alert('Authentication error. Please refresh the page and try again.');
      } else {
        alert('Failed to save shelter profile. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  function handleMapLatLng(newLatLng) {
    setForm(prev => ({ ...prev, lat: newLatLng.lat, lng: newLatLng.lng }));
  }

  if (loading) {
    return <div className="d-flex justify-content-center align-items-center" style={{height: '60vh'}}><Spinner animation="border" /></div>;
  }

  return (
    cropping && selectedFile ? (
      <ImgCropper
        img={selectedFileUrl}
        setCropping={setCropping}
        onCropDone={(croppedFile, croppedUrl) => {
          setSelectedFile(croppedFile);
          setForm(prev => ({ ...prev, imgUrl: croppedUrl }));
          setCropping(false);
        }}
        originalFileName={selectedFile?.name}
        cropShape="rect"
      />
    ) : (
      <Container className="d-flex flex-column justify-content-center align-items-center" style={{width: '70vw', minHeight: 'calc(100vh - 80px)', marginTop: '20px'}}>
        <Card className="shadow-lg" style={{width: '100%'}}>
          <Card.Body className="p-4">
            <Card.Title className="mb-3">Shelter Profile</Card.Title>
            <Form>
              <Row>
                {/* Left column: image, name, description */}
                <Col md={6} className="d-flex flex-column align-items-center">
                  <Form.Group className="mb-3 w-100">
                    <Form.Label>Image</Form.Label>
                    <div className="profile-picture-container position-relative mx-auto">
                      {editing && (
                        <div className="position-absolute edit-button" onClick={handleEditClick} style={{cursor: 'pointer', right: -5, top: -5}}>
                          <span className="badge bg-secondary">Edit</span>
                        </div>
                      )}
                      <Image
                        className="img"
                        src={form.imgUrl || imgPlaceholder}
                        rounded
                        fluid
                        style={{width: '100%', height: '100%', objectFit: 'cover'}}
                      />
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        style={{display: 'none'}}
                      />
                    </div>
                  </Form.Group>
                  <Form.Group className="mb-3 w-100">
                    <Form.Label>Name</Form.Label>
                    <Form.Control type="text" name="name" value={form.name} onChange={handleChange} required disabled={!editing} />
                  </Form.Group>
                  <Form.Group className="mb-3 w-100">
                    <Form.Label>Description</Form.Label>
                    <Form.Control as="textarea" rows={4} name="description" value={form.description} onChange={handleChange} required disabled={!editing} />
                  </Form.Group>
                </Col>
                {/* Right column: address, lat, lng, map */}
                <Col md={6} className="d-flex flex-column align-items-center">
                  <Form.Group className="mb-3 w-100">
                    <Form.Label>Address</Form.Label>
                    <Form.Control type="text" name="address" value={form.address} onChange={handleChange} required disabled={!editing} />
                  </Form.Group>
                  <div className="mb-3 w-100">
                    <div className="mb-2"><strong>Click on the map to set shelter location</strong></div>
                    <OwnerGoogleMap latLng={{lat: Number(form.lat) || 3.1319, lng: Number(form.lng) || 101.6841}} setLatLng={editing ? handleMapLatLng : () => {}} profile={true}/>
                    <div className="mt-2">
                      <strong>Selected Location:</strong><br />
                      {(form.lat && form.lng) ? (
                        <>Latitude: {form.lat}, Longitude: {form.lng}</>
                      ) : (
                        <>NA</>
                      )}
                    </div>
                  </div>
                </Col>
              </Row>
            </Form>
          </Card.Body>
        </Card>
        <div className="mt-3 d-flex justify-content-end" style={{width: '100%'}}>
          {!editing && <Button onClick={startEdit}>Edit</Button>}
          {editing && <><Button onClick={handleSave}>Save</Button><Button className="ms-2" onClick={endEdit}>Cancel</Button></>}
        </div>
      </Container>
    )
  );
}

export function ShelterRegistration() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { setRegistering } = useOutletContext();
  const [modal, setModal] = useState(false);
  const [latLng, setLatLng] = useState({ lat: 999, lng: 999 });
  const [form, setForm] = useState({
    name: '',
    address: '',
    description: '',
  });

  function hideModal() {
    setModal(false);
  }

  function showModal() {
    setModal(true);
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (latLng.lat === 999 || latLng.lng === 999) {
      showModal();
      return;
    }
    const regiShelter = new Shelter(user.uid, form.name, latLng.lat, latLng.lng, form.address, form.description);
    regiShelter.register();
    setRegistering(false);
    navigate("/owner/home", { state: { reload: true } });
  }

  return (
    <Container className="mt-4">
      <InvalidLocationAlert modal={modal} hideModal={hideModal}/>
      <h2 className="mb-4">Register Shelter</h2>

      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3" controlId="shelterName">
          <Form.Label>Shelter Name</Form.Label>
          <Form.Control type="text" placeholder="Enter shelter name" name="name" value={form.name} onChange={handleChange} required />
        </Form.Group>

        <Form.Group className="mb-3" controlId="shelterAddress">
          <Form.Label>Address</Form.Label>
          <Form.Control type="text" placeholder="Enter address" name="address" value={form.address} onChange={handleChange} required />
        </Form.Group>

        <Form.Group className="mb-3" controlId="shelterDescription">
          <Form.Label>Description</Form.Label>
          <Form.Control as="textarea" rows={3} placeholder="Describe your shelter" name="description" value={form.description} onChange={handleChange} />
        </Form.Group>

        <div className="mb-3">
          <strong>Selected Location:</strong><br />
          {(latLng.lat !== 999 && latLng.lng !== 999) && <>Latitude: {latLng.lat}, Longitude: {latLng.lng}</>}
          {(latLng.lat === 999 && latLng.lng === 999) && <>NA</>}
        </div>

        <Button variant="primary" type="submit">Submit</Button>
      </Form>

      <div className="mt-4">
        <h5>Click on the map to set shelter location</h5>
        <OwnerGoogleMap latLng={latLng} setLatLng={setLatLng} />
      </div>
    </Container>
  );
}