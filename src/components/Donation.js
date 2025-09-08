import { Card, Badge } from "react-bootstrap";
import { RiMoneyDollarCircleFill } from "react-icons/ri";
import { FaUser, FaEnvelope, FaComment, FaCalendarAlt, FaLessThan } from "react-icons/fa";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Line } from "react-chartjs-2";
import { useState } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import { addExpense } from "../services/firebase/donationDB";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

export function DonationTsx({ donation, sm = false }) {
  // Format timestamp for display
  const formatTimestamp = (timestamp) => {
    if (!timestamp) return "Unknown date";
    
    const date = timestamp instanceof Date ? timestamp : timestamp.toDate();
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };


  // Get donor display name (handle anonymous donations)
  const getDonorDisplayName = (name) => {
    return name && name.trim() !== '' ? name : 'Anonymous Donor';
  };

  // Get email display (handle anonymous donations)
  const getEmailDisplay = (email) => {
    return email && email.trim() !== '' && email !== 'anonymous@donation.com' ? email : 'Anonymous';
  };

  // Class helpers for small mode
  const smText = 'my-auto';                 // general text when sm
  const smAmount = sm ? 'fs-5' : 'h4';             // amount font size
  const smDateBadge = sm ? 'px-2 py-1 fs-7' : 'px-3 py-2'; // date badge sizing

  return (
    <Card className={`mb-3 shadow-sm border-0 bg-light ${smText}`} style={{ borderRadius: '12px' }}>
      <Card.Body className={sm ? 'p-3' : 'p-4'}>
        {/* Header with amount and timestamp */}
        <div className={`d-flex justify-content-between align-items-start ${smText}`}>
          <div className="d-flex align-items-center">
            <RiMoneyDollarCircleFill 
              size={sm ? 24 : 30} 
              className="text-success me-2"
            />
            <span className={`${smAmount} mb-0 text-success fw-bold`}>
              RM {donation.amount}
            </span>
            {/* Anonymous indicator */}
            {(getDonorDisplayName(donation.donorName) === 'Anonymous Donor' && 
              getEmailDisplay(donation.donorEmail) === 'Anonymous' && !sm) && (
              <div className="ms-3">
                <Badge bg="secondary" className="px-2">
                  <span>Anonymous Donation</span>
                </Badge>
              </div>
            )}
          </div>
            <Badge bg="light" text="dark" className={`${smDateBadge}`}>
              <FaCalendarAlt className="me-1" />
              {formatTimestamp(donation.timestamp)}
            </Badge>
        </div>


        {/* Donor Information */}
        <div className={`${smText} mt-3`}>
          <div className={`d-flex align-items-center ${sm ? 'mb-0' : 'mb-2'}`}>
            <FaUser className="text-muted me-2" size={sm ? 15 : 16} />
            <span className={`fw-semibold ${smText}`}>Donor:</span>
            <span className={`ms-2 text-dark ${smText}`}>
              {getDonorDisplayName(donation.donorName)}
            </span>
          </div>
          
          <div className="d-flex align-items-center mb-2">
            <FaEnvelope className="text-muted me-2" size={sm ? 15 : 16} />
            <span className={`fw-semibold ${smText}`}>Email:</span>
            <span className={`ms-2 text-muted ${smText}`}>
              {getEmailDisplay(donation.donorEmail)}
            </span>
          </div>
        </div>

        {/* Message Section */}
        {donation.message && donation.message.trim() !== '' && (
          <div className={`border-top pt-3 ${smText}`}>
            <div className="d-flex align-items-start">
              <FaComment className="text-muted me-2 mt-1" size={sm ? 15 : 16} />
              <div>
                <span className={`fw-semibold d-block mb-1 ${smText}`}>Message:</span>
                <p className={`text-muted mb-0 ${smText}`} style={{ fontStyle: 'italic' }}>
                  "{donation.message}"
                </p>
              </div>
            </div>
          </div>
        )}

      </Card.Body>
    </Card>
  );
}

