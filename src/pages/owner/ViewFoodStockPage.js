import { Container, Row, Col, Badge, Button } from "react-bootstrap";
import { FoodStatistics, FoodStockChart } from "../../components/FoodStock";
import { getFoodStockByShelterId, getFoodStockTransactions, realTimeTxListening, realTimeFoodStockListening } from "../../services/firebase/foodStockDB";
import { useOutletContext } from "react-router-dom";
import { useState, useEffect } from "react";
import { FullPageRing } from "../../components/FullPageLoadingIcon";
import { FoodStockModal } from "../../components/FoodStock";
import { CiCirclePlus, CiCircleMinus } from "react-icons/ci";

export function ViewFoodStockPage() {
  const {ownedShelter} = useOutletContext();
  const shelterId = ownedShelter?.id || null;
  const [foodStock, setFoodStock] = useState(null);
  const [foodStockTxs, setFoodStockTxs] = useState([]);
  const [dailyUsage, setDailyUsage] = useState([]);
  const [avgDailyUsage, setAvgDailyUsage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [action, setAction] = useState(null);
  const [reload, setReload] = useState(0);

  // Real Time Listening on Food Stock Transaction
  useEffect(() => {
    const fetchTxs = async () => {
      const unsubscribe = realTimeTxListening(shelterId, (txs) => {setFoodStockTxs(txs);});
      return () => unsubscribe();
    }
    const fetchFoodStock = async () => {
      const unsubscribe = realTimeFoodStockListening(shelterId, (foodStock) => {setFoodStock(foodStock);});
      return () => unsubscribe();
    }
    if (shelterId){
      fetchTxs();
      fetchFoodStock();
    }
  }, [shelterId]);

  useEffect(() => {
    if (shelterId){
      setLoading(true);
      if (foodStockTxs.length > 0) {
        const usageObj = foodStockTxs
          .filter(tx => tx.action === "use")
          .reduce((acc, tx) => {
            const key = tx.timestamp.toDateString();
            acc[key] = (acc[key] || 0) + tx.amount;
            return acc;
          }, {});

        const levelsData = Object.entries(usageObj)
          .map(([dateStr, level]) => ({
            date: new Date(dateStr),
            level,
          }))
          .sort((a, b) => a.date - b.date);
        setDailyUsage(levelsData);
      }
      setLoading(false);
    }
  }, [foodStockTxs]);

  useEffect(() => {
    if (dailyUsage.length > 0) {
      const averageDailyUsage =
        dailyUsage.reduce((sum, usage) => sum + usage.level, 0) / dailyUsage.length || 0;
      setAvgDailyUsage(averageDailyUsage);
      console.log("Average Daily Usage: ", averageDailyUsage);
      console.log("Daily Usage: ", dailyUsage);
    }
  }, [dailyUsage]);

  useEffect(() => {
      console.log("FoodStock: ", foodStock);
  }, [foodStock]);

  if (loading) {
    return <FullPageRing />;
  }

  return (
    <>
      <FoodStockModal action={action} setAction={setAction} shelterId={shelterId} reload={reload} setReload={setReload}/>
      <Container className="py-4" style={{ width: '80vw' }}>
        <Row>
          <div className="d-flex justify-content-start mt-4 align-items-center">
            <h1>Current Food Stock Level: {foodStock}kg</h1>
            {/* Low Stock Alert when estimated food stock can sustain less than 7 days*/}
            {avgDailyUsage > 0 && foodStock / avgDailyUsage < 7 && (
              <Badge bg="danger" className="ms-4" style={{height: '2rem', fontSize: '1.2rem'}}>Low Stock!</Badge>
            )}
          </div>
        </Row>
        <Row>
          {/* Statistics Card */}
          <Col lg={4} md={12} className="mb-4 mt-4">
            <FoodStatistics dailyUsage={dailyUsage} currentLevel={foodStock} foodStockTxs={foodStockTxs} avgDailyUsage={avgDailyUsage} />
            <div className="d-flex justify-content-start gap-3 mt-4">
              <Button className="fw-semibold" variant="outline-secondary" onClick={() => setAction("use")}><CiCircleMinus size={20} strokeWidth={1} className="me-1"/>Update Usage</Button>
              <Button className="fw-semibold" variant="outline-info" onClick={() => setAction("restock")}><CiCirclePlus size={20} strokeWidth={1} className="me-1"/>Restock</Button>
            </div>
          </Col>

          {/* Stock Level Line Chart */}
          <Col lg={8} md={12}>
            <FoodStockChart dailyUsage={dailyUsage} />
          </Col>
        </Row>
      </Container>
    </>
  );
}
