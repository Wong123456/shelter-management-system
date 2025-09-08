import { Card, Badge, Modal, Form, Button, InputGroup } from "react-bootstrap";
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
import { useState, useEffect } from "react";
import { addFoodStockTx } from "../services/firebase/foodStockDB";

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

// ---------------- Food Statistics Card ----------------
export function FoodStatistics({ dailyUsage, currentLevel, foodStockTxs, avgDailyUsage }) {
  const now = new Date();
  const ytd = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  const yesterdayUsage = dailyUsage.find(entry => entry.date.toDateString() === ytd.toDateString())?.level ?? 0;

  const daysUntilDepleted = avgDailyUsage > 0 ? currentLevel / avgDailyUsage : null;
  const estimatedDepletionDate = daysUntilDepleted
    ? new Date(now.getTime() + daysUntilDepleted * 24 * 60 * 60 * 1000)
    : null;

  // Dummy last restock date: choose the most recent restock transaction if provided, else 30 days ago
  let lastRestockDate = null;
  if (foodStockTxs && foodStockTxs.length) {
    const restocks = foodStockTxs.filter((t) => t.action === 'restock');
    if (restocks.length) restocks.sort((a, b) => b.timestamp - a.timestamp);
    lastRestockDate = restocks[0]?.timestamp ?? null;
  }
  if (!lastRestockDate) {
    lastRestockDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  }

  const formatDate = (date) =>
    date?.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) ??
    'N/A';

  const formatNumber = (num, decimals = 1) => num?.toFixed(decimals) ?? 'N/A';

  return (
    <Card className="mb-4 shadow-sm">
      <Card.Body>
        <Card.Title className="text-primary mb-3">Food Stock Statistics</Card.Title>
        <div className="d-flex flex-column gap-3">
          <div className="d-flex justify-content-between align-items-center">
            <span className="fw-semibold">Avg Daily Usage (30d):</span>
            <Badge bg="info" className="fs-6">
              {formatNumber(avgDailyUsage)} kg
            </Badge>
          </div>
          <div className="d-flex justify-content-between align-items-center">
            <span className="fw-semibold">Yesterday Usage:</span>
            <Badge bg="warning" text="dark" className="fs-6">
              {formatNumber(yesterdayUsage)} kg
            </Badge>
          </div>
          <div className="d-flex justify-content-between align-items-center">
            <span className="fw-semibold">Estimated Depletion:</span>
            <Badge bg="danger" className="fs-6">
              {estimatedDepletionDate ? formatDate(estimatedDepletionDate) : 'N/A'}
            </Badge>
          </div>
          <div className="d-flex justify-content-between align-items-center">
            <span className="fw-semibold">Last Restock:</span>
            <Badge bg="success" className="fs-6">
              {formatDate(lastRestockDate)}
            </Badge>
          </div>
        </div>/
      </Card.Body>
    </Card>
  );
}

// ---------------- Food Stock Line Chart ----------------
export function FoodStockChart({ foodStockTxs, dailyUsage }) {

  const labels = dailyUsage.map((entry) =>
    entry.date.toLocaleDateString('en-GB', { month: 'numeric', day: 'numeric' })
  );
  const dataPoints = dailyUsage.map((entry) => entry.level);

  const data = {
    labels,
    datasets: [
      {
        label: 'Food Stock Usage (kg)',
        data: dataPoints,
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.15,
        pointRadius: 3,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: 'Food Stock Usage - Last 30 Days',
        font: {
          size: 18,
          weight: 'bold',
        },
        padding: 20,
      },
      tooltip: {
        callbacks: {
          label: (context) => `${context.parsed.y.toFixed(1)} kg`,
        },
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Date',
        },
      },
      y: {
        title: {
          display: true,
          text: 'Usage (kg)',
        },
        beginAtZero: true,
      },
    },
  };

  return (
    <div style={{ height: '60vh' }}>
      <Line options={options} data={data} />
    </div>
  );
} 

export function FoodStockModal({action, setAction, shelterId, reload, setReload}) {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const titleMap = {
    use: "Update Food Stock Usage",
    restock: "Restock Food"
  }

  async function onSave(shelterId, action, amount) {
    setLoading(true);
    await addFoodStockTx(shelterId, action, parseFloat(amount));
    setLoading(false);
  }

  const onHide = () => {
    setAmount("");
    setAction(null);
    setReload(reload + 1);
  }
  
  return (
    <Modal show={action !== null} onHide={onHide}>
      <Modal.Header closeButton>
        <Modal.Title>{titleMap[action]}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Form.Group>
            <Form.Label>Food Stock Amount</Form.Label>
            <InputGroup>
              <Form.Control type="number" min="0" placeholder="Enter amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
              <InputGroup.Text>kg</InputGroup.Text>
            </InputGroup>
            <Form.Text className="text-muted">
              Please enter the amount in kilograms (kg).
            </Form.Text>
          </Form.Group>
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>Cancel</Button>
        <Button
          variant="primary"
          onClick={async () => {
            await onSave(shelterId, action, amount);
            onHide();
          }}
          disabled={amount === "" || Number(amount) <= 0}
        >
          {loading ? "Saving..." : "Save"}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}