export function DonationStatistics({ donations, fundsBalance}) {
  const totalDonations = donations.reduce((sum, donation) => sum + donation.amount, 0);
  const anonymousCount = donations.filter(d => !d.donorName || d.donorName.trim() === '').length;
  const namedCount = donations.length - anonymousCount;

  return (
    <Card className="mb-2 shadow-sm">
    <Card.Body>
      <Card.Title className="text-primary mb-3">Donation Statistics</Card.Title>
      <div className="d-flex flex-column gap-3">
        <div className="d-flex justify-content-between align-items-center">
          <span className="fw-semibold">Funds Balance:</span>
          <Badge bg="success" className="fs-6">
            RM{fundsBalance.toLocaleString()}
          </Badge>
        </div>
        <div className="d-flex justify-content-between align-items-center">
          <span className="fw-semibold">Total Donations:</span>
          <Badge bg="success" className="fs-6">
            RM{totalDonations.toLocaleString()}
          </Badge>
        </div>
        <div className="d-flex justify-content-between align-items-center">
          <span className="fw-semibold">Total Donors:</span>
          <Badge bg="info" className="fs-6">
            {donations.length}
          </Badge>
        </div>
        <div className="d-flex justify-content-between align-items-center">
          <span className="fw-semibold">Named Donors:</span>
          <Badge bg="primary" className="fs-6">
            {namedCount}
          </Badge>
        </div>
        <div className="d-flex justify-content-between align-items-center">
          <span className="fw-semibold">Anonymous Donors:</span>
          <Badge bg="secondary" className="fs-6">
            {anonymousCount}
          </Badge>
        </div>
      </div>
    </Card.Body>
  </Card>
  )
}

export function DonationChart({ donations, expenses = [] }) {
  // Bootstrap primary color
  const primaryColor = '#0d6efd';
  const expenseColor = '#dc3545'; // Bootstrap danger (red)
  
  const options = {
    responsive: true,
    maintainAspectRatio: false, // Allow the chart to fill the container's height
    plugins: {
      legend: {
        display: true,
      },
      title: {
        display: true,
        text: 'Donation & Expense Chart for the Past 30 Days',
        font: {
          size: 18,
          weight: 'bold',
          family: 'Arial, sans-serif'
        },
        color: '#333',
        padding: 20
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#0d6efd',
        borderWidth: 1,
        cornerRadius: 8,
        titleFont: {
          size: 14,
          weight: 'bold'
        },
        bodyFont: {
          size: 13
        }
      }
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Date',
          font: {
            size: 14,
            weight: 'bold'
          },
          color: '#666'
        },
        ticks: {
          font: {
            size: 12
          },
          color: '#666'
        }
      },
      y: {
        title: {
          display: true,
          text: 'Amount (RM)',
          font: {
            size: 14,
            weight: 'bold'
          },
          color: '#666'
        },
        ticks: {
          font: {
            size: 12
          },
          color: '#666',
          callback: function(value) {
            return 'RM ' + value.toLocaleString();
          }
        }
      }
    }
  }

  // Group donations by date (copy first to avoid mutating original array)
  const groupByDate = [...donations].sort((a, b) => a.timestamp - b.timestamp).reduce((acc, donation) => {
    const dateKey = donation.timestamp.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'numeric',
    });
    if (donation.timestamp > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)) {
      if (!acc[dateKey]) {
        acc[dateKey] = {
          totalAmount: 0,
          count: 0
        };
      }
      acc[dateKey].totalAmount += donation.amount;
      acc[dateKey].count += 1;
    }
    return acc;
  }, {});

  // Group expenses by date (copy first to avoid mutating original array)
  const groupExpensesByDate = [...expenses].sort((a, b) => a.timestamp - b.timestamp).reduce((acc, expense) => {
    const dateKey = expense.timestamp.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'numeric',
    });
    if (expense.timestamp > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)) {
      if (!acc[dateKey]) {
        acc[dateKey] = {
          totalAmount: 0,
          count: 0
        };
      }
      acc[dateKey].totalAmount += expense.amount;
      acc[dateKey].count += 1;
    }
    return acc;
  }, {});

  // Merge all dates from both donations and expenses
  const allDatesSet = new Set([
    ...Object.keys(groupByDate),
    ...Object.keys(groupExpensesByDate)
  ]);
  const allDates = Array.from(allDatesSet).sort((a, b) => {
    // Parse dd/mm/yyyy
    const [da, ma, ya] = a.split('/').map(Number);
    const [db, mb, yb] = b.split('/').map(Number);
    return new Date(ya, ma - 1, da) - new Date(yb, mb - 1, db);
  });

  const donationAmounts = allDates.map(date => groupByDate[date]?.totalAmount || 0);
  const expenseAmounts = allDates.map(date => groupExpensesByDate[date]?.totalAmount || 0);

  const data = {
    labels: allDates,
    datasets: [
      {
        label: "Donations",
        data: donationAmounts,
        borderColor: primaryColor,
        backgroundColor: 'rgba(128,196,172,0.2)',
        tension: 0.15,
      },
      {
        label: "Expenses",
        data: expenseAmounts,
        borderColor: expenseColor,
        backgroundColor: 'rgba(220,53,69,0.1)',
        tension: 0.15,
      }
    ]
  }
  return (
    <div style={{ position: 'relative', height: '19rem' }}>
      <Line options={options} data={data} />
    </div>
  )
}

