import { Collapse, Card, CloseButton, Button, Modal, Form, Alert } from "react-bootstrap";
import "../assets/styles/shelter.css";
import { useState, useEffect, useRef } from "react";
import { useContext } from "react";
import { shelterPageContext } from "../pages/public/VIewShelterPage";
import { getAllAnimals } from "../services/firebase/animalDb";
import { Tailspin } from "ldrs/react";
import 'ldrs/react/Tailspin.css'
import { CiLocationArrow1 } from "react-icons/ci";
import { RiMoneyDollarCircleFill } from "react-icons/ri";
import { FaMoneyBillTransfer } from "react-icons/fa6";
import { addDonation, getDonationsAndExpensesByShelter } from "../services/firebase/donationDB";
import { FullPageRing } from "./FullPageLoadingIcon";
import { DonationTsx, Expense } from "./Donation";

function DonationModal({ show, onHide, shelterData }) {
  const {user, reload, setReload} = useContext(shelterPageContext);
  const [loading, setLoading] = useState(false);
  const [donationAmount, setDonationAmount] = useState('');
  const [customAmount, setCustomAmount] = useState('');
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [message, setMessage] = useState('');

  const presetAmounts = [10, 25, 50, 100, 250, 500];

  const handleAmountSelect = (amount) => {
    setDonationAmount(amount);
    setCustomAmount('');
  };

  const handleCustomAmountChange = (e) => {
    setCustomAmount(parseFloat(e.target.value));
    setDonationAmount('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const finalAmount = customAmount || donationAmount;
    console.log('Donation submitted:', {
      shelter: shelterData?.name,
      amount: finalAmount,
      donorName,
      donorEmail,
      message
    });
    setLoading(true);
    await addDonation(user.uid, shelterData.id, finalAmount, donorName, donorEmail, message);
    setLoading(false);
    onHide();
    // Reset form
    setDonationAmount('');
    setCustomAmount('');
    setDonorName('');
    setDonorEmail('');
    setMessage('');
    setReload(reload + 1);
  };

  return (
    <>
    <Modal show={show} onHide={onHide} size="lg" centered>
      {loading && <FullPageRing/>}
      <Modal.Header closeButton>
        <Modal.Title>
          <RiMoneyDollarCircleFill className="me-2" />
          Support {shelterData?.name}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form onSubmit={handleSubmit}>
          <div className="mb-4">
            <h6>Select Donation Amount</h6>
            <div className="d-flex flex-wrap gap-2 mb-3">
              {presetAmounts.map((amount) => (
                <Button key={amount} variant={donationAmount === amount ? "primary" : "outline-primary"} size="sm" onClick={() => handleAmountSelect(amount)}>
                  ${amount}
                </Button>
              ))}
            </div>
            <Form.Group>
              <Form.Label>Or enter custom amount:</Form.Label>
              <Form.Control type="number" placeholder="Enter amount" value={customAmount} onChange={handleCustomAmountChange} min="1" step="0.01"/>
            </Form.Group>
          </div>

          <div className="mb-3">
            <Form.Group>
              <Form.Label>Your Name (Optional)</Form.Label>
              <Form.Control type="text" placeholder="Enter your name" value={donorName} onChange={(e) => setDonorName(e.target.value)} />
            </Form.Group>
          </div>

          <div className="mb-3">
            <Form.Group>
              <Form.Label>Email Address (Optional)</Form.Label>
              <Form.Control type="email" placeholder="Enter your email" value={donorEmail} onChange={(e) => setDonorEmail(e.target.value)} />
            </Form.Group>
          </div>

          <div className="mb-3">
            <Form.Group>
              <Form.Label>Message (Optional)</Form.Label>
              <Form.Control as="textarea" rows={3} placeholder="Leave a message for the shelter..." value={message} onChange={(e) => setMessage(e.target.value)} />
            </Form.Group>
          </div>
          <div>
            <p>** You can stay anonymous by leaving your name and email blank **</p>
          </div>
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>Cancel</Button>
        <Button variant="success" onClick={handleSubmit} disabled={(!donationAmount && !customAmount)}>
          <RiMoneyDollarCircleFill className="me-2" />
          Donate ${customAmount || donationAmount || '0'}
        </Button>
      </Modal.Footer>
    </Modal>
    </>
  );
}

function AnimalCardSummary({animal}) {
  const {handleShowAnimalCard} = useContext(shelterPageContext);
  const [imgLoading, setImgLoading] = useState(true);
  return (
    <Card className="border-primary" onClick={() => handleShowAnimalCard(animal)}>
      <Card.Body>
        <div className="d-flex justify-content-between shelter-card-layout">
            <div className="shelter-card-textarea">
                <Card.Title>{animal.name}</Card.Title>
                <Card.Text>
                  Breed: {animal.breed}
                  <br/>
                  Adoption Status: {animal.adoptionStatus}
                </Card.Text>
            </div>
            <div className="shelter-card-imgarea position-relative">
                <Card.Img 
                  src={animal.imgUrl||"https://placehold.co/100x100"} 
                  onLoad={() => setImgLoading(false)}
                  style={{width: '100%', height: '100%', objectFit: 'cover'}}
                />
                {imgLoading && <div className="position-absolute top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"><Tailspin/></div>}
            </div>
        </div>
    </Card.Body>
    </Card>
  );
}

export function ShelterDetails() {
  const {selShelter, setSelShelter, handleMapCenter, handleShowExpensesModal, setShowExpensesModal} = useContext(shelterPageContext);
  const [shelterData, setShelterData] = useState(null);
  const [show, setShow] = useState(false);
  const [animation, setAnimation] = useState("fadeIn 0.3s ease-in-out");
  const [animals, setAnimals] = useState([]);
  const [showDonationModal, setShowDonationModal] = useState(false);

  useEffect(() => {
    if (selShelter) {
      setAnimation("fadeIn 0.3s ease-in-out");
      setShelterData(selShelter);
      setShow(true);
    } else {
      setAnimation("fadeOut 0.3s ease-in-out");
      setTimeout(() => {
        setShow(false);
      }, 300);
    }
  },[selShelter])

  useEffect(() => {
    async function fetchAnimals() {
      const animals = await getAllAnimals(shelterData.id);
      setAnimals(animals);
    }
    if (shelterData) {
      console.log(shelterData);
      fetchAnimals();
    }
  }, [shelterData])

  if (show) {
    return (
        <>
          <DonationModal 
            show={showDonationModal} 
            onHide={() => setShowDonationModal(false)} 
            shelterData={shelterData}
          />
          <Card 
            className="ms-4 my-auto fade-in bg-light" 
            style={{
              width: "25vw", 
              height: "80vh", 
              borderRadius: "20px",
              animation: animation,
              boxShadow: "2px 2px 4px #b5b5b5"
            }}
          >
          <Card.Body className="overflow-auto" style={{
            scrollbarWidth: 'none', /* Firefox */
            msOverflowStyle: 'none', /* Internet Explorer 10+ */
          }}>
            <style>
              {`
                .overflow-auto::-webkit-scrollbar {
                  display: none; /* Chrome, Safari, Opera */
                }
              `}
            </style>
            <div className="d-flex justify-content-end">
              <CloseButton onClick={() => setSelShelter(null)}/>
            </div>
            <Card.Title>
            <span className="me-2">{shelterData?.name|| "-"}</span>
            <Button variant="outline-secondary" onClick={() => handleMapCenter(shelterData)}>View on Map  <CiLocationArrow1 strokeWidth={1} size={'1.3rem'}/></Button>
            </Card.Title>
            <Card.Text>{shelterData?.address|| "-"}</Card.Text>
            <Card.Text>{shelterData?.description|| "-"}</Card.Text>
                          <div className="d-flex justify-content-between mb-1 mt-2 gap-2">
                <Button onClick={() => setShowDonationModal(true)}><RiMoneyDollarCircleFill size={'1.4rem'}/> Support this shelter</Button>
                <Button onClick={handleShowExpensesModal}><FaMoneyBillTransfer size={'1.4rem'}/> View Expenses</Button>
              </div>
            <Card.Text>Animals:</Card.Text>
            <div className="d-flex flex-column gap-2 overflow-auto" style={{
              scrollbarWidth: 'none', /* Firefox */
              msOverflowStyle: 'none', /* Internet Explorer 10+ */
            }}>
              <style>
                {`
                  .d-flex.flex-column.gap-2.overflow-auto::-webkit-scrollbar {
                    display: none; /* Chrome, Safari, Opera */
                  }
                `}
              </style>
              {animals.map(animal => (
                <AnimalCardSummary key={animal.id} animal={animal} />
              ))}
            </div>
                          {animals.length === 0 && <Card.Text>No animals available yet.</Card.Text>}
            </Card.Body>
          </Card>
        </>
    );
  }
}

function ShelterCard({shelter, isFocused}) {
  const {setSelShelter, setFocusInShelterList} = useContext(shelterPageContext);
  const cardRef = useRef(null);
  const [isBlinking, setIsBlinking] = useState(false);
  const [imgLoading, setImgLoading] = useState(true);

  function inView() {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const viewHeight = window.innerHeight || document.documentElement.clientHeight;
    return (
      rect.top >= 0 &&
      rect.bottom <= viewHeight
    );
  }

  useEffect(() => {
    let waitBeforeBlink = 10;
    if (isFocused && cardRef.current) {
      setTimeout(() => {
        if (!inView()) {
          waitBeforeBlink = 700;
        }
        cardRef.current?.scrollIntoView({ 
          behavior: "smooth", 
          block: "center" 
        });
      }, 50);
      setTimeout(() => {
        setIsBlinking(true);
        setTimeout(() => {
          setIsBlinking(false);
          setFocusInShelterList(null);
        }, 2000);
      }, waitBeforeBlink);
    } 
  }, [isFocused]);

    return (
        <Card className={`mt-3 ${isBlinking ? 'blink' : ''} border-primary`} onClick={() => setSelShelter(shelter)} ref={cardRef}>
            <Card.Body>
                <div className="d-flex justify-content-between shelter-card-layout">
                    <div className="shelter-card-textarea">
                        <Card.Title>{shelter.name}</Card.Title>
                        <Card.Text>{shelter.address}</Card.Text>
                        <Card.Text>{shelter.description}</Card.Text>
                    </div>
                    <div className="position-relative" style={{width: '100px', height: '100px'}}>
                        <Card.Img src={shelter.imgUrl||"https://placehold.co/100x100"} onLoad={() => setImgLoading(false)} />
                        {imgLoading && <div className="position-absolute top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"><Tailspin/></div>}
                    </div>
                </div>
            </Card.Body>
        </Card>
    );

}


export function ShelterList() {
  const {shelters, showList, handleHide: handleHideList, focusInShelterList} = useContext(shelterPageContext);

  // Remove unused state and effect

  return (
    <Collapse in={showList} dimension="width">
      <div className="h-100">
        <Card className="shelter-list h-100 overflow-auto bg-light" style={{
          scrollbarWidth: 'none', /* Firefox */
          msOverflowStyle: 'none', /* Internet Explorer 10+ */
        }}>
          <style>
            {`
              .shelter-list.overflow-auto::-webkit-scrollbar {
                display: none; /* Chrome, Safari, Opera */
              }
            `}
          </style>
          <Card.Body>
            <div className="d-flex justify-content-between">
              <Card.Title>Shelters</Card.Title>
              <CloseButton onClick={handleHideList} />
            </div>
            <Card.Text>
              Here are the current available shelters...
            </Card.Text>

                          {/* Create 10 additional cards for testing overflow */}
              {Array.from({ length: 10 }, (_, i) => (
                <ShelterCard 
                  key={`test-${i}`} 
                  shelter={{}} 
                  setFocusTarget={() => {}}
                  isFocused={false}
                />
              ))}
              {shelters.map(shelter => (
                <ShelterCard 
                  key={shelter.id} 
                  shelter={shelter} 
                  isFocused={focusInShelterList === shelter}
                />
              ))}
          </Card.Body>
        </Card>
      </div>
    </Collapse> 
  );
}

export function ShelterExpensesCard() {
  const {showShelterExpensesModal, setShowShelterExpensesModal, selShelter, reload} = useContext(shelterPageContext);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [balance, setBalance] = useState(0);
  useEffect(() => {
    async function fetchExpenses() {
      const expenses = await getDonationsAndExpensesByShelter(selShelter.id);
      setExpenses(expenses);
      setLoading(false);
      setBalance(selShelter.fundsBalance);
    }
    fetchExpenses();
  }, [selShelter, reload]);

  // Determine balance styling based on positive/negative value
  const balanceClass = balance < 0 ? 'text-danger' : 'text-success';
  return (
    <Card className="" style={{width: '30rem', height: '35rem', borderRadius: '20px'}}>
      <Card.Body className="d-flex flex-column h-100">
        <div>
          <div className="d-flex justify-content-between">
            <Card.Title>Donations and Expenses</Card.Title>
            <CloseButton onClick={() => setShowShelterExpensesModal(false)}/>
          </div>

          <div className="mt-2">
            <span className="text-muted">Current Balance</span>
            <div className="d-flex align-items-center mb-1">
              <RiMoneyDollarCircleFill className={`${balanceClass} me-2`} size={28} />
              <h4 className={`mb-0 fw-bold ${balanceClass}`}>RM {balance.toLocaleString()}</h4>
            </div>
            
          </div>
        </div>
        <div
          className="gap-2 overflow-auto flex-grow-1"
          style={{
            scrollbarWidth: 'none', /* Firefox */
            msOverflowStyle: 'none', /* IE 10+ */
          }}
        >
          <style>
            {`
              .gap-2.overflow-auto::-webkit-scrollbar {
                display: none; /* Chrome, Safari, Opera */
              }
            `}
          </style>
          {loading && <div className="w-100 h-100 d-flex justify-content-center align-items-center"><Tailspin/></div>}
          {!loading && expenses.map(expense => {
            if (expense.type === "donation") {
              return <DonationTsx donation={expense} sm={true}/>
            }
            if (expense.type === "expense") { 
              return <Expense expense={expense} sm={true}/>
            }
          })}
          {!loading && expenses.length === 0 && <Alert variant="info">No expenses or donations yet.</Alert>}
        </div>
      </Card.Body>
    </Card>
  );
}