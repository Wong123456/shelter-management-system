import { useOutletContext, useNavigate } from "react-router-dom";
import { Button, Container, Table, Badge, ButtonGroup, ToggleButton } from "react-bootstrap";
import { feedAnimal, getAllAnimals } from "../../services/firebase/animalDb";
import { useState, useEffect } from "react";
import { TiTick } from "react-icons/ti";
import { IoClose } from "react-icons/io5";
import { IoIosArrowBack } from "react-icons/io";
import "../../assets/styles/feeding-status.css";

export function FeedingStatusPage() {
  const navigate = useNavigate();
  const { shelter } = useOutletContext();
  const [animals, setAnimals] = useState([]);
  const [selAnimals, setSelAnimals] = useState([]);
  const [isFeedingSelected, setIsFeedingSelected] = useState(false);
  const [isFeedingAll, setIsFeedingAll] = useState(false);
  const [filter, setFilter] = useState("all"); // "all" | "fed" | "unfed"

  useEffect(() => {
    if (shelter) {
      const fetchAnimals = async () => {
        const animals = await getAllAnimals(shelter.id);
        setAnimals(animals.filter((animal) => animal.adoptionStatus !== "Adopted"));
      }
      fetchAnimals();
    }
  }, [shelter]);

  const isFedToday = (animal) => {
    const lastFedDate = animal.lastFed;
    if (!lastFedDate) return false;
    return lastFedDate.toDateString() === new Date().toDateString();
  };

  function handleSelectAnimal(animal) {
    setSelAnimals(prevSelAnimals => {
      if (prevSelAnimals.some(a => a.docId === animal.docId)) {
        return prevSelAnimals.filter(a => a.docId !== animal.docId);
      } else {
        return [...prevSelAnimals, animal];
      }
    });
  }

  async function handleFeed() {
    if (selAnimals.length === 0) return;
    setIsFeedingSelected(true);
    try {
      const animalIds = selAnimals.map(animal => animal.docId);
      await feedAnimal(animalIds);
      // Refresh the page to show the updated last fed time
      window.location.reload();
    }
    catch (e) {
      console.error(e);
      alert("Failed to feed animals. Please try again.");
    }
    setIsFeedingSelected(false);
  }

  async function handleFeedAllUnfed() {
    const unfedAnimals = animals.filter(animal => !isFedToday(animal));
    if (unfedAnimals.length === 0) {
      alert("All animals have been fed today.");
      return;
    }
    setIsFeedingAll(true);
    try {
      const animalIds = unfedAnimals.map(animal => animal.docId);
      await feedAnimal(animalIds);
      window.location.reload();
    } catch (e) {
      console.error(e);
      alert("Failed to feed all unfed animals. Please try again.");
    }
    setIsFeedingAll(false);
  }

  const formatMalaysianDateTime = (date) => {
    if (!date) return "N/A";
    const options = {
      year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', second: 'numeric',
      hour12: true,
      timeZone: 'Asia/Kuala_Lumpur' // Malaysia Time
    };

    return new Intl.DateTimeFormat('en-MY', options).format(date);
  };

  const getFedTodayBadge = (animal) => {
    if (isFedToday(animal)) {
      return <Badge bg="success" style={{ fontSize: '0.9rem' }}><TiTick /> Yes</Badge>;
    }
    else {
      return <Badge bg="danger" style={{ fontSize: '0.9rem' }}><IoClose strokeWidth={'1.2rem'}/> No</Badge>;
    }
  }

  const filteredAnimals = animals.filter(animal => {
    if (filter === "fed") return isFedToday(animal);
    if (filter === "unfed") return !isFedToday(animal);
    return true;
  });

  return(
    <Container className="py-4">
      <div className="d-flex align-items-center gap-2 mb-4 mt-2">
        <IoIosArrowBack style={{fontSize: '2rem', cursor: 'pointer'}} onClick={() => navigate(-1)}/>
        <h2>Feeding Status</h2>
      </div>
      <div className="d-flex flex-row align-items-center justify-content-between gap-2 mb-3">
        {/* Filter Button Group on the left */}
        <ButtonGroup>
          <ToggleButton id="filter-all" type="radio" variant="outline-secondary" name="filter" value="all" checked={filter === "all"} onChange={() => setFilter("all")} >
            All
          </ToggleButton>
          <ToggleButton id="filter-fed" type="radio" variant="outline-success" name="filter" value="fed" checked={filter === "fed"} onChange={() => setFilter("fed")} >
            Fed Today
          </ToggleButton>
          <ToggleButton id="filter-unfed" type="radio" variant="outline-danger" name="filter" value="unfed" checked={filter === "unfed"} onChange={() => setFilter("unfed")}>
            Not Fed
          </ToggleButton>
        </ButtonGroup>
        {/* Feed buttons on the right */}
        <div className="d-flex flex-row align-items-center justify-content-end gap-2">
          <Button 
            variant="primary" 
            onClick={handleFeed} 
            disabled={selAnimals.length === 0 || isFeedingSelected || isFeedingAll}
          >
            {isFeedingSelected ? "Feeding..." : `Feed Selected (${selAnimals.length})`}
          </Button>
          <Button 
            variant="info"
            onClick={handleFeedAllUnfed}
            disabled={isFeedingSelected || isFeedingAll || animals.filter(animal => !isFedToday(animal)).length === 0}
          >
            {isFeedingAll ? "Feeding..." : `Feed All Unfed (${animals.filter(animal => !isFedToday(animal)).length})`}
          </Button>
        </div>
      </div>
      {filteredAnimals && filteredAnimals.length > 0 ? (
        <Table striped bordered hover responsive>
          <thead className="table-dark">
            <tr>
              <th>Name</th>
              <th>Breed</th>
              <th>Last Fed</th>
              <th>Fed Today</th>
            </tr>
          </thead>
          <tbody>
            {filteredAnimals.map((animal) => (
              <tr 
                key={animal.docId} 
                onClick={() => handleSelectAnimal(animal)}
                className={selAnimals.some(a => a.docId === animal.docId) ? 'table-info': ''}
              >
                <td>{animal.name}</td>
                <td>{animal.breed}</td>
                <td>{formatMalaysianDateTime(animal.lastFed)}</td>
                <td>{getFedTodayBadge(animal)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      ) : (
        <p>No animal data available.</p>
      )}
    </Container>
  );
}