export function Expense({ expense, sm = false }) {
  // Format timestamp for display
  const formatTimestamp = (timestamp) => {
    if (!timestamp) return "Unknown date";
    const date = timestamp instanceof Date ? timestamp : timestamp.toDate();
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Class helpers for small mode
  const smText = sm ? 'mb-2' : 'mb-3';
  const smAmount = sm ? 'fs-5' : 'h4';
  const smDateBadge = sm ? 'px-2 py-1 fs-7' : 'px-3 py-2';

  return (
    <Card className={`mb-3 shadow-sm border-0 bg-light ${smText}`} style={{ borderRadius: '12px' }}>
      <Card.Body className={sm ? 'p-3' : 'p-4'}>
        {/* Header with amount and timestamp */}
        <div className={`d-flex justify-content-between align-items-start mb-3 ${smText}`}>
          <div className="d-flex align-items-center">
            <RiMoneyDollarCircleFill 
              size={sm ? 24 : 30} 
              className="text-danger me-2"
            />
            <span className={`${smAmount} mb-0 text-danger fw-bold`}>
              RM {expense.amount}
            </span>
          </div>
          <Badge bg="light" text="dark" className={`${smDateBadge}`}>
            <FaCalendarAlt className="me-1" />
            {formatTimestamp(expense.timestamp)}
          </Badge>
        </div>
        {/* Expense Action */}
        <div className={`mb-2 ${smText}`}>
          <div className="d-flex align-items-center mb-2">
            <span className={`fw-semibold ${smText}`}>Action:</span>
            <span className={`ms-2 text-dark ${smText}`}>{expense.action}</span>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
}

export function AddExpenseModal({ shelterId, show, setShow, reload, setReload}) {
  const [action, setAction] = useState("");
  const [amount, setAmount] = useState("");
  const [validated, setValidated] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!action || !amount || isNaN(amount) || Number(amount) <= 0) {
      setValidated(true);
      return;
    }
    await addExpense(shelterId, action, parseFloat(amount));
    setAction("");
    setAmount("");
    setValidated(false);
    setShow(false);
    setReload(reload + 1);
  };

  return (
    <Modal show={show} onHide={() => setShow(false)} centered>
      <Modal.Header closeButton>
        <Modal.Title>Add Expense</Modal.Title>
      </Modal.Header>
      <Form noValidate validated={validated} onSubmit={handleSubmit}>
        <Modal.Body>
          <Form.Group className="mb-3" controlId="expenseAction">
            <Form.Label>Action</Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter expense action"
              value={action}
              onChange={e => setAction(e.target.value)}
              required
            />
            <Form.Control.Feedback type="invalid">
              Please provide an action.
            </Form.Control.Feedback>
          </Form.Group>
          <Form.Group className="mb-3" controlId="expenseAmount">
            <Form.Label>Amount (RM)</Form.Label>
            <Form.Control
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Enter amount"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              required
              isInvalid={validated && (isNaN(amount) || Number(amount) <= 0)}
            />
            <Form.Control.Feedback type="invalid">
              Please provide a valid amount.
            </Form.Control.Feedback>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShow(false)}>
            Cancel
          </Button>
          <Button variant="danger" type="submit">
            Add Expense
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}