import { Button, Card, Container, Form, Image } from "react-bootstrap";
import "../assets/styles/profile.css";
import imgPlaceholder from "../assets/profileImgPlaceholder.png";
import { FaEdit } from "react-icons/fa";
import { useState, useEffect, useRef, useMemo } from "react";
import { useOutletContext } from "react-router-dom";
import { getUserDetails, updateUserDetails, userConverter, uploadProfilePicture } from "../services/firebase/firebaseAuth";
import { ImgCropper } from "../components/ImgCropper";
import { TailChase } from "ldrs/react";
import LogoutButton from "../components/LogoutButton";

function ProfilePage({userType}) {
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);
  const {user} = useOutletContext();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({uid: "", name: "", userType: userType, imgUrl: ""});
  const [placeHolder, setPlaceHolder] = useState({uid: "", name: "", userType: userType, imgUrl: "", email: ""});
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [cropping, setCropping] = useState(false);
  const fileInputRef = useRef(null);

  // Memoize the object URL for the selected file
  const selectedFileUrl = useMemo(() => {
    if (!selectedFile) return null;
    const url = URL.createObjectURL(selectedFile);
    return url;
  }, [selectedFile]);

  useEffect(() => {
    async function retrieveUserDetails() {
      const userObj = await getUserDetails(user.uid);
      setForm({uid: userObj.uid, name: userObj.name, userType: userObj.userType, imgUrl: userObj.imgUrl});
      setPlaceHolder({uid: userObj.uid, name: userObj.name, userType: userObj.userType, imgUrl: userObj.imgUrl, email: user.email});
    }
    setLoading(true);
    retrieveUserDetails();
  }, [reload])

  useEffect(() => {
    if (placeHolder && !placeHolder.imgUrl) {
      setLoading(false)
    }
  }, [placeHolder])

  useEffect(() => console.log(form), [form])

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
    setReload(reload + 1);
  }

  async function handleSave() {
    setUploading(true);
    let imgUrl = form.imgUrl;
    try {
      if (selectedFile) {
        imgUrl = await uploadProfilePicture(selectedFile, user.uid, placeHolder?.imgUrl);
      }
      await updateUserDetails({...form, imgUrl});
      setForm(prev => ({...prev, imgUrl}));
      endEdit();
    } catch (error) {
      alert('Failed to save profile. Please try again.');
    } finally {
      setUploading(false);
    }
  }

  function handleChange(e) {
    const {name, value} = e.target;
    setForm(prev => ({...prev, [name]: value}));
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
    // Show preview
    const reader = new FileReader();
    reader.onload = (ev) => {
      setForm(prev => ({...prev, imgUrl: ev.target.result}));
    };
    reader.readAsDataURL(file);
  }

  function handleEditClick() {
    if (editing) {
      fileInputRef.current.click();
    }
  }

  return (
    cropping && selectedFile ? (
      <ImgCropper
        img={selectedFileUrl}
        setCropping={setCropping}
        onCropDone={(croppedFile, croppedUrl) => {
          setSelectedFile(croppedFile);
          setForm(prev => ({...prev, imgUrl: croppedUrl}));
          setCropping(false);
        }}
        originalFileName={selectedFile?.name}
      />
    ) : (
      <Container className="d-flex flex-column justify-content-center profile-container" style={{width: '60vw', height: 'calc(100vh - 90px)', marginTop: '20px'}}>
        <Card className="shadow-lg">
          <Card.Body>
            <Card.Title className="mt-3">Personal Info</Card.Title>
            <Form>

              <Form.Group>
                <Form.Label>Profile Picture</Form.Label>
                <div className="profile-picture-container position-relative mx-auto">
                  {editing && (
                    <div className="position-absolute edit-button" onClick={handleEditClick} style={{cursor: 'pointer'}}>
                      <FaEdit size={25}/>
                    </div>
                  )}
                  <Image
                    className="img" src={form.imgUrl || imgPlaceholder} roundedCircle fluid onLoad={() => setLoading(false)} style={{opacity: uploading || loading ? 0.5 : 1}}
                  />
                  {(uploading || loading) && (
                    <div className="position-absolute top-50 start-50 translate-middle">
                      <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                      </div>
                    </div>
                  )}
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileUpload} style={{display: 'none'}}/>
                </div>
              </Form.Group>

              <Form.Group>
                <Form.Label className="mb-1">Name</Form.Label>
                <Form.Control type="text" name="name" value={form.name} onChange={handleChange}
                 required disabled={!editing}></Form.Control>
              </Form.Group>

              <Form.Group className="mt-3">
                <Form.Label className="mb-1">User Type</Form.Label>
                <Form.Control type="text" placeholder={userType} disabled></Form.Control>
              </Form.Group>

              <Form.Group className="mt-3 mb-3">
                <Form.Label className="mb-1">Email</Form.Label>
                <Form.Control type="text" placeholder={placeHolder.email} disabled></Form.Control>
              </Form.Group>

            </Form>
          </Card.Body>
        </Card>
        <div className="mt-3 d-flex justify-content-end gap-3">
          {!editing && (
            <><Button onClick={startEdit}>Edit</Button>
            <LogoutButton /></>
          )}
          { editing && (
            <><Button onClick={handleSave}>Save</Button>
            <Button className="ms-3" onClick={endEdit}>Cancel</Button></>
          )}
        </div>
      </Container>
    )
  );
}

export function OwnerProfilePg() {
  // const {user} = useOutletContext();
  return (
    <>
    {/* <h1>{user.uid}</h1> */}
    <ProfilePage userType="owner" />
    </>
  )
}

export function WorkerProfilePg() {
  // const user = useOutletContext();
  return (
    <>
    {/* <h1>{user.uid}</h1> */}
    <ProfilePage userType="worker" />
    </>
  )
}

export function PublicProfilePg() {
  // const user = useOutletContext();
  return (
    <>
    {/* <h1>{user.uid}</h1> */}
    <ProfilePage userType="public" />
    </>
  )
